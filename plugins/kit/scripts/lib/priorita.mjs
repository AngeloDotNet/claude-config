// Voce `priorita` di ~/.claude/kit-progetti.json (usata da /kit:buonasera e /kit:buongiorno).
// - statoPriorita: legge la voce del progetto: "attiva", "spenta" o "non-chiesta".
// - impostaPriorita: scrive solo il campo `priorita` della voce del progetto, in modo atomico,
//   senza toccare le altre voci né gli altri campi (`sincronizzazione`, `sito`, ...).
// Se il file esiste ma non è un oggetto JSON valido, non lo riscrive (lancia): meglio un errore che perdere dati.

import { existsSync, mkdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { configFile, repoRoot } from "./sito.mjs";
import { parseJson, writeJsonAtomic } from "./io.mjs";
import { projectKey } from "./rules.mjs";

/** Chiave del progetto: percorso assoluto della radice del repository, con `/`. */
export function chiaveProgetto(cwd) {
  return projectKey(repoRoot(cwd));
}

/** Stato della voce `priorita` del progetto: "attiva" | "spenta" | "non-chiesta". */
export function statoPriorita(cwd, config) {
  const voce = config?.[chiaveProgetto(cwd)];
  if (voce?.priorita === true) return "attiva";
  if (voce?.priorita === false) return "spenta";
  return "non-chiesta";
}

/** Imposta `priorita` (true/false) per il progetto di `cwd`. Restituisce la chiave usata. */
export function impostaPriorita(cwd, valore) {
  const file = configFile();
  let config = {};
  if (existsSync(file)) {
    config = parseJson(readFileSync(file, "utf8"));
    if (!config || typeof config !== "object" || Array.isArray(config)) {
      throw new Error("kit-progetti.json non è un oggetto JSON: non lo modifico.");
    }
  } else {
    mkdirSync(path.dirname(file), { recursive: true });
  }
  const chiave = chiaveProgetto(cwd);
  const voce = config[chiave] && typeof config[chiave] === "object" && !Array.isArray(config[chiave]) ? config[chiave] : {};
  config[chiave] = { ...voce, priorita: valore };
  writeJsonAtomic(file, config);
  return chiave;
}
