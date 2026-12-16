#!/usr/bin/env node
// Hook SessionStart: sincronizza le regole del progetto all'avvio (ADR 0004, #142). Spento per default:
// si attiva per progetto con "sincronizzazione": true in ~/.claude/kit-progetti.json (lib/avvio.mjs).
// Il testo va nel contesto di Claude come additionalContext. Fail-open: senza testo non scrive nulla.
// Registrato in hooks/hooks.json con un tempo massimo. Richiede Node.js.

import { avvioSessione } from "./lib/avvio.mjs";
import { hooksSospesiDa } from "./lib/interruttore.mjs";
import { avvisoFonti, fontiScaduteIn } from "./lib/fonti.mjs";
import fs from "node:fs";
import path from "node:path";

let raw = "";
process.stdin.setEncoding("utf8");
process.stdin.on("data", (chunk) => (raw += chunk));
process.stdin.on("end", () => {
  if (hooksSospesiDa(raw)) process.exit(0); // KIT_HOOKS=off: hook sospesi (lib/interruttore.mjs)
  let testo = null;
  try {
    let input = {};
    try {
      input = JSON.parse(raw);
    } catch {
      // stdin non JSON: si usa la cartella corrente e nessuna sorgente, quindi nessuna azione
    }
    const cwd = input?.cwd || process.cwd();
    testo = avvioSessione({ cwd, source: input?.source });
    // Promemoria sulle fonti scadute: solo nel repository del kit (c'è il manifest del plugin), solo a sessione nuova.
    if (input?.source === "startup" && fs.existsSync(path.join(cwd, "plugins", "kit", ".claude-plugin", "plugin.json"))) {
      const avviso = avvisoFonti(fontiScaduteIn(cwd, new Date().toISOString().slice(0, 10)));
      if (avviso) testo = [testo, avviso].filter(Boolean).join("\n");
    }
  } catch {
    testo = null; // fail-open: nessuna modifica, nessun messaggio
  }
  if (testo) {
    process.stdout.write(JSON.stringify({ hookSpecificOutput: { hookEventName: "SessionStart", additionalContext: testo } }) + "\n");
  }
});
