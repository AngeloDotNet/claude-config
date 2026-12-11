// Ordine delle voci di rilascio in CHANGELOG.md: la skill `rilascio` cerca la voce con la versione esatta, ma
// il file resta leggibile (e le voci «più recenti in alto», documentazione.md §5b) solo se le versioni scendono
// dall'alto in basso e non si ripetono.
// Esecuzione, dalla root del repository:  node --test "plugins/kit/tests/changelog.test.mjs"

import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "..", "..");
const confronta = (a, b) => {
  const pa = a.split(".").map(Number);
  const pb = b.split(".").map(Number);
  for (let i = 0; i < Math.max(pa.length, pb.length); i++) {
    const d = (pa[i] ?? 0) - (pb[i] ?? 0);
    if (d) return d;
  }
  return 0;
};

test("CHANGELOG.md: le voci «### Rilascio X.Y.Z» sono in ordine decrescente e senza ripetizioni", () => {
  const testo = readFileSync(path.join(root, "CHANGELOG.md"), "utf8");
  const versioni = [...testo.matchAll(/^### Rilascio (\d+\.\d+\.\d+)\s*$/gm)].map((m) => m[1]);
  assert.ok(versioni.length > 0, "nessuna voce di rilascio trovata");
  for (let i = 1; i < versioni.length; i++) {
    assert.ok(confronta(versioni[i - 1], versioni[i]) > 0, `${versioni[i - 1]} è seguita da ${versioni[i]}: l'ordine non è decrescente (o c'è un duplicato)`);
  }
});

test("la skill rilascio cerca la voce con la versione esatta e non nomina file di questo repository", () => {
  const skill = readFileSync(path.join(root, "plugins", "kit", "skills", "rilascio", "SKILL.md"), "utf8");
  assert.match(skill, /\*\*versione esatta\*\*/);
  assert.doesNotMatch(skill, /ultima voce `### Rilascio/);
  assert.doesNotMatch(skill, /plugins\/kit\/\.claude-plugin\/plugin\.json/);
  assert.doesNotMatch(skill, /git log -1 --merges/);
});
