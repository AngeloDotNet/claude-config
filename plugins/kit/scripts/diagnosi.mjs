#!/usr/bin/env node
// Comando /kit:diagnosi (skill omonima): stampa lo stato dell'ambiente del kit nella cartella corrente.
// Uso: node diagnosi.mjs [cartella]
// Sola lettura. Fail-open: qualunque errore interno stampa un messaggio e termina con exit 0.

import { diagnosi, formatta } from "./lib/diagnosi.mjs";

try {
  console.log(formatta(diagnosi({ cwd: process.argv[2] || process.cwd() })));
} catch (error) {
  console.log(`Diagnosi non riuscita: ${error?.message ?? error}`);
}
