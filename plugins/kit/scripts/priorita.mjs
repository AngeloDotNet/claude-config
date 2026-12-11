#!/usr/bin/env node
// Comando usato da /kit:buonasera: gestisce la voce `priorita` del progetto in ~/.claude/kit-progetti.json.
// Uso: node priorita.mjs stato | on | off   (dalla cartella del progetto)
// `stato` stampa: attiva, spenta o non-chiesta. `on` e `off` scrivono solo il campo `priorita` della voce.
// Exit 0 se riesce, 1 su errore (messaggio su stderr).

import { readConfig } from "./lib/sito.mjs";
import { impostaPriorita, statoPriorita } from "./lib/priorita.mjs";

const comando = process.argv[2];
try {
  if (comando === "stato") {
    console.log(statoPriorita(process.cwd(), readConfig()));
  } else if (comando === "on" || comando === "off") {
    impostaPriorita(process.cwd(), comando === "on");
    console.log(comando === "on" ? "attiva" : "spenta");
  } else {
    console.error("Uso: node priorita.mjs stato | on | off");
    process.exit(1);
  }
} catch (error) {
  console.error(`Priorità non gestita: ${error.message}`);
  process.exit(1);
}
