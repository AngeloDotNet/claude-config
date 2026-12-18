// Layout delle skill del plugin: ogni cartella in skills/ ha un SKILL.md con frontmatter, e le revisioni
// per tema di `revisione` corrispondono alla tabella della sua SKILL.md. Fallisce se una skill viene
// rinominata o un tema resta senza procedura.
// Eseguire con: node --test plugins/kit/tests/skills-layout.test.mjs

import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const skills = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "skills");
const dirs = readdirSync(skills).filter((n) => statSync(path.join(skills, n)).isDirectory());

test("ogni cartella di skills/ ha un SKILL.md con frontmatter description", () => {
  assert.equal(dirs.length, 15, `attese 15 skill, trovate ${dirs.length}: ${dirs.join(", ")}`);
  for (const d of dirs) {
    const file = path.join(skills, d, "SKILL.md");
    assert.ok(existsSync(file), `manca SKILL.md in ${d}`);
    const text = readFileSync(file, "utf8").replace(/\r\n/g, "\n");
    assert.match(text, /^---\n[\s\S]*?^description: .+/m, `frontmatter senza description in ${d}`);
  }
});

test("revisione: ogni tema elencato ha la sua procedura in temi/ e viceversa", () => {
  const rev = path.join(skills, "revisione");
  const body = readFileSync(path.join(rev, "SKILL.md"), "utf8");
  const listed = [...body.matchAll(/^- `([a-z-]+)`:/gm)].map((m) => m[1]);
  const files = readdirSync(path.join(rev, "temi")).map((f) => f.replace(/\.md$/, "")).sort();
  assert.deepEqual([...listed].sort(), files);
});

test("verifica: la procedura del frontend Angular è in frontend.md", () => {
  assert.ok(existsSync(path.join(skills, "verifica", "frontend.md")));
});

test("commit-passo: prima di scegliere la partenza fa git fetch e usa origin/develop se il locale è indietro", () => {
  const testo = readFileSync(path.join(skills, "commit-passo", "SKILL.md"), "utf8").replace(/\r\n/g, "\n");
  const passo3 = testo.slice(testo.indexOf("3. **Branch.**"), testo.indexOf("4. **File da escludere.**"));
  assert.ok(passo3.includes("`git fetch origin`"), "il passo 3 deve eseguire git fetch origin");
  assert.ok(passo3.indexOf("`git fetch origin`") < passo3.indexOf("Scegli tipo, nome e partenza"), "il fetch precede la scelta della partenza");
  assert.match(passo3, /Se il fetch fallisce[^.]*dillo e prosegui dal `develop` locale/);
  assert.match(passo3, /parti da `origin\/develop`[\s\S]*non fare `pull` né `merge`/);
});

test("avvia-progetto: il passo 7 prevede il commit chore(rules), come il template, e non git init", () => {
  const testo = readFileSync(path.join(skills, "avvia-progetto", "SKILL.md"), "utf8").replace(/\r\n/g, "\n");
  const passo7 = testo.slice(testo.indexOf("7. **Commit"), testo.indexOf("## Auto-miglioramento"));
  assert.ok(passo7.includes("`chore(rules)`"), "il passo 7 deve prevedere il commit chore(rules)");
  assert.match(passo7, /non committare: `git init` non lo fai tu/);
  assert.ok(!/Non creare commit/.test(testo), "non deve restare il divieto di commit");
  const template = readFileSync(path.join(skills, "..", "..", "..", "_template", "avvio-progetto.md"), "utf8");
  assert.ok(template.includes("commit `chore(rules)`"), "il template prescrive lo stesso commit");
});

test("buongiorno e buonasera: lo stato di git arriva con l'iniezione, prima dei passi, e gh resta condizionato", () => {
  for (const nome of ["buongiorno", "buonasera"]) {
    const testo = readFileSync(path.join(skills, nome, "SKILL.md"), "utf8").replace(/\r\n/g, "\n");
    const blocco = testo.indexOf("```!\ngit branch --show-current 2>&1; git status --short 2>&1\n```");
    assert.ok(blocco > 0, `${nome}: manca il blocco di iniezione dello stato di git`);
    assert.ok(blocco < testo.indexOf("\n1. Rileggi"), `${nome}: il blocco precede il passo 1`);
    assert.ok(!/```!\n[^`]*gh /.test(testo), `${nome}: i comandi gh non vanno iniettati (prima serve il controllo della riga gh nel CLAUDE.md)`);
  }
});

test("pr: nessuna iniezione di comandi nel passo 0", () => {
  assert.ok(!readFileSync(path.join(skills, "pr", "SKILL.md"), "utf8").includes("```!"), "pr: il passo 0 ha rami condizionali");
});

test("pr: resta lanciabile da Claude (per develop), le vecchie skill non esistono più", () => {
  const testo = readFileSync(path.join(skills, "pr", "SKILL.md"), "utf8");
  assert.ok(!/^disable-model-invocation:/m.test(testo), "pr deve poter essere lanciata da Claude con develop");
  for (const vecchia of ["pr-develop", "pr-main"]) {
    assert.ok(!existsSync(path.join(skills, vecchia)), `${vecchia} è stata unita in pr`);
  }
});
