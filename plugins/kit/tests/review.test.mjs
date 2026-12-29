import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { documentazione, segna, stato } from "../scripts/lib/review.mjs";

/** Repository di prova con `develop` e un branch di lavoro. */
function repo(t) {
  const dir = mkdtempSync(path.join(os.tmpdir(), "kit-review-"));
  t.after(() => rmSync(dir, { recursive: true, force: true }));
  const git = (...args) => execFileSync("git", ["-C", dir, ...args], { encoding: "utf8" });
  const scrivi = (nome, testo) => {
    mkdirSync(path.dirname(path.join(dir, nome)), { recursive: true });
    writeFileSync(path.join(dir, nome), testo);
  };
  git("init", "-q", "-b", "develop");
  git("config", "user.name", "prova");
  git("config", "user.email", "prova@example.invalid");
  git("config", "core.autocrlf", "false");
  scrivi("a.cs", "uno\n");
  git("add", "a.cs");
  git("commit", "-q", "-m", "chore: base");
  git("switch", "-q", "-c", "feature/prova");
  return { dir, git, scrivi };
}

test("documentazione: README, changelog e guide sì; regole, skill e CLAUDE.md no", () => {
  for (const nome of ["README.md", "README.it.md", "CHANGELOG.md", "prove/README.md", "docs/uso.md", "docs/adr/0001-x.md", "docs/assets/a.png"]) {
    assert.ok(documentazione(nome), nome);
  }
  for (const nome of ["CLAUDE.md", ".claude/rules/core.md", "plugins/kit/skills/pull-request/SKILL.md", "plugins/kit/skills/pull-request/review.md", "_template/avvio-progetto.md", "docs/openapi/v1.json", "src/a.cs"]) {
    assert.ok(!documentazione(nome), nome);
  }
});

test("stato: commit del branch, modifiche non committate e file non tracciati", (t) => {
  const { dir, git, scrivi } = repo(t);
  scrivi("b.cs", "committato\n");
  git("add", "b.cs");
  git("commit", "-q", "-m", "feat: b");
  scrivi("a.cs", "due\n");
  scrivi("c d.cs", "nuovo\n");
  scrivi("README.md", "guida\n");
  const s = stato(dir, "develop");
  assert.deepEqual(s.daRivedere, ["a.cs", "b.cs", "c d.cs"]);
  assert.deepEqual(s.documenti, ["README.md"]);
  assert.equal(s.esito, "da rivedere");
});

test("stato: solo documentazione, oppure niente", (t) => {
  const { dir, scrivi } = repo(t);
  assert.equal(stato(dir, "develop").esito, "nessuna modifica");
  scrivi("CHANGELOG.md", "voce\n");
  assert.equal(stato(dir, "develop").esito, "solo documentazione");
});

test("segna: il codice resta rivisto dopo il commit e dopo una modifica alla documentazione", (t) => {
  const { dir, git, scrivi } = repo(t);
  scrivi("a.cs", "due\n");
  scrivi("b.cs", "nuovo\n");
  segna(dir, "develop");
  assert.equal(stato(dir, "develop").esito, "già rivisto");
  git("add", "a.cs", "b.cs");
  git("commit", "-q", "-m", "feat: due");
  scrivi("CHANGELOG.md", "voce\n");
  assert.equal(stato(dir, "develop").esito, "già rivisto");
});

test("segna: codice cambiato, aggiunto o tolto dopo la review torna da rivedere", (t) => {
  const { dir, scrivi } = repo(t);
  scrivi("a.cs", "due\n");
  scrivi("b.cs", "nuovo\n");
  segna(dir, "develop");
  scrivi("b.cs", "cambiato\n");
  assert.equal(stato(dir, "develop").esito, "da rivedere");
  segna(dir, "develop");
  scrivi("c.cs", "altro\n");
  assert.equal(stato(dir, "develop").esito, "da rivedere");
  segna(dir, "develop");
  rmSync(path.join(dir, "c.cs"));
  assert.equal(stato(dir, "develop").esito, "da rivedere");
});

test("stato: base inesistente o cartella non versionata è un errore", (t) => {
  const { dir } = repo(t);
  assert.throws(() => stato(dir, "non-esiste"), /non-esiste/);
  const vuota = mkdtempSync(path.join(os.tmpdir(), "kit-review-"));
  t.after(() => rmSync(vuota, { recursive: true, force: true }));
  assert.throws(() => stato(vuota, "develop"), /repository/);
});

test("documentazione: un file di codice o una regola col nome di una guida va rivisto", () => {
  for (const nome of ["src/Security.cs", "src/app/core/security.interceptor.ts", "src/license.service.ts", "plugins/kit/template/.claude/rules/security-backend.md", "x/_template/SECURITY.md"]) {
    assert.ok(!documentazione(nome), nome);
  }
  for (const nome of ["LICENSE", "SECURITY.md", "docs/README.pt-BR.md", "CONTRIBUTING.txt"]) {
    assert.ok(documentazione(nome), nome);
  }
});

test("stato e segna: un repository annidato è una cartella, non un errore", (t) => {
  const { dir, scrivi } = repo(t);
  const annidato = path.join(dir, "libs");
  const git = (...args) => execFileSync("git", ["-C", annidato, ...args], { encoding: "utf8" });
  scrivi("libs/x.cs", "uno\n");
  git("init", "-q");
  git("add", "x.cs");
  git("-c", "user.name=prova", "-c", "user.email=prova@example.invalid", "commit", "-q", "-m", "chore: base");
  segna(dir, "develop");
  assert.equal(stato(dir, "develop").esito, "già rivisto");
});
