#!/usr/bin/env node
// Hook PreToolUse su AskUserQuestion: blocca la chiamata se contiene più di una
// domanda, per far rispettare la regola inviolabile di core.md ("nel dubbio, una
// domanda alla volta"). Claude riceve il motivo (stderr, exit 2) e riformula.
// Fail-open: input illeggibile o formato inatteso -> nessun blocco.
//
// Registrato in hooks/hooks.json del plugin `kit`. Richiede Node.js.

import { registraBlocco } from "./lib/blocchi.mjs";
import { concludi, esitoPrevisto } from "./lib/esito.mjs";
import { hooksSospesiDa } from "./lib/interruttore.mjs";

let raw = "";
process.stdin.setEncoding("utf8");
process.stdin.on("data", (chunk) => (raw += chunk));
process.stdin.on("end", () => {
  if (hooksSospesiDa(raw)) process.exit(0); // KIT_HOOKS=off: hook sospesi (lib/interruttore.mjs)
  let count = 0;
  let cwd = process.cwd();
  try {
    const input = JSON.parse(raw);
    cwd = input?.cwd || cwd;
    const questions = input?.tool_input?.questions;
    count = Array.isArray(questions) ? questions.length : 0;
  } catch {
    process.exit(0);
  }

  if (count > 1) {
    registraBlocco({ hook: "limit-one-question", regola: "domanda-multipla", esito: esitoPrevisto(raw), cwd });
    concludi(
      `Bloccato: AskUserQuestion contiene ${count} domande. Regola inviolabile (core.md): una sola domanda per chiamata. ` +
        "Poni la domanda più bloccante, attendi la risposta, poi passa alla successiva.",
      raw
    );
  }
  process.exit(0);
});
