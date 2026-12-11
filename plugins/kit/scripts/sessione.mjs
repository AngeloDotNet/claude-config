#!/usr/bin/env node
// Comando /kit:sessione (skill omonima): stampa il rapporto su una sessione (la corrente o una passata).
// Uso: node sessione.mjs <id-sessione> | node sessione.mjs --file <registro.jsonl>
// Sola lettura. Fail-open: senza registro stampa un messaggio e termina con exit 0.

import { findTranscript } from "./lib/modelli.mjs";
import { analyze, formatReport, readEntries } from "./lib/sessione.mjs";

try {
  const [first, second] = process.argv.slice(2);
  const file = first === "--file" ? second : findTranscript(first);
  if (!file) {
    console.log("Registro della sessione non trovato: non posso riferire su questa sessione.");
  } else {
    console.log(formatReport(analyze(readEntries(file)), file));
  }
} catch {
  console.log("Registro della sessione non leggibile: non posso riferire su questa sessione.");
}
