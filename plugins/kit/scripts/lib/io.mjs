// Lettura e scrittura di file JSON e chiamate git condivise dagli hook del kit.
// - readJson / parseJson: tolgono il BOM UTF-8, che PowerShell 5 (Set-Content -Encoding UTF8) e Visual Studio
//   aggiungono spesso e che JSON.parse rifiuta.
// - writeJsonAtomic: file temporaneo e rename; su Windows rename fallisce con EPERM/EBUSY se un altro processo
//   (antivirus, indicizzatore, un'altra sessione) tiene aperto il file, quindi riprova qualche volta.
// - gitRun: git con argomenti separati (mai shell), senza finestra su Windows e con GIT_OPTIONAL_LOCKS=0, così un
//   `git status` dell'hook non prende index.lock in conflitto con l'IDE.

import { execFileSync } from "node:child_process";
import { readFileSync, renameSync, rmSync, writeFileSync } from "node:fs";

/** Testo senza il BOM UTF-8 iniziale. */
export const stripBom = (text) => (text.charCodeAt(0) === 0xfeff ? text.slice(1) : text);

/** JSON.parse che accetta un BOM iniziale. Lancia come JSON.parse se il testo non è JSON. */
export const parseJson = (text) => JSON.parse(stripBom(text));

/** Contenuto JSON del file (BOM ammesso). Lancia se il file manca o non è JSON. */
export const readJson = (file) => parseJson(readFileSync(file, "utf8"));

/** Attesa sincrona breve, senza occupare la CPU. */
function pause(ms) {
  Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, ms);
}

/** Scrive `data` come JSON con un rename atomico; su EPERM/EBUSY/EACCES riprova fino a 5 volte. Lancia se non riesce. */
export function writeJsonAtomic(file, data) {
  const tmp = `${file}.${process.pid}.tmp`;
  writeFileSync(tmp, JSON.stringify(data, null, 2));
  for (let attempt = 0; ; attempt++) {
    try {
      renameSync(tmp, file);
      return;
    } catch (error) {
      if (attempt >= 4 || !["EPERM", "EBUSY", "EACCES"].includes(error?.code)) {
        rmSync(tmp, { force: true });
        throw error;
      }
      pause(20 * (attempt + 1));
    }
  }
}

/** Opzioni comuni delle chiamate git degli hook. */
export function gitOptions(extra = {}) {
  return {
    encoding: "utf8",
    timeout: 5000,
    windowsHide: true,
    stdio: ["ignore", "pipe", "ignore"],
    ...extra,
    env: { ...process.env, GIT_OPTIONAL_LOCKS: "0", ...(extra.env ?? {}) },
  };
}

/** Esegue git nella cartella `dir` e restituisce l'output; lancia se git fallisce. */
export function gitRun(dir, args, extra = {}) {
  return execFileSync("git", ["-C", dir, ...args], gitOptions(extra));
}
