// Rapporto su una sessione, letto dal registro (file .jsonl in ~/.claude/projects/<progetto>/<id>.jsonl).
// Serve a capire perché una sessione è stata lenta, costosa o ha ripetuto lavoro: conta, non giudica. Ogni
// rilievo cita la riga del registro (il percorso è in testa al rapporto), così si può verificare. Il formato è interno a Claude Code e non
// è documentato: ogni lettura è fail-open (righe o campi non validi si saltano).
// Sola lettura: non scrive nulla. Usato da sessione.mjs (comando /kit:sessione).

import { existsSync, readFileSync } from "node:fs";

/** Quante volte la stessa chiamata deve comparire per essere segnalata come ripetuta. */
export const REPEAT_MIN = 3;
/** Pausa tra due righe del registro oltre la quale si segnala (millisecondi). */
export const GAP_MS = 5 * 60 * 1000;
/** Massimo di voci elencate per ogni gruppo di rilievi. */
export const MAX_LISTED = 5;

/** Righe valide del registro: { line (da 1), entry }. File mancante o non leggibile: nessuna riga. */
export function readEntries(file) {
  if (typeof file !== "string" || !existsSync(file)) return [];
  const entries = [];
  readFileSync(file, "utf8")
    .split("\n")
    .forEach((text, index) => {
      if (!text.trim()) return;
      try {
        const entry = JSON.parse(text);
        if (entry && typeof entry === "object") entries.push({ line: index + 1, entry });
      } catch {
        // riga non valida: si salta
      }
    });
  return entries;
}

function blocks(entry) {
  const content = entry?.message?.content;
  return Array.isArray(content) ? content.filter((b) => b && typeof b === "object") : [];
}

function toMs(entry) {
  const time = typeof entry?.timestamp === "string" ? Date.parse(entry.timestamp) : NaN;
  return Number.isNaN(time) ? null : time;
}

/** Elenco di righe per un gruppo di rilievi: le prime MAX_LISTED, con il resto in sintesi. */
function listLines(lines) {
  const shown = lines.slice(0, MAX_LISTED).join(", ");
  return lines.length > MAX_LISTED ? `${shown} e altre ${lines.length - MAX_LISTED}` : shown;
}

/** Riassunto numerico della sessione e rilievi, tutti con il numero di riga del registro. */
export function analyze(entries) {
  const out = {
    lines: entries.length,
    start: null,
    end: null,
    responses: { main: 0, subagent: 0 },
    tokens: { input: 0, output: 0, cacheRead: 0, cacheCreation: 0 },
    tools: new Map(),
    repeatedCalls: [],
    repeatedReads: [],
    errors: [],
    gaps: [],
    compactions: [],
  };
  const seenResponses = new Set();
  const toolNames = new Map(); // id della chiamata → nome dello strumento
  const calls = new Map(); // chiave della chiamata → righe
  const reads = new Map(); // file letto → righe
  let previous = null;

  for (const { line, entry } of entries) {
    const time = toMs(entry);
    if (time !== null) {
      if (out.start === null || time < out.start) out.start = time;
      if (out.end === null || time > out.end) out.end = time;
      if (previous && time - previous.time > GAP_MS) out.gaps.push({ line, ms: time - previous.time, after: previous.line });
      previous = { time, line };
    }

    if (entry.isCompactSummary === true || entry.subtype === "compact_boundary") out.compactions.push(line);

    if (entry.type === "assistant") {
      const id = entry.message?.id;
      const key = typeof id === "string" && id ? id : `riga-${line}`;
      if (!seenResponses.has(key)) {
        seenResponses.add(key);
        out.responses[entry.isSidechain === true ? "subagent" : "main"] += 1;
        const usage = entry.message?.usage ?? {};
        out.tokens.input += Number(usage.input_tokens) || 0;
        out.tokens.output += Number(usage.output_tokens) || 0;
        out.tokens.cacheRead += Number(usage.cache_read_input_tokens) || 0;
        out.tokens.cacheCreation += Number(usage.cache_creation_input_tokens) || 0;
      }
      for (const block of blocks(entry)) {
        if (block.type !== "tool_use" || typeof block.name !== "string") continue;
        out.tools.set(block.name, (out.tools.get(block.name) ?? 0) + 1);
        if (typeof block.id === "string") toolNames.set(block.id, block.name);
        const callKey = `${block.name} ${JSON.stringify(block.input ?? {})}`;
        calls.set(callKey, [...(calls.get(callKey) ?? []), line]);
        const readPath = block.name === "Read" ? block.input?.file_path : null;
        if (typeof readPath === "string") reads.set(readPath, [...(reads.get(readPath) ?? []), line]);
      }
    }

    if (entry.type === "user") {
      for (const block of blocks(entry)) {
        if (block.type === "tool_result" && block.is_error === true) {
          out.errors.push({ line, tool: toolNames.get(block.tool_use_id) ?? "strumento sconosciuto" });
        }
      }
    }
  }

  for (const [key, lines] of calls) {
    if (lines.length >= REPEAT_MIN) out.repeatedCalls.push({ call: key.length > 140 ? `${key.slice(0, 140)}…` : key, lines });
  }
  for (const [file, lines] of reads) {
    if (lines.length >= REPEAT_MIN) out.repeatedReads.push({ file, lines });
  }
  out.repeatedCalls.sort((a, b) => b.lines.length - a.lines.length);
  out.repeatedReads.sort((a, b) => b.lines.length - a.lines.length);
  out.gaps.sort((a, b) => b.ms - a.ms);
  return out;
}

function minutes(ms) {
  const total = Math.round(ms / 60000);
  return total >= 60 ? `${Math.floor(total / 60)} h ${total % 60} min` : `${total} min`;
}

function number(n) {
  return n.toLocaleString("it-IT");
}

/** Testo del rapporto; `file` è il percorso del registro citato in ogni rilievo. */
export function formatReport(summary, file) {
  if (!summary.lines) return "Nessuna riga valida nel registro della sessione.";
  const ref = (line) => `riga ${line}`; // il percorso sta una volta sola in testa
  const out = [`Sessione: ${file}`, `Righe del registro: ${summary.lines} (i rilievi citano il numero di riga di questo file).`];
  if (summary.start !== null && summary.end !== null) out.push(`Durata (prima e ultima riga con ora): ${minutes(summary.end - summary.start)}.`);
  out.push(`Risposte del modello: ${summary.responses.main} nella conversazione, ${summary.responses.subagent} nei subagent.`);
  const t = summary.tokens;
  out.push(`Token: ingresso ${number(t.input)}, uscita ${number(t.output)}, letti da cache ${number(t.cacheRead)}, scritti in cache ${number(t.cacheCreation)}.`);
  if (summary.tools.size) {
    const top = [...summary.tools].sort((a, b) => b[1] - a[1]).map(([name, n]) => `${name} ${n}`);
    out.push(`Strumenti usati: ${top.join(", ")}.`);
  }

  const findings = [];
  if (summary.repeatedCalls.length) {
    findings.push(`Chiamate identiche ripetute (almeno ${REPEAT_MIN} volte):`);
    for (const r of summary.repeatedCalls.slice(0, MAX_LISTED)) findings.push(` - ${r.lines.length} volte ${r.call} (${listLines(r.lines.map(ref))})`);
  }
  if (summary.repeatedReads.length) {
    findings.push(`File letti più volte (almeno ${REPEAT_MIN}):`);
    for (const r of summary.repeatedReads.slice(0, MAX_LISTED)) findings.push(` - ${r.lines.length} volte ${r.file} (${listLines(r.lines.map(ref))})`);
  }
  if (summary.errors.length) {
    findings.push(`Strumenti con esito di errore: ${summary.errors.length}.`);
    for (const e of summary.errors.slice(0, MAX_LISTED)) findings.push(` - ${e.tool} (${ref(e.line)})`);
  }
  if (summary.gaps.length) {
    findings.push(`Pause lunghe (oltre ${minutes(GAP_MS)}) tra due righe:`);
    for (const g of summary.gaps.slice(0, MAX_LISTED)) findings.push(` - ${minutes(g.ms)} prima di ${ref(g.line)} (dopo la riga ${g.after})`);
  }
  if (summary.compactions.length) findings.push(`Compattazioni del contesto: ${summary.compactions.length} (${listLines(summary.compactions.map(ref))}).`);

  out.push("", findings.length ? "Rilievi:" : "Rilievi: nessuno (nessuna ripetizione, errore, pausa lunga o compattazione sopra soglia).", ...findings);
  return out.join("\n");
}
