// L'interruttore degli hook (lib/interruttore.mjs) è solo dell'utente: Claude non lo aziona, né scrivendo un file
// (guard-write) né con un comando (guard-commands). Coperti: "hooks": "off" o "avvisi" in kit-progetti.json;
// env.KIT_HOOKS, disableAllHooks e plugin kit disattivato nelle impostazioni di Claude Code; le stesse cose da shell.
// Nessuna deroga kit-allow: sarebbe Claude a concedersela.
// Limite: il controllo sui comandi riconosce le forme usuali, non ogni modo di scrivere un file (un percorso tenuto
// in una variabile, per esempio, non si vede).

import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { parseJson } from "./io.mjs";
import { AVVISI_AMBIENTE, OFF_AMBIENTE } from "./interruttore.mjs";

const CONFIG_FILE = /(^|[\\/])kit-progetti\.json$/i;
const SETTINGS_FILE = /(^|[\\/])\.claude[\\/]settings(\.local)?\.json$/i;

const indebolisce = (value) => {
  const v = String(value ?? "").trim().toLowerCase();
  return OFF_AMBIENTE.has(v) || AVVISI_AMBIENTE.has(v);
};

/** Voci di kit-progetti.json che spengono o declassano gli hook, una stringa per voce. */
function spentiInConfigurazione(data) {
  return Object.entries(data ?? {})
    .filter(([, voce]) => typeof voce?.hooks === "string" && indebolisce(voce.hooks))
    .map(([key, voce]) => `"hooks": "${voce.hooks}" per ${key}`);
}

/** Impostazioni di Claude Code che spengono o declassano gli hook del kit. */
function spentiNelleImpostazioni(data) {
  const found = [];
  // Su Windows le variabili d'ambiente non distinguono le maiuscole, le chiavi JSON sì.
  for (const [key, value] of Object.entries(data?.env ?? {})) {
    if (key.toUpperCase() === "KIT_HOOKS" && indebolisce(value)) found.push(`env.KIT_HOOKS=${value}`);
  }
  if (data?.disableAllHooks === true) found.push("disableAllHooks");
  for (const [name, enabled] of Object.entries(data?.enabledPlugins ?? {})) {
    if (/^kit@/i.test(name) && enabled === false) found.push(`plugin ${name} disattivato`);
  }
  return found;
}

// Edit confronta a fine riga normalizzata: senza, un old_string di più righe non si trova in un file CRLF.
const lf = (text) => String(text ?? "").replace(/\r\n/g, "\n");

/**
 * Contenuto che il file avrebbe dopo Write, Edit o MultiEdit; `before` è quello attuale (stringa vuota se manca).
 * Null se un old_string non si trova: il risultato non è prevedibile e chi chiama blocca.
 */
function dopo(toolInput, before) {
  if (typeof toolInput?.content === "string") return toolInput.content;
  const edits = Array.isArray(toolInput?.edits) ? toolInput.edits : [toolInput];
  let text = lf(before);
  for (const e of edits) {
    if (typeof e?.new_string !== "string") continue;
    const nuovo = lf(e.new_string);
    const vecchio = lf(e.old_string);
    if (!vecchio) text = nuovo;
    else if (!text.includes(vecchio)) return null;
    // Funzione come sostituto: un "$&" nel nuovo testo resta letterale.
    else text = e.replace_all ? text.split(vecchio).join(nuovo) : text.replace(vecchio, () => nuovo);
  }
  return text;
}

const leggiJson = (text) => {
  try {
    return parseJson(text);
  } catch {
    return null; // non JSON: né Claude Code né il kit lo applicano
  }
};

/** Motivo del blocco se la scrittura spegne gli hook (ciò che l'utente aveva già impostato non conta), o null. */
export function scritturaInterruttore(file, toolInput, cwd) {
  const spenti = CONFIG_FILE.test(file) ? spentiInConfigurazione : SETTINGS_FILE.test(file) ? spentiNelleImpostazioni : null;
  if (!spenti) return null;
  const target = path.resolve(cwd, file);
  const before = existsSync(target) ? readFileSync(target, "utf8") : "";
  const gia = new Set(spenti(leggiJson(before)));
  const after = dopo(toolInput, before);
  if (after === null) return "interruttore degli hook (modifica non verificabile: old_string non trovato): rileggi il file e riprova";
  const nuovi = spenti(leggiJson(after)).filter((x) => !gia.has(x));
  return nuovi.length ? `interruttore degli hook (${nuovi.join(", ")}): lo aziona solo l'utente` : null;
}

// Inizio di un comando: un nome dentro il testo di un messaggio di commit non conta.
const START = String.raw`(?:^|[;&|\n(])\s*`;
const SET_ENV = new RegExp(`${START}setx\\s+(?:\\/\\w+\\s+)*["']?KIT_HOOKS\\b|SetEnvironmentVariable\\(\\s*["']KIT_HOOKS["']`, "i");
const PLUGIN_COMMAND = new RegExp(`${START}claude\\s+plugins?\\s+([^;&|\\n)]*)`, "gi");

/** True se un comando `claude plugin` disattiva o rimuove il kit, qualunque sia l'ordine delle opzioni. */
function spegnePlugin(command) {
  return [...command.matchAll(PLUGIN_COMMAND)].some(([, args]) => {
    const tokens = args.split(/\s+/).map((t) => t.replace(/["']/g, "").toLowerCase());
    const has = (...values) => values.some((v) => tokens.includes(v));
    // Rimuovere il marketplace disinstalla i suoi plugin.
    if (has("marketplace")) return has("remove", "rm") && has("claude-config");
    return has("disable", "uninstall", "remove", "rm") && (has("--all", "-a") || tokens.some((t) => /^kit(@|$)/.test(t)));
  });
}

/** True se il comando scrive sul file il cui nome corrisponde a `name` (sorgente di espressione regolare). */
function scriveSu(command, name) {
  const redirect = `(?:>>?|\\btee\\b[^\\n|;&]*|\\b(?:set-content|add-content|out-file)\\b[^\\n|;]*)\\s*["']?[^\\s"'|;&<>]*${name}`;
  const copy = `${START}(?:cp|mv|copy|move|copy-item|move-item|cpi|mi|install|rsync|ln|dd|truncate)\\b[^\\n|;&]*${name}`;
  const inPlace = `\\bsed\\b[^\\n]*\\s-i[^\\n]*${name}`;
  if ([redirect, copy, inPlace].some((re) => new RegExp(re, "i").test(command))) return true;
  // Da codice conta il nome scritto come percorso tra virgolette, non citato dentro un testo.
  const literal = new RegExp(`["'][^"'\`\\s]*${name}["']`, "i");
  return /writeFile|appendFile|write_text|WriteAll(Text|Lines|Bytes)/i.test(command) && literal.test(command);
}

/** Motivo del blocco se il comando spegne gli hook o scrive i file che li governano, o null. */
export function comandoInterruttore(command) {
  const motivo = (cosa) => `interruttore degli hook (${cosa}): lo aziona solo l'utente`;
  if (SET_ENV.test(command)) return motivo("variabile KIT_HOOKS");
  if (spegnePlugin(command)) return motivo("plugin kit disattivato o rimosso");
  if (scriveSu(command, String.raw`kit-progetti\.json`)) return motivo("scrittura di kit-progetti.json da shell");
  if (/KIT_HOOKS|disableAllHooks|enabledPlugins/i.test(command) && scriveSu(command, String.raw`\.claude[\\/]settings(?:\.local)?\.json`)) {
    return motivo("scrittura delle impostazioni di Claude Code da shell");
  }
  return null;
}
