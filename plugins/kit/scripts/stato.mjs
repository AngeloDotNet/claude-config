#!/usr/bin/env node
// Comando /kit:stato (skill omonima): stampa profilo, branch, issue padre e prossima sub-issue della cartella corrente.
// Uso: node stato.mjs [cartella]
// Sola lettura. Fail-open: qualunque errore interno stampa un messaggio e termina con exit 0.

import { formattaStato, stato } from "./lib/stato.mjs";

try {
  console.log(formattaStato(stato({ cwd: process.argv[2] || process.cwd() })));
} catch (error) {
  console.log(`Stato non riuscito: ${error?.message ?? error}`);
}
