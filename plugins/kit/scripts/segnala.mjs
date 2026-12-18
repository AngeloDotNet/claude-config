#!/usr/bin/env node
// Comando /kit:segnala (skill omonima): stampa un testo di segnalazione senza dati personali.
// Uso: node segnala.mjs [cartella]
// Sola lettura, non invia nulla. Fail-open: qualunque errore interno stampa un messaggio e termina con exit 0.

import { segnala } from "./lib/segnala.mjs";

try {
  console.log(segnala({ cwd: process.argv[2] || process.cwd() }));
} catch (error) {
  console.log(`Segnalazione non riuscita: ${error?.message ?? error}`);
}
