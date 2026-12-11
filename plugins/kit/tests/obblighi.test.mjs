// Controlla che gli obblighi non negoziabili siano nel testo che ogni profilo carica davvero, non solo
// presenti da qualche parte nel repository. Per profilo copia il template senza aree né sicurezza estesa
// (il caso più povero) e legge i soli moduli sempre caricati: quelli in `.claude/rules/` senza `paths:`.
// La modalità solo Git non è coperta: non copia `security.md`.
// Eseguire con: node --test plugins/kit/tests/obblighi.test.mjs

import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, readdirSync, readFileSync, rmSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "..", "..");

// Le espressioni fissano anche la forza della frase: un obbligo declassato a preferenza fa fallire il test.
const OBBLIGHI = {
  "security review per i lavori sensibili": /\*\*Security review\*\* \(`\/security-review`\) prima della consegna/,
  "test con input malevoli": /\*\*Test con input malevoli\*\* per ogni modifica/,
  "nessun segreto nel repository": /\*\*Nessun segreto nel repository:\*\*/,
};

/** Testo dei moduli che il progetto copiato carica a ogni sessione. */
function alwaysLoaded(profilo) {
  const dir = mkdtempSync(path.join(os.tmpdir(), "kit-obblighi-"));
  try {
    const copy = spawnSync(process.execPath, [path.join(root, "plugins/kit/scripts/regole.mjs"), "copia", "--template", root, "--target", dir, "--profilo", profilo], { encoding: "utf8", timeout: 30000 });
    assert.equal(copy.status, 0, copy.stderr);
    const rules = path.join(dir, ".claude", "rules");
    return readdirSync(rules)
      .filter((name) => name.endsWith(".md"))
      .map((name) => readFileSync(path.join(rules, name), "utf8"))
      .filter((text) => !/^﻿?---\r?\n(?:(?!---).*\r?\n)*?paths:/.test(text))
      .join("\n");
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

for (const profilo of ["mini", "standard", "strutturato"]) {
  test(`profilo ${profilo}: gli obblighi non negoziabili sono nel testo sempre caricato`, () => {
    const loaded = alwaysLoaded(profilo);
    const missing = Object.entries(OBBLIGHI).filter(([, pattern]) => !pattern.test(loaded)).map(([name]) => name);
    assert.deepEqual(missing, []);
  });
}
