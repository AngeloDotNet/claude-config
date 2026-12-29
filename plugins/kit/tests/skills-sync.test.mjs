// La skill pull-request ha un solo prerequisito della GitHub CLI (passo 0) e una sola lettura della riga
// «GitHub CLI (gh) installata» nel CLAUDE.md (passo 3), condivisi dai modi develop, main e pulizia.
// Il test fallisce se i due passi smettono di essere in sola lettura o tornano a scrivere nel CLAUDE.md,
// e se la regola su chi può lanciare ciascun modo sparisce dalla skill.
// Eseguire con: node --test plugins/kit/tests/skills-sync.test.mjs

import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const skills = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "skills");

/** Testo della skill pull-request con a capo normalizzati. */
function testoPullRequest() {
  return readFileSync(path.join(skills, "pull-request", "SKILL.md"), "utf8").replace(/\r\n/g, "\n");
}

/** Restituisce il testo del passo numerato `n` (dal numero fino al passo successivo). */
function step(n) {
  const match = testoPullRequest().match(new RegExp(`^${n}\\. .*?(?=^\\d+\\. |^## )`, "ms"));
  assert.ok(match, `passo ${n} non trovato in pull-request`);
  return match[0].trim();
}

test("pull-request: il passo 0 verifica gh in sola lettura e termina se manca", () => {
  const passo = step(0);
  assert.match(passo, /`gh --version` e `gh auth status`/);
  assert.match(passo, /\*\*termina subito\*\*/);
});

test("pull-request: il passo 3 legge la riga gh e, se manca, termina senza scrivere nel CLAUDE.md", () => {
  const passo = step(3);
  assert.match(passo, /sola lettura/);
  assert.match(passo, /termina subito senza scrivere nulla/);
  assert.doesNotMatch(passo, /scrivi la riga|chiedi con una sola domanda/);
});

test("pull-request: Claude la lancia da sé solo con develop; main e pulizia solo se digitati dall'utente", () => {
  const testo = testoPullRequest();
  assert.match(testo, /Claude la lancia da sé solo con `develop`, dopo il sì dell'utente/);
  assert.match(testo, /Con `main` e con `pulizia` parte solo se l'utente ha digitato il comando/);
  assert.match(testo, /«Comandi a lancio manuale»/);
});

test("pull-request: i tre modi sono nell'argument-hint e il passo 10 è riservato a pulizia", () => {
  const testo = testoPullRequest();
  assert.match(testo, /^argument-hint: develop \[low\|medium\|high\|xhigh\|max\] \[senza-review\] \| main \[branch-sorgente\] \| pulizia$/m);
  assert.match(step(10), /^10\. \*\*Solo `pulizia`/);
});
