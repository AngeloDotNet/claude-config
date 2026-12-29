#!/usr/bin/env node
// Hook Stop: unisce promemoria che non bloccano la chiusura: mostrano solo un systemMessage
// all'utente. Stop scatta a ogni risposta di Claude (non solo a fine sessione), quindi i promemoria
// tornano finché la situazione resta: non c'è uno stato per sessione.
// - site-reminder (core.md §5b, lib/sito.mjs): se CHANGELOG.md o README.md sono modificati e il sito
//   di documentazione della voce `sito` non ha modifiche, ricorda di aggiornarlo.
// - check-close (core.md §5b, qualita.md §0b, frontend-sicurezza-test.md §10): sulle modifiche non ancora committate ricorda
//   codice modificato senza CHANGELOG.md, modello EF cambiato senza migrazione, chiavi it.json /
//   en.json diverse, chiavi diverse tra i .resx delle lingue. Usa `git status`; attivo solo nei progetti con il kit.
// - model-log (lib/modelli.mjs): una volta per sessione, al primo cambio di modello della conversazione principale
//   (i subagent non contano) letto dal registro
//   (`transcript_path`), mostra la sequenza dei modelli; il dettaglio è nel comando /kit:modelli.
// Ogni controllo è isolato. Fail-open: qualunque errore -> nessun output.
//
// Registrato in hooks/hooks.json del plugin `kit`. Richiede Node.js; git nel PATH per check-close.

import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { projectUsesKit } from "./lib/text.mjs";
import { readConfig, siteReminder } from "./lib/sito.mjs";
import { hasModelChange, modelLog, readModelRows } from "./lib/modelli.mjs";
import { loadState, projectKey, saveState } from "./lib/rules.mjs";
import { gitRun, readJson } from "./lib/io.mjs";

// --- model-log (una volta per sessione, al primo cambio di modello) ---

/** Avviso sul cambio di modello, o null: un solo modello, avviso già dato in questa sessione, registro illeggibile. */
function modelChangeNote(input, cwd) {
  const sessionId = typeof input?.session_id === "string" ? input.session_id : "";
  if (!sessionId) return null;
  // Prima il marcatore: se l'avviso è già stato dato, il transcript (anche di decine di MB) non si legge.
  const state = loadState();
  const before = JSON.stringify(state);
  const markerKey = `${projectKey(cwd)}#models`;
  if (state[markerKey] === sessionId) return null;
  const rows = readModelRows(input?.transcript_path);
  if (!hasModelChange(rows)) return null;
  state[markerKey] = sessionId;
  saveState(state, before);
  return `Cambio di modello nella sessione.\n${modelLog(rows)}\nDettagli con /kit:modelli.`;
}

// --- check-close ---

const CODE = /\.(cs|razor|csproj|props|ts|html|scss|css)$/i;
const MODEL = /(?:DbContext|Configuration|Entity|Entities|Configurations)[^/]*\.cs$|(?:^|\/)(?:Entities|Configurations)\//i;
const MIGRATION = /(?:^|\/)Migrations\//;
const I18N = /(?:^|\/)(?:i18n|locale|lang)\/[^/]+\.json$/i;
// Nome.resx è la lingua predefinita, Nome.en.resx o Nome.en-GB.resx le altre.
const RESX = /^(.*?)(?:\.([a-z]{2,3}(?:-[A-Za-z]{2,4}){0,2}))?\.resx$/;

/** Chiavi di un oggetto JSON, con percorso puntato (es. "orders.title"). */
function flatKeys(obj, prefix = "") {
  return Object.entries(obj).flatMap(([k, v]) =>
    v && typeof v === "object" && !Array.isArray(v) ? flatKeys(v, `${prefix}${k}.`) : [`${prefix}${k}`]
  );
}

/** Chiavi presenti solo in una delle due lingue, per la cartella dei file i18n. */
function parityNotes(root, dir) {
  const itFile = path.join(root, dir, "it.json");
  const enFile = path.join(root, dir, "en.json");
  if (!existsSync(itFile) || !existsSync(enFile)) return [];
  try {
    const it = new Set(flatKeys(readJson(itFile)));
    const en = new Set(flatKeys(readJson(enFile)));
    const onlyIt = [...it].filter((k) => !en.has(k));
    const onlyEn = [...en].filter((k) => !it.has(k));
    const notes = [];
    if (onlyIt.length) notes.push(`chiavi in it.json e non in en.json (${dir}): ${onlyIt.slice(0, 3).join(", ")}`);
    if (onlyEn.length) notes.push(`chiavi in en.json e non in it.json (${dir}): ${onlyEn.slice(0, 3).join(", ")}`);
    return notes;
  } catch {
    return [];
  }
}

/** Nomi delle stringhe di un .resx: senza i commenti (il modello ne ha di esempio) e senza le risorse tipizzate. */
function resxKeys(file) {
  const xml = readFileSync(file, "utf8").replace(/<!--[\s\S]*?-->/g, "");
  return [...xml.matchAll(/<data\s+([^>]*)>/g)]
    .filter((m) => !/\btype\s*=/.test(m[1]))
    .map((m) => /\bname="([^"]*)"/.exec(m[1])?.[1])
    .filter(Boolean);
}

/**
 * Chiavi mancanti nei .resx di una famiglia (stessa cartella, stesso nome). Un file di regione (en-GB) può
 * essere parziale se esiste quello della lingua neutra (en).
 */
function resxNotes(root, dir, base) {
  try {
    const family = readdirSync(path.join(root, dir))
      .map((name) => ({ name, m: RESX.exec(name) }))
      .filter(({ m }) => m && m[1] === base)
      .map(({ name, m }) => ({ name, culture: m[2] ?? "", keys: new Set(resxKeys(path.join(root, dir, name))) }));
    const cultures = new Set(family.map((f) => f.culture));
    const full = family.filter((f) => !(f.culture.includes("-") && cultures.has(f.culture.split("-")[0])));
    const all = [...new Set(full.flatMap((f) => [...f.keys]))];
    return full.flatMap((f) => {
      const missing = all.filter((k) => !f.keys.has(k));
      return missing.length ? [`chiavi mancanti in ${f.name} (${dir}): ${missing.slice(0, 3).join(", ")}`] : [];
    });
  } catch {
    return [];
  }
}

/** Promemoria per l'elenco dei file modificati (percorsi relativi alla radice del repository). */
function closeFindings(paths, root) {
  const notes = [];
  const docsFolder = (p) => p.startsWith(".claude/") || p.startsWith("docs/");
  const codeChanged = paths.some((p) => CODE.test(p) && !docsFolder(p));
  if (codeChanged && !paths.some((p) => /(?:^|\/)CHANGELOG\.md$/i.test(p))) {
    notes.push("codice modificato senza CHANGELOG.md aggiornato (core.md §5b)");
  }
  if (paths.some((p) => MODEL.test(p)) && !paths.some((p) => MIGRATION.test(p))) {
    notes.push("modello EF modificato senza una nuova migrazione (qualita.md §0b)");
  }
  const i18nDirs = [...new Set(paths.filter((p) => I18N.test(p)).map((p) => path.posix.dirname(p)))];
  for (const dir of i18nDirs) notes.push(...parityNotes(root, dir));
  const families = new Map();
  for (const p of paths) {
    const m = RESX.exec(path.posix.basename(p));
    if (m) families.set(`${path.posix.dirname(p)}/${m[1]}`, [path.posix.dirname(p), m[1]]);
  }
  for (const [dir, base] of families.values()) notes.push(...resxNotes(root, dir, base));
  return notes;
}

/**
 * Radice e file modificati del repository, letti una sola volta per i promemoria di chiusura e per quello del sito
 * (due processi git a ogni Stop). Null se il progetto non usa il kit o git non risponde.
 */
function projectChanges(cwd) {
  if (!projectUsesKit(cwd)) return null;
  const root = gitRun(cwd, ["rev-parse", "--show-toplevel"]).trim();
  const status = gitRun(cwd, ["status", "--porcelain", "-uall"]);
  const changes = status
    .split("\n")
    .filter((l) => l.length > 3)
    .map((l) => l.slice(3).split(" -> ").pop().replace(/^"|"$/g, "").replace(/\\/g, "/"));
  return { root, changes };
}

/** Esegue un controllo isolato: un errore restituisce il valore di ripiego. */
function attempt(fn, fallback) {
  try {
    return fn();
  } catch {
    return fallback;
  }
}

import { hooksSospesiDa } from "./lib/interruttore.mjs";

let raw = "";
process.stdin.setEncoding("utf8");
process.stdin.on("data", (chunk) => (raw += chunk));
process.stdin.on("end", () => {
  if (hooksSospesiDa(raw)) process.exit(0); // KIT_HOOKS=off: hook sospesi (lib/interruttore.mjs)
  try {
    const input = JSON.parse(raw);
    const cwd = typeof input?.cwd === "string" && input.cwd ? input.cwd : process.cwd();
    const messages = [];
    const project = attempt(() => projectChanges(cwd), null);
    const close = project ? attempt(() => closeFindings(project.changes, project.root), []) : [];
    if (close.length) messages.push(`Promemoria prima di chiudere: ${close.join("; ")}.`);
    const site = project ? attempt(() => siteReminder(cwd, readConfig(), project), null) : null;
    if (site) messages.push(site);
    const models = attempt(() => modelChangeNote(input, cwd), null);
    if (models) messages.push(models);
    if (messages.length) process.stdout.write(JSON.stringify({ systemMessage: messages.join("\n") }) + "\n");
  } catch {
    process.exit(0);
  }
  process.exit(0);
});
