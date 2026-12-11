// Interruttore degli hook del kit: sospende tutti gli hook del plugin senza disinstallarlo.
// Lo imposta solo l'utente, in uno di due modi:
//   - variabile d'ambiente KIT_HOOKS=off (vale per ogni progetto, per le sessioni che la ereditano);
//   - "hooks": "off" nella voce del progetto di ~/.claude/kit-progetti.json (vale per quel progetto).
// Sospesi sono tutti gli hook, blocchi compresi: durante la sospensione i divieti sono solo regole scritte.
// Fail-open: qualunque errore di lettura vale come «non sospesi».

import { existsSync } from "node:fs";
import path from "node:path";
import { projectKey } from "./rules.mjs";
import { readConfig } from "./sito.mjs";

const OFF_AMBIENTE = new Set(["off", "0", "false"]);

/** KIT_HOOKS vale off, 0 o false (senza distinguere le maiuscole). */
export function sospesoDaAmbiente(env = process.env) {
  return OFF_AMBIENTE.has(String(env.KIT_HOOKS ?? "").trim().toLowerCase());
}

/** Radice del repository che contiene `cwd` (prima cartella con `.git`), senza avviare git; altrimenti `cwd`. */
export function radiceRepository(cwd) {
  const start = path.resolve(cwd);
  for (let dir = start; ; ) {
    if (existsSync(path.join(dir, ".git"))) return dir;
    const parent = path.dirname(dir);
    if (parent === dir) return start;
    dir = parent;
  }
}

/** La voce del progetto in `config` ha `"hooks": "off"` (solo questa forma, in stringa). */
export function sospesoDaConfigurazione(cwd, config = readConfig()) {
  const voce = config?.[projectKey(radiceRepository(cwd))];
  return Boolean(voce && typeof voce === "object" && typeof voce.hooks === "string" && voce.hooks.trim().toLowerCase() === "off");
}

/** Gli hook del kit sono sospesi per la cartella `cwd`. */
export function hooksSospesi(cwd = process.cwd(), { env = process.env, config } = {}) {
  try {
    return sospesoDaAmbiente(env) || sospesoDaConfigurazione(cwd, config ?? readConfig());
  } catch {
    return false;
  }
}

/** Come `hooksSospesi`, ma la cartella si ricava dal JSON letto su stdin dall'hook (campo `cwd`). */
export function hooksSospesiDa(raw, opzioni) {
  let cwd = process.cwd();
  try {
    const input = JSON.parse(raw);
    if (typeof input?.cwd === "string" && input.cwd) cwd = input.cwd;
  } catch {
    // stdin non JSON: si usa la cartella corrente
  }
  return hooksSospesi(cwd, opzioni);
}
