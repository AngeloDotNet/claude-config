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
  assert.equal(dirs.length, 19, `attese 19 skill, trovate ${dirs.length}: ${dirs.join(", ")}`);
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

test("consegna: lancio manuale, legge commit-passo e rilascio senza lanciarle, una sola conferma", () => {
  const testo = readFileSync(path.join(skills, "consegna", "SKILL.md"), "utf8").replace(/\r\n/g, "\n");
  assert.match(testo, /^disable-model-invocation: true$/m, "consegna scrive, committa e pubblica: solo a lancio manuale");
  for (const riferita of ["commit-passo", "rilascio", "pr"]) {
    assert.ok(existsSync(path.join(skills, riferita, "SKILL.md")), `consegna usa ${riferita}`);
  }
  assert.ok(testo.includes("`../commit-passo/SKILL.md`") && testo.includes("`../rilascio/SKILL.md`"), "commit-passo e rilascio si leggono, non si lanciano (sono a lancio manuale)");
  assert.match(testo, /\*\*Non fare il merge di nessuna PR\*\*/);
  assert.match(testo, /Con un rilascio, chiedi una sola volta/);
  assert.match(testo, /Rilascio X\.Y\.Z confermato dall'utente con \/kit:consegna/, "il segno della conferma nella descrizione della PR verso main");
  assert.match(testo, /tag --list '\[0-9\]\*\.\[0-9\]\*\.\[0-9\]\*'/, "l'ultimo tag di rilascio esclude i tag con v");
});

test("consegna: le skill che chiama conoscono l'eccezione (pr per main e pulizia, rilascio per i sì)", () => {
  const pr = readFileSync(path.join(skills, "pr", "SKILL.md"), "utf8");
  const rilascio = readFileSync(path.join(skills, "rilascio", "SKILL.md"), "utf8");
  assert.ok(pr.includes("o se la chiama `/kit:consegna`"), "pr può essere chiamata da consegna con main e pulizia");
  assert.equal(pr.split("`/kit:consegna`").length - 1 >= 3, true, "pr cita consegna al lancio, al passo 4 e al passo 10e");
  assert.ok(rilascio.includes("Fa eccezione `/kit:consegna`"), "rilascio dichiara la conferma unica di consegna");
});

test("rilascio e consegna: l'ultimo tag di rilascio esclude i tag con prefisso v", () => {
  for (const nome of ["rilascio", "consegna"]) {
    const testo = readFileSync(path.join(skills, nome, "SKILL.md"), "utf8");
    assert.ok(testo.includes("git tag --list '[0-9]*.[0-9]*.[0-9]*' --sort=-v:refname"), `${nome}: manca il filtro sui tag senza v`);
    assert.ok(!/git tag --list --sort=-v:refname/.test(testo), `${nome}: ordina anche i tag con v (v1.11.0 passerebbe avanti a 3.10.0)`);
  }
});

test("pr: resta lanciabile da Claude (per develop), le vecchie skill non esistono più", () => {
  const testo = readFileSync(path.join(skills, "pr", "SKILL.md"), "utf8");
  assert.ok(!/^disable-model-invocation:/m.test(testo), "pr deve poter essere lanciata da Claude con develop");
  for (const vecchia of ["pr-develop", "pr-main"]) {
    assert.ok(!existsSync(path.join(skills, vecchia)), `${vecchia} è stata unita in pr`);
  }
});

test("skill Blazor: lanciabili da Claude, limitate ai progetti Blazor e senza nomi di un progetto", () => {
  for (const nome of ["blazor-wrapper-component", "blazor-bunit-test", "blazor-playwright-test"]) {
    const testo = readFileSync(path.join(skills, nome, "SKILL.md"), "utf8");
    assert.match(testo, /^description: .*Solo progetti Blazor\.\r?$/m, `${nome}: la descrizione limita l'uso a Blazor`);
    assert.ok(!/^disable-model-invocation:/m.test(testo), `${nome}: deve poter essere lanciata da Claude`);
    assert.ok(!/AngeloDotNet|Gallery|ComponentTestContext/.test(testo), `${nome}: nomi di un progetto specifico`);
  }
});
