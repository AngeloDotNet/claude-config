// Test del comando /kit:stato (scripts/stato.mjs e lib/stato.mjs).
// Esecuzione, dalla root del repository:  node --test "plugins/kit/tests/stato.test.mjs"
// Cartelle temporanee: non toccano il repository. gh è sostituito da una funzione finta, salvo nel test di fumo.

import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { after, describe, test } from "node:test";
import { fileURLToPath } from "node:url";
import { formattaStato, padriEProssime, stato } from "../scripts/lib/stato.mjs";

const scripts = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "scripts");
const sandboxes = [];

function progetto({ claude = "# P\n\n- **Profilo:** standard\n- **GitHub CLI (gh) installata:** sì (2026-12-01)\n", regole = true } = {}) {
  const dir = mkdtempSync(path.join(os.tmpdir(), "kit-stato-"));
  sandboxes.push(dir);
  mkdirSync(path.join(dir, ".git"));
  if (regole) {
    mkdirSync(path.join(dir, ".claude", "rules"), { recursive: true });
    writeFileSync(path.join(dir, ".claude", "rules", "core.md"), "# core\n");
  }
  writeFileSync(path.join(dir, "CLAUDE.md"), claude);
  return dir;
}

const voce = (voci, nome) => voci.filter(([v]) => v === nome).map(([, t]) => t);
const sintesi = (completed, total) => ({ completed, percentCompleted: 0, total });

const ISSUE = [
  { number: 10, title: "Piano", parent: null, subIssuesSummary: sintesi(1, 3) },
  { number: 12, title: "Secondo", parent: { number: 10 }, subIssuesSummary: sintesi(0, 0) },
  { number: 11, title: "Primo", parent: { number: 10 }, subIssuesSummary: sintesi(0, 0) },
  { number: 20, title: "Isolata", parent: null, subIssuesSummary: sintesi(0, 0) },
];

after(() => {
  for (const dir of sandboxes) rmSync(dir, { recursive: true, force: true });
});

describe("stato: issue padre e prossima sub-issue", () => {
  test("il padre è l'issue senza padre con sub-issue; la prossima è l'aperta col numero più basso", () => {
    const [gruppo, ...altri] = padriEProssime(ISSUE);
    assert.equal(altri.length, 0);
    assert.equal(gruppo.padre.number, 10);
    assert.equal(gruppo.prossima.number, 11);
    assert.equal(gruppo.aperte.length, 2);
  });

  test("una sub-issue che ha a sua volta sub-issue non è un padre", () => {
    const issue = [...ISSUE, { number: 30, title: "Sotto-piano", parent: { number: 10 }, subIssuesSummary: sintesi(0, 2) }];
    assert.deepEqual(padriEProssime(issue).map((g) => g.padre.number), [10]);
  });

  test("senza sub-issue aperte la prossima è null", () => {
    const [gruppo] = padriEProssime([{ number: 1, title: "P", parent: null, subIssuesSummary: sintesi(2, 2) }]);
    assert.equal(gruppo.prossima, null);
  });
});

describe("stato: voci", () => {
  test("progetto con regole e gh dichiarata: profilo, branch e issue", () => {
    const dir = progetto();
    const voci = stato({ cwd: dir, gh: () => ISSUE });
    assert.equal(voce(voci, "Progetto")[0], dir);
    assert.equal(voce(voci, "Profilo")[0], "standard");
    assert.match(voce(voci, "Branch")[0], /repository git|nessun upstream|albero/);
    assert.match(voce(voci, "Issue padre")[0], /#10 Piano \(1 di 3 sub-issue chiuse\)/);
    assert.match(voce(voci, "Prossima sub-issue")[0], /#11 Primo \(2 aperte/);
  });

  test("cartella senza regole del kit: una sola voce", () => {
    const dir = progetto({ regole: false });
    const voci = stato({ cwd: dir, gh: () => ISSUE });
    assert.equal(voci.length, 1);
    assert.match(voci[0][1], /non usa le regole del kit/);
  });

  test("gh non dichiarata: non si lancia gh", () => {
    const dir = progetto({ claude: "# P\n\n- **Profilo:** standard\n" });
    let chiamate = 0;
    const voci = stato({ cwd: dir, gh: () => { chiamate += 1; return ISSUE; } });
    assert.equal(chiamate, 0);
    assert.match(voce(voci, "Issue")[0], /non dichiarata/);
  });

  test("gh dichiarata «no»: non si lancia gh", () => {
    const dir = progetto({ claude: "# P\n\n- **Profilo:** standard\n- **GitHub CLI (gh) installata:** no (2026-12-01)\n" });
    let chiamate = 0;
    stato({ cwd: dir, gh: () => { chiamate += 1; return ISSUE; } });
    assert.equal(chiamate, 0);
  });

  test("gh che non risponde: voce «non disponibile»", () => {
    const voci = stato({ cwd: progetto(), gh: () => null });
    assert.match(voce(voci, "Issue")[0], /non disponibile/);
  });

  test("nessuna issue padre: lo dice", () => {
    const voci = stato({ cwd: progetto(), gh: () => [ISSUE[3]] });
    assert.match(voce(voci, "Issue padre")[0], /nessuna issue padre aperta/);
  });

  test("piano concluso: nessuna sub-issue aperta", () => {
    const voci = stato({ cwd: progetto(), gh: () => [{ number: 1, title: "P", parent: null, subIssuesSummary: sintesi(2, 2) }] });
    assert.match(voce(voci, "Prossima sub-issue")[0], /piano è concluso/);
  });

  test("formattaStato: intestazione e una riga per voce", () => {
    const testo = formattaStato([["Profilo", "standard"], ["Branch", "x"]]);
    assert.equal(testo, "Stato del progetto (sola lettura)\nProfilo: standard\nBranch: x");
  });
});

test("fumo: lo script gira senza gh e senza errori, con exit 0", () => {
  const dir = progetto({ claude: "# P\n\n- **Profilo:** mini\n" });
  const r = spawnSync(process.execPath, [path.join(scripts, "stato.mjs"), dir], { encoding: "utf8" });
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.stdout, /^Stato del progetto \(sola lettura\)/);
  assert.match(r.stdout, /Profilo: mini/);
});
