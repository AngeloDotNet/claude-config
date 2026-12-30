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
  assert.equal(dirs.length, 20, `attese 20 skill, trovate ${dirs.length}: ${dirs.join(", ")}`);
  for (const d of dirs) {
    const file = path.join(skills, d, "SKILL.md");
    assert.ok(existsSync(file), `manca SKILL.md in ${d}`);
    const text = readFileSync(file, "utf8").replace(/\r\n/g, "\n");
    assert.match(text, /^---\n[\s\S]*?^description: .+/m, `frontmatter senza description in ${d}`);
  }
});

test("frontmatter delle skill: nessuna chiave ripetuta", () => {
  for (const d of dirs) {
    const text = readFileSync(path.join(skills, d, "SKILL.md"), "utf8").replace(/\r\n/g, "\n");
    const testata = text.split("\n---\n")[0];
    const chiavi = [...testata.matchAll(/^([A-Za-z][\w-]*):/gm)].map((m) => m[1]);
    assert.deepEqual(chiavi, [...new Set(chiavi)], `chiave ripetuta nel frontmatter di ${d}`);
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

test("pull-request: nessuna iniezione di comandi nel passo 0", () => {
  assert.ok(!readFileSync(path.join(skills, "pull-request", "SKILL.md"), "utf8").includes("```!"), "pull-request: il passo 0 ha rami condizionali");
});

test("consegna: parte solo con il sì, legge commit-passo e rilascio senza lanciarle, una sola conferma", () => {
  const testo = readFileSync(path.join(skills, "consegna", "SKILL.md"), "utf8").replace(/\r\n/g, "\n");
  assert.ok(!/^disable-model-invocation:/m.test(testo), "Claude può lanciarla dopo il sì dell'utente");
  assert.match(testo, /^description: Usala quando [^\n]*«Lancio la consegna\?»; mai senza quel sì\./m);
  for (const atteso of ["/security-review", "temi/contratto.md", "temi/fullstack.md", "merge-tree --write-tree"]) assert.ok(testo.includes(atteso), atteso);
  for (const riferita of ["commit-passo", "rilascio", "pull-request"]) {
    assert.ok(existsSync(path.join(skills, riferita, "SKILL.md")), `consegna usa ${riferita}`);
  }
  assert.ok(testo.includes("`../commit-passo/SKILL.md`") && testo.includes("`../rilascio/SKILL.md`"), "commit-passo e rilascio si leggono, non si lanciano (sono a lancio manuale)");
  assert.match(testo, /\*\*Non fare il merge di nessuna PR\*\*/);
  assert.match(testo, /Con un rilascio, chiedi una sola volta/);
  assert.match(testo, /Rilascio X\.Y\.Z confermato dall'utente con \/kit:consegna/, "il segno della conferma nella descrizione della PR verso main");
  assert.match(testo, /tag --list '\[0-9\]\*\.\[0-9\]\*\.\[0-9\]\*'/, "l'ultimo tag di rilascio esclude i tag con v");
});

test("consegna e pull-request: la code review segue la stessa procedura, prima dei commit e della PR", () => {
  const leggi = (...parti) => readFileSync(path.join(skills, ...parti), "utf8").replace(/\r\n/g, "\n");
  const consegna = leggi("consegna", "SKILL.md");
  assert.ok(consegna.includes("`../pull-request/review.md`"));
  assert.ok(consegna.indexOf("2b. **Code review.**") < consegna.indexOf("3. **Commit.**"), "la review viene prima dei commit");
  assert.ok(leggi("pull-request", "SKILL.md").includes("`review.md`"));
  const review = leggi("pull-request", "review.md");
  for (const atteso of ["review.mjs\" stato", "review.mjs\" segna", "`medium`", "`senza-review`", "Seconda review solo se hai corretto un Bloccante"]) {
    assert.ok(review.includes(atteso), atteso);
  }
});

test("consegna: le skill che chiama conoscono l'eccezione (pull-request per main e pulizia, rilascio per i sì)", () => {
  const pr = readFileSync(path.join(skills, "pull-request", "SKILL.md"), "utf8");
  const rilascio = readFileSync(path.join(skills, "rilascio", "SKILL.md"), "utf8");
  assert.ok(pr.includes("o se la chiama `/kit:consegna`"), "pull-request può essere chiamata da consegna con main e pulizia");
  assert.equal(pr.split("`/kit:consegna`").length - 1 >= 3, true, "pull-request cita consegna al lancio, al passo 4 e al passo 10e");
  assert.ok(rilascio.includes("Fa eccezione `/kit:consegna`"), "rilascio dichiara la conferma unica di consegna");
});

test("rilascio e consegna: l'ultimo tag di rilascio esclude i tag con prefisso v", () => {
  for (const nome of ["rilascio", "consegna"]) {
    const testo = readFileSync(path.join(skills, nome, "SKILL.md"), "utf8");
    assert.ok(testo.includes("git tag --list '[0-9]*.[0-9]*.[0-9]*' --sort=-v:refname"), `${nome}: manca il filtro sui tag senza v`);
    assert.ok(!/git tag --list --sort=-v:refname/.test(testo), `${nome}: ordina anche i tag con v (v1.11.0 passerebbe avanti a 3.10.0)`);
  }
});

test("pull-request: resta lanciabile da Claude (per develop), le vecchie skill non esistono più", () => {
  const testo = readFileSync(path.join(skills, "pull-request", "SKILL.md"), "utf8");
  assert.ok(!/^disable-model-invocation:/m.test(testo), "pull-request deve poter essere lanciata da Claude con develop");
  for (const vecchia of ["pr-develop", "pr-main"]) {
    assert.ok(!existsSync(path.join(skills, vecchia)), `${vecchia} è stata unita in pull-request`);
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

test("skill appengine: lanciabile da Claude, limitata ad ASP.NET Core ed esclude Blazor WebAssembly", () => {
  const testo = readFileSync(path.join(skills, "appengine", "SKILL.md"), "utf8");
  assert.match(testo, /^description: Usala prima di [^\n]*ASP\.NET Core[^\n]*Blazor WebAssembly[^\n]*$/m);
  assert.ok(!/^disable-model-invocation:/m.test(testo), "appengine deve poter essere lanciata da Claude");
});

test("skill appengine: presenta le librerie e rimanda al repository pubblico", () => {
  const testo = readFileSync(path.join(skills, "appengine", "SKILL.md"), "utf8");
  assert.ok(testo.includes("http://wiki.aepserver.it/appengine/intro"), "rimando alla wiki");
  assert.match(testo, /licenza MIT/);
  assert.match(testo, /Senza il sì non aggiungere né pacchetti né feed/, "il feed si aggiunge solo con il sì");
});

test("skill appengine: legge la versione senza feed configurato e controlla le sorgenti esistenti", () => {
  const testo = readFileSync(path.join(skills, "appengine", "SKILL.md"), "utf8");
  assert.ok(testo.includes("http://nuget.aepserver.it/v3/package/<id in minuscolo>/index.json"), "elenco delle versioni del feed");
  assert.ok(testo.includes("dotnet nuget list source"), "anche le sorgenti ereditate");
  assert.match(testo, /senza `allowInsecureConnections`[^\n]*aggiungilo/, "sorgente già presente senza l'attributo");
});

test("skill appengine: copre nuget.config, nuove versioni e nuova soluzione", () => {
  const testo = readFileSync(path.join(skills, "appengine", "SKILL.md"), "utf8");
  assert.match(testo, /^description: [^\n]*nuova soluzione[^\n]*$/m);
  assert.match(testo, /value="http:\/\/nuget\.aepserver\.it\/v3\/index\.json" allowInsecureConnections="true"/, "l'indirizzo del feed è nella skill");
  assert.match(testo, /<package pattern="TinyAppEngine\*" \/>/, "il feed dell'autore serve solo i pacchetti TinyAppEngine");
  assert.match(testo, /allowInsecureConnections[^\n]*reti fidate/, "con un feed HTTP la skill avvisa che non è cifrato");
  assert.ok(testo.includes("dotnet list package --outdated"));
  assert.match(testo, /<activePackageSource>\s*<add key="All" value="\(Aggregate source\)" \/>/, "come in docs/installazione.md di appengine");
});
