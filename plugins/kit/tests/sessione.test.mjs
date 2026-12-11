// Test del rapporto sulla sessione (lib/sessione.mjs, sessione.mjs).
// Esecuzione, dalla root del repository:  node --test "plugins/kit/tests/sessione.test.mjs"
// Registri sintetici in cartelle temporanee: non toccano ~/.claude né registri reali.

import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { after, describe, test } from "node:test";
import { fileURLToPath } from "node:url";
import { analyze, formatReport, GAP_MS, readEntries } from "../scripts/lib/sessione.mjs";

const script = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "scripts", "sessione.mjs");
const sandboxes = [];

function sandbox() {
  const dir = mkdtempSync(path.join(os.tmpdir(), "kit-session-"));
  sandboxes.push(dir);
  return dir;
}

after(() => {
  for (const dir of sandboxes) rmSync(dir, { recursive: true, force: true });
});

const T0 = Date.parse("2026-12-11T10:00:00.000Z");
const at = (minutes) => new Date(T0 + minutes * 60000).toISOString();

/** Risposta con una chiamata a uno strumento. */
function call(minutes, id, name, input, extra = {}) {
  return JSON.stringify({
    type: "assistant",
    timestamp: at(minutes),
    message: {
      id: `msg-${id}`,
      model: "claude-sonnet-5-5",
      usage: { input_tokens: 10, output_tokens: 20, cache_read_input_tokens: 100, cache_creation_input_tokens: 5 },
      content: [{ type: "tool_use", id, name, input }],
    },
    ...extra,
  });
}

function result(minutes, id, isError = false) {
  return JSON.stringify({
    type: "user",
    timestamp: at(minutes),
    message: { content: [{ type: "tool_result", tool_use_id: id, is_error: isError, content: "esito" }] },
  });
}

function write(lines) {
  const file = path.join(sandbox(), "s.jsonl");
  writeFileSync(file, lines.join("\n") + "\n");
  return file;
}

describe("lettura del registro", () => {
  test("righe non valide e vuote saltate, numerazione fedele al file", () => {
    const file = write(["non json", "", call(0, "a", "Read", { file_path: "x" })]);
    const entries = readEntries(file);
    assert.equal(entries.length, 1);
    assert.equal(entries[0].line, 3);
  });

  test("file mancante o percorso non valido: nessuna riga, nessun errore", () => {
    assert.deepEqual(readEntries(path.join(sandbox(), "non-esiste.jsonl")), []);
    assert.deepEqual(readEntries(undefined), []);
    assert.match(formatReport(analyze([]), "x"), /Nessuna riga valida/);
  });
});

describe("analisi", () => {
  test("conteggi: risposte, token (una volta per messaggio), strumenti e durata", () => {
    const dup = call(1, "b", "Grep", { pattern: "a" });
    const file = write([call(0, "a", "Read", { file_path: "x" }), dup, dup, call(2, "c", "Read", { file_path: "y" }, { isSidechain: true })]);
    const s = analyze(readEntries(file));
    assert.deepEqual(s.responses, { main: 2, subagent: 1 });
    assert.equal(s.tokens.output, 60); // il messaggio duplicato conta una sola volta
    assert.equal(s.tools.get("Read"), 2);
    assert.equal(s.end - s.start, 2 * 60000);
  });

  test("chiamate identiche e file riletti: solo da tre volte in su, con le righe", () => {
    const lines = [];
    for (let i = 0; i < 3; i++) lines.push(call(i, `r${i}`, "Read", { file_path: "a.md" }));
    lines.push(call(4, "o1", "Read", { file_path: "b.md" }), call(5, "o2", "Read", { file_path: "b.md" }));
    const s = analyze(readEntries(write(lines)));
    assert.equal(s.repeatedCalls.length, 1);
    assert.deepEqual(s.repeatedCalls[0].lines, [1, 2, 3]);
    assert.deepEqual(s.repeatedReads.map((r) => r.file), ["a.md"]);
  });

  test("errori degli strumenti collegati al nome dello strumento", () => {
    const s = analyze(readEntries(write([call(0, "e1", "Bash", { command: "x" }), result(1, "e1", true), result(2, "ignoto", true), result(3, "e1", false)])));
    assert.deepEqual(s.errors, [
      { line: 2, tool: "Bash" },
      { line: 3, tool: "strumento sconosciuto" },
    ]);
  });

  test("pause oltre la soglia, dalla più lunga, e compattazioni", () => {
    const gapMin = GAP_MS / 60000;
    const s = analyze(
      readEntries(write([call(0, "a", "Read", { file_path: "x" }), call(gapMin + 1, "b", "Read", { file_path: "y" }), JSON.stringify({ type: "user", timestamp: at(gapMin + 2), isCompactSummary: true }), call(gapMin + 60, "c", "Read", { file_path: "z" })]))
    );
    assert.equal(s.gaps.length, 2);
    assert.equal(s.gaps[0].line, 4);
    assert.deepEqual(s.compactions, [3]);
  });
});

describe("testo e comando", () => {
  test("percorso in testa, ogni rilievo cita la riga; senza rilievi lo dice", () => {
    const lines = [];
    for (let i = 0; i < 3; i++) lines.push(call(i, `r${i}`, "Read", { file_path: "a.md" }));
    const text = formatReport(analyze(readEntries(write(lines))), "C:/reg/s.jsonl");
    assert.match(text, /Chiamate identiche ripetute/);
    assert.ok(text.startsWith("Sessione: C:/reg/s.jsonl"), text);
    assert.match(text, /\(riga 1, riga 2, riga 3\)/);
    assert.match(formatReport(analyze(readEntries(write([call(0, "a", "Read", { file_path: "x" })]))), "f"), /Rilievi: nessuno/);
  });

  test("comando: con --file stampa il rapporto; senza registro stampa un messaggio ed esce con 0", () => {
    const file = write([call(0, "a", "Read", { file_path: "x" })]);
    const ok = spawnSync(process.execPath, [script, "--file", file], { encoding: "utf8" });
    assert.equal(ok.status, 0);
    assert.match(ok.stdout, /Righe del registro: 1 /);
    const missing = spawnSync(process.execPath, [script, "id-inesistente-123"], { encoding: "utf8" });
    assert.equal(missing.status, 0);
    assert.match(missing.stdout, /non trovato/);
    const bad = spawnSync(process.execPath, [script, "../../etc/passwd"], { encoding: "utf8" });
    assert.equal(bad.status, 0);
    assert.match(bad.stdout, /non trovato/);
  });
});
