// Test del registro dei blocchi (lib/blocchi.mjs): ~/.claude/kit-log.jsonl scritto da guard-commands, guard-write
// e limit-one-question, e letto da /kit:diagnosi.
// Esecuzione, dalla root del repository:  node --test "plugins/kit/tests/blocchi.test.mjs"
// Cartelle temporanee e home finta: non toccano ~/.claude.

import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { appendFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { after, describe, test } from "node:test";
import { fileURLToPath } from "node:url";
import { fileRegistro, leggiRegistro, regolaDaMotivo, registraBlocco, registroSpento, riassuntoBlocchi } from "../scripts/lib/blocchi.mjs";

const scripts = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "scripts");
const sandboxes = [];

function sandbox({ kit = false } = {}) {
  const base = mkdtempSync(path.join(os.tmpdir(), "kit-log-"));
  sandboxes.push(base);
  const home = path.join(base, "home");
  const project = path.join(base, "progetto-prova");
  mkdirSync(path.join(home, ".claude"), { recursive: true });
  mkdirSync(path.join(project, ".git"), { recursive: true });
  if (kit) {
    mkdirSync(path.join(project, ".claude", "rules"), { recursive: true });
    writeFileSync(path.join(project, ".claude", "rules", "core.md"), "# core\n");
  }
  return { base, home, project, log: path.join(home, ".claude", "kit-log.jsonl") };
}

/** Esegue uno script come hook, con home finta; `env` aggiunge o toglie variabili (valore undefined = tolta). */
function hook(script, input, ctx, env = {}) {
  const e = { ...process.env, USERPROFILE: ctx.home, HOME: ctx.home };
  delete e.KIT_LOG;
  delete e.KIT_HOOKS;
  for (const [k, v] of Object.entries(env)) {
    if (v === undefined) delete e[k];
    else e[k] = v;
  }
  return spawnSync(process.execPath, [path.join(scripts, script)], { input: JSON.stringify(input), encoding: "utf8", env: e });
}

const righe = (ctx) => (existsSync(ctx.log) ? readFileSync(ctx.log, "utf8").split("\n").filter(Boolean).map((r) => JSON.parse(r)) : []);

/** Esegue `fn` con la home finta nell'ambiente di questo processo (registraBlocco legge os.homedir()). */
function conHome(ctx, fn) {
  const salvate = { USERPROFILE: process.env.USERPROFILE, HOME: process.env.HOME, KIT_LOG: process.env.KIT_LOG };
  process.env.USERPROFILE = ctx.home;
  process.env.HOME = ctx.home;
  delete process.env.KIT_LOG;
  try {
    return fn();
  } finally {
    for (const [k, v] of Object.entries(salvate)) {
      if (v === undefined) delete process.env[k];
      else process.env[k] = v;
    }
  }
}

after(() => {
  for (const dir of sandboxes) rmSync(dir, { recursive: true, force: true });
});

describe("blocchi: regola ricavata dal motivo", () => {
  const CASI = [
    ["git add -A / --all o git add . (aggiungi i file per nome: git-flusso.md)", "git-add-ampio"],
    ["git commit -a (aggiunge tutti i file tracciati modificati)", "git-add-ampio"],
    ["git commit -n (forma corta di --no-verify: salto degli hook)", "salto-hook-firma"],
    ['git commit sul branch "main" (git-flusso.md: mai commit diretti su main/develop)', "commit-su-main-develop"],
    ["messaggio di commit non conforme: manca il tipo", "commit-non-conforme"],
    ['nome del tag "v1" non nel formato X.Y.Z', "tag-nome"],
    ['git tag dal branch "develop" (git-flusso.md)', "tag-branch"],
    ["git push forzato (riscrive la storia remota)", "push-force"],
    ['git push verso "main" (main e develop si aggiornano solo con una PR)', "push-main-develop"],
    ["cancellazione di un branch remoto non ammesso (git push --delete o :branch)", "branch-remoto"],
    ['git branch -d/-D di "main" (mai main o develop)', "branch-protetto"],
    ['git merge sul branch "develop" (le chiusure di git flow)', "merge-main-develop"],
    ["git reset --hard", "reset-hard"],
    ["git clean -f", "clean-forzato"],
    ["git checkout -f (scarta le modifiche non committate)", "scarto-modifiche"],
    ["git restore sull'intero albero (git restore . scarta)", "scarto-modifiche"],
    ["git stash drop (cancella modifiche messe da parte)", "stash-cancellazione"],
    ["git -c core.hooksPath (salto degli hook, come --no-verify)", "salto-hook-firma"],
    ["--no-verify (salto degli hook)", "salto-hook-firma"],
    ["cancellazione ricorsiva forzata (rm -rf / Remove-Item -Recurse -Force)", "rm-ricorsivo"],
    ["scrittura su file di un segreto (token GitHub)", "segreto-da-comando"],
    ["comando annidato oltre 3 livelli (shell dentro shell)", "annidamento"],
    ["gh issue create richiede la GitHub CLI, non ancora registrata per questo progetto", "gh-non-dichiarata"],
    ["gh repo delete (gestione del repository: non di Claude)", "gh-vietato"],
    ["gh pr merge (il merge di PR resta all'utente)", "gh-vietato"],
    ["un motivo mai visto", "altro"],
    [undefined, "altro"],
  ];
  for (const [motivo, atteso] of CASI) {
    test(`«${String(motivo).slice(0, 48)}» → ${atteso}`, () => assert.equal(regolaDaMotivo(motivo), atteso));
  }
});

describe("blocchi: scritti dagli hook", () => {
  test("guard-commands: una riga per blocco, senza il contenuto del comando", () => {
    const ctx = sandbox();
    const r = hook("guard-commands.mjs", { cwd: ctx.project, tool_input: { command: "git push --force origin feature/segreto-x" } }, ctx);
    assert.equal(r.status, 2);
    const voci = righe(ctx);
    assert.equal(voci.length, 1);
    assert.deepEqual(Object.keys(voci[0]).sort(), ["esito", "hook", "progetto", "regola", "ts"]);
    assert.equal(voci[0].hook, "guard-commands");
    assert.equal(voci[0].regola, "push-force");
    assert.equal(voci[0].esito, "bloccato");
    assert.equal(voci[0].progetto, "progetto-prova");
    assert.ok(!readFileSync(ctx.log, "utf8").includes("segreto-x"), "il registro contiene il testo del comando");
    assert.ok(Number.isFinite(Date.parse(voci[0].ts)));
  });

  test("guard-commands: i comandi più comuni hanno una regola riconosciuta, mai «altro»", () => {
    const ctx = sandbox();
    const comandi = ["git add -A", "git reset --hard", "git clean -fd", "git checkout -- .", "git restore .", "git stash drop", "rm -rf build", "git push origin main", "git push --force origin x", "git commit --no-verify -m 'feat: a'", "git tag v1.0.0", "gh repo delete x", "gh issue create --title t"];
    for (const command of comandi) {
      assert.equal(hook("guard-commands.mjs", { cwd: ctx.project, tool_input: { command } }, ctx).status, 2, command);
    }
    const voci = righe(ctx);
    assert.equal(voci.length, comandi.length);
    assert.deepEqual(voci.filter((v) => v.regola === "altro"), [], "regola non riconosciuta");
  });

  test("un comando consentito non scrive nulla", () => {
    const ctx = sandbox();
    assert.equal(hook("guard-commands.mjs", { cwd: ctx.project, tool_input: { command: "git status" } }, ctx).status, 0);
    assert.equal(existsSync(ctx.log), false);
  });

  test("guard-write: segreto in appsettings e pattern vietato (skip), una riga per regola", () => {
    const ctx = sandbox({ kit: true });
    const segreto = hook("guard-write.mjs", { cwd: ctx.project, tool_input: { file_path: "appsettings.json", content: '{"Jwt": {"Key": "k3J9xQ2mZr8vLp0sT7wY"}}' } }, ctx);
    assert.equal(segreto.status, 2);
    const skip = hook("guard-write.mjs", { cwd: ctx.project, tool_input: { file_path: "src/OrderTests.cs", content: '[Fact(Skip = "lento")]\npublic void T() {}\n' } }, ctx);
    assert.equal(skip.status, 2);
    assert.deepEqual(righe(ctx).map((v) => `${v.hook}/${v.regola}`), ["guard-write/segreto", "guard-write/skip"]);
    assert.ok(!readFileSync(ctx.log, "utf8").includes("k3J9xQ2mZr8vLp0sT7wY"), "il registro contiene il segreto");
  });

  test("limit-one-question: regola domanda-multipla", () => {
    const ctx = sandbox();
    const r = hook("limit-one-question.mjs", { cwd: ctx.project, tool_input: { questions: [{ question: "a" }, { question: "b" }] } }, ctx);
    assert.equal(r.status, 2);
    assert.deepEqual(righe(ctx).map((v) => `${v.hook}/${v.regola}`), ["limit-one-question/domanda-multipla"]);
  });

  test("KIT_LOG=off: il blocco resta ma il registro non si scrive", () => {
    const ctx = sandbox();
    const r = hook("guard-commands.mjs", { cwd: ctx.project, tool_input: { command: "git reset --hard" } }, ctx, { KIT_LOG: "off" });
    assert.equal(r.status, 2);
    assert.equal(existsSync(ctx.log), false);
  });

  test("KIT_HOOKS=off: l'hook non agisce e non scrive nel registro", () => {
    const ctx = sandbox();
    const r = hook("guard-commands.mjs", { cwd: ctx.project, tool_input: { command: "git reset --hard" } }, ctx, { KIT_HOOKS: "off" });
    assert.equal(r.status, 0);
    assert.equal(existsSync(ctx.log), false);
  });

  test("home non scrivibile: l'hook blocca lo stesso (fail-open sul registro)", () => {
    const ctx = sandbox();
    rmSync(path.join(ctx.home, ".claude"), { recursive: true, force: true });
    writeFileSync(path.join(ctx.home, ".claude"), "questo è un file, non una cartella");
    const r = hook("guard-commands.mjs", { cwd: ctx.project, tool_input: { command: "git reset --hard" } }, ctx);
    assert.equal(r.status, 2);
    assert.match(r.stderr, /Bloccato dall'hook guard-commands/);
  });
});

describe("blocchi: file e riassunto", () => {
  test("registroSpento: off, 0 e false", () => {
    for (const v of ["off", "OFF", "0", "false"]) assert.equal(registroSpento({ KIT_LOG: v }), true, v);
    for (const v of [undefined, "", "on", "1"]) assert.equal(registroSpento({ KIT_LOG: v }), false, String(v));
  });

  test("oltre 1 MiB il file si riduce alle ultime 1000 righe, con la nuova in coda", () => {
    const ctx = sandbox();
    const vecchia = JSON.stringify({ ts: "2026-01-01T00:00:00.000Z", hook: "h", regola: "r", esito: "bloccato", progetto: "x".repeat(900) }) + "\n";
    appendFileSync(ctx.log, vecchia.repeat(1200));
    conHome(ctx, () => registraBlocco({ hook: "guard-commands", regola: "nuova", cwd: ctx.project }));
    const voci = righe(ctx);
    assert.equal(voci.length, 1000);
    assert.equal(voci.at(-1).regola, "nuova");
  });

  test("riassuntoBlocchi: ultimi 7 giorni, raggruppati e ordinati; le righe illeggibili si ignorano", () => {
    const ctx = sandbox();
    const ora = new Date("2026-12-09T12:00:00.000Z");
    const voce = (giorniPrima, hook, regola) => JSON.stringify({ ts: new Date(ora.getTime() - giorniPrima * 86400000).toISOString(), hook, regola, esito: "bloccato", progetto: "p" });
    writeFileSync(
      ctx.log,
      [voce(1, "guard-commands", "push-force"), voce(2, "guard-write", "segreto"), voce(3, "guard-write", "segreto"), voce(10, "guard-write", "skip"), "{ non json", '{"ts": 5}'].join("\n") + "\n",
    );
    const r = riassuntoBlocchi({ giorni: 7, ora, file: ctx.log });
    assert.equal(r.totale, 3);
    assert.deepEqual(r.perRegola, [["guard-write/segreto", 2], ["guard-commands/push-force", 1]]);
  });

  test("senza file il riassunto è vuoto e leggiRegistro non lancia", () => {
    const ctx = sandbox();
    assert.deepEqual(leggiRegistro(ctx.log), []);
    assert.equal(riassuntoBlocchi({ file: ctx.log }).totale, 0);
    assert.ok(fileRegistro().endsWith("kit-log.jsonl"));
  });
});
