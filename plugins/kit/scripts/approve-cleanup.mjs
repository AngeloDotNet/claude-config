#!/usr/bin/env node
// Hook PreToolUse su Bash e PowerShell: approva da solo la cancellazione di un branch di lavoro (git branch -d/-D,
// git push origin --delete) quando `gh` dimostra che la sua PR è mergiata verso develop o main e il branch non ha
// commit successivi. Se non lo dimostra risponde «ask» (conferma a mano); se il comando non è una cancellazione
// semplice di branch di lavoro non risponde nulla e valgono i permessi normali (lib/approva-pulizia.mjs).
//
// Non sostituisce guard-commands: un blocco (exit 2) vale come «deny», che prevale su «allow» (documentazione degli
// hook di Claude Code, docs/fonti.md). Fail-open: input illeggibile o formato inatteso -> nessuna decisione.
//
// Registrato in hooks/hooks.json del plugin `kit`. Richiede Node.js e, per approvare, la GitHub CLI autenticata.

import { execFileSync } from "node:child_process";
import { decidiPulizia } from "./lib/approva-pulizia.mjs";
import { hooksSospesiDa } from "./lib/interruttore.mjs";

let raw = "";
process.stdin.setEncoding("utf8");
process.stdin.on("data", (chunk) => (raw += chunk));
process.stdin.on("end", () => {
  if (hooksSospesiDa(raw)) process.exit(0); // KIT_HOOKS=off: hook sospesi (lib/interruttore.mjs)
  let input;
  try {
    input = JSON.parse(raw);
  } catch {
    process.exit(0);
  }
  if (input?.tool_name !== "Bash" && input?.tool_name !== "PowerShell") process.exit(0);
  const comando = input?.tool_input?.command;
  const cwd = input?.cwd || process.cwd();

  const esegui = (programma, args, timeout) =>
    execFileSync(programma, args, { cwd, encoding: "utf8", timeout, stdio: ["ignore", "pipe", "ignore"] });
  const dip = {
    prs: (ramo) =>
      JSON.parse(esegui("gh", ["pr", "list", "--head", ramo, "--state", "all", "--limit", "30", "--json", "number,state,baseRefName,headRefOid"], 8000)),
    punta: (rif) => esegui("git", ["rev-parse", "--verify", "--quiet", rif], 5000).trim(),
    antenato: (a, b) => {
      try {
        esegui("git", ["merge-base", "--is-ancestor", a, b], 5000);
        return true;
      } catch {
        return false;
      }
    },
  };

  let decisione = null;
  try {
    decisione = decidiPulizia(comando, dip);
  } catch {
    process.exit(0);
  }
  if (!decisione) process.exit(0);

  process.stdout.write(
    JSON.stringify({
      hookSpecificOutput: {
        hookEventName: "PreToolUse",
        permissionDecision: decisione.decisione,
        permissionDecisionReason: `Kit, pulizia dei branch: ${decisione.motivo}`,
      },
    }) + "\n"
  );
  process.exit(0);
});
