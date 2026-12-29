#!/usr/bin/env node
// Comando /kit:modelli (skill omonima): stampa il log dei modelli della sessione indicata.
// Uso: node modelli.mjs <id-sessione> | node modelli.mjs --file <registro.jsonl>
//      node modelli.mjs --riepilogo <id-sessione>  (fine consegna: una riga per modello, niente se non si legge)
// Sola lettura. Fail-open: senza registro stampa un messaggio e termina con exit 0.

import { findTranscript, modelLog, modelSummary, readModelRows } from "./lib/modelli.mjs";

const [first, second] = process.argv.slice(2);
const summary = first === "--riepilogo";
try {
  const file = first === "--file" ? second : findTranscript(summary ? second : first);
  if (summary) {
    const text = file ? modelSummary(readModelRows(file)) : "";
    if (text) console.log(text);
  } else if (!file) {
    console.log("Registro della sessione non trovato: non posso dire quali modelli sono stati usati.");
  } else {
    console.log(modelLog(readModelRows(file), { totals: true }));
  }
} catch {
  if (!summary) console.log("Registro della sessione non leggibile: non posso dire quali modelli sono stati usati.");
}
