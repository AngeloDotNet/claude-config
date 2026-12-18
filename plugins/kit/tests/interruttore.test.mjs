// Test dell'interruttore degli hook (lib/interruttore.mjs): KIT_HOOKS=off e "hooks": "off" in kit-progetti.json.
// Esecuzione, dalla root del repository:  node --test "plugins/kit/tests/interruttore.test.mjs"
// Cartelle temporanee e home finta: non toccano ~/.claude.

import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { after, describe, test } from "node:test";
import { fileURLToPath } from "node:url";
import { hooksSospesi, hooksSospesiDa, soloAvvisi, sospesoDaAmbiente, sospesoDaConfigurazione } from "../scripts/lib/interruttore.mjs";
import { projectKey } from "../scripts/lib/rules.mjs";

const scripts = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "scripts");
const sandboxes = [];

function sandbox() {
  const base = mkdtempSync(path.join(os.tmpdir(), "kit-sw-"));
  sandboxes.push(base);
  const home = path.join(base, "home");
  const project = path.join(base, "project");
  mkdirSync(path.join(home, ".claude"), { recursive: true });
  mkdirSync(path.join(project, ".git"), { recursive: true });
  mkdirSync(path.join(project, "src", "Api"), { recursive: true });
  return { base, home, project };
}

const configurazione = (ctx, voce) => writeFileSync(path.join(ctx.home, ".claude", "kit-progetti.json"), JSON.stringify({ [projectKey(ctx.project)]: voce }));

/** Esegue uno script come hook: JSON su stdin, home finta e, se richiesto, KIT_HOOKS. */
function hook(script, input, ctx, { kitHooks } = {}) {
  const env = { ...process.env, USERPROFILE: ctx.home, HOME: ctx.home };
  delete env.KIT_HOOKS;
  if (kitHooks !== undefined) env.KIT_HOOKS = kitHooks;
  return spawnSync(process.execPath, [path.join(scripts, script)], { input: JSON.stringify(input), encoding: "utf8", env });
}

after(() => {
  for (const dir of sandboxes) rmSync(dir, { recursive: true, force: true });
});

describe("interruttore: valori riconosciuti", () => {
  test("KIT_HOOKS: off, 0 e false sospendono (senza distinguere le maiuscole); il resto no", () => {
    for (const v of ["off", "OFF", " Off ", "0", "false", "FALSE"]) assert.equal(sospesoDaAmbiente({ KIT_HOOKS: v }), true, v);
    for (const v of [undefined, "", "on", "1", "true", "no", "offline"]) assert.equal(sospesoDaAmbiente({ KIT_HOOKS: v }), false, String(v));
  });

  test("voce del progetto: solo la stringa «off» sospende", () => {
    const ctx = sandbox();
    const key = projectKey(ctx.project);
    assert.equal(sospesoDaConfigurazione(ctx.project, { [key]: { hooks: "off" } }), true);
    assert.equal(sospesoDaConfigurazione(ctx.project, { [key]: { hooks: "OFF" } }), true);
    for (const hooks of [false, 0, true, "on", "false", null, undefined]) {
      assert.equal(sospesoDaConfigurazione(ctx.project, { [key]: { hooks } }), false, String(hooks));
    }
    assert.equal(sospesoDaConfigurazione(ctx.project, {}), false);
  });

  test("dalla sottocartella vale la voce della radice del repository; un altro progetto non è toccato", () => {
    const ctx = sandbox();
    const key = projectKey(ctx.project);
    assert.equal(sospesoDaConfigurazione(path.join(ctx.project, "src", "Api"), { [key]: { hooks: "off" } }), true);
    assert.equal(sospesoDaConfigurazione(path.join(ctx.base, "altro"), { [key]: { hooks: "off" } }), false);
  });

  test("hooksSospesiDa: legge il cwd dal JSON di stdin e non lancia con input illeggibile", () => {
    const ctx = sandbox();
    const config = { [projectKey(ctx.project)]: { hooks: "off" } };
    assert.equal(hooksSospesiDa(JSON.stringify({ cwd: ctx.project }), { env: {}, config }), true);
    assert.equal(hooksSospesiDa("non json", { env: {}, config: {} }), false);
    assert.equal(hooksSospesi(ctx.project, { env: { KIT_HOOKS: "off" }, config: {} }), true);
  });
});

describe("interruttore: gli hook con KIT_HOOKS=off", () => {
  const BLOCCHI = [
    ["limit-one-question.mjs", { tool_input: { questions: [{ question: "a" }, { question: "b" }] } }],
    ["guard-commands.mjs", { tool_input: { command: "git push --force origin feature/x" } }],
    ["guard-write.mjs", { tool_input: { file_path: "appsettings.json", content: '{"Jwt": {"Key": "k3J9xQ2mZr8vLp0sT7wY"}}' } }],
  ];

  for (const [script, input] of BLOCCHI) {
    test(`${script}: senza interruttore blocca, con KIT_HOOKS=off no`, () => {
      const ctx = sandbox();
      const cwd = ctx.project;
      assert.equal(hook(script, { ...input, cwd }, ctx).status, 2, "controllo di riferimento: deve bloccare");
      const sospeso = hook(script, { ...input, cwd }, ctx, { kitHooks: "off" });
      assert.equal(sospeso.status, 0, sospeso.stderr);
      assert.equal(sospeso.stderr, "");
    });
  }

  test("prompt-start: senza interruttore aggiunge il promemoria, con KIT_HOOKS=off nessun output", () => {
    const ctx = sandbox();
    assert.match(hook("prompt-start.mjs", { cwd: ctx.project, session_id: "s1" }, ctx).stdout, /Regola inviolabile/);
    const sospeso = hook("prompt-start.mjs", { cwd: ctx.project, session_id: "s1" }, ctx, { kitHooks: "off" });
    assert.equal(sospeso.status, 0);
    assert.equal(sospeso.stdout, "");
  });

  for (const script of ["check-write.mjs", "session-close.mjs", "session-start.mjs"]) {
    test(`${script}: con KIT_HOOKS=off esce subito, senza output`, () => {
      const ctx = sandbox();
      const r = hook(script, { cwd: ctx.project, source: "startup", tool_input: { file_path: "docker-compose.yml", content: "image: app:latest" } }, ctx, { kitHooks: "off" });
      assert.equal(r.status, 0, r.stderr);
      assert.equal(r.stdout, "");
    });
  }

  test("check-write: senza interruttore avvisa su un tag latest, con KIT_HOOKS=off no", () => {
    const ctx = sandbox();
    const input = { cwd: ctx.project, tool_input: { file_path: "docker-compose.yml", content: "services:\n  api:\n    image: app:latest\n" } };
    assert.match(hook("check-write.mjs", input, ctx).stdout, /latest/);
    assert.equal(hook("check-write.mjs", input, ctx, { kitHooks: "off" }).stdout, "");
  });
});

describe("interruttore: per progetto, dalla configurazione", () => {
  test('"hooks": "off" nella voce sospende guard-commands, anche da una sottocartella', () => {
    const ctx = sandbox();
    configurazione(ctx, { hooks: "off" });
    for (const cwd of [ctx.project, path.join(ctx.project, "src", "Api")]) {
      const r = hook("guard-commands.mjs", { cwd, tool_input: { command: "git push --force origin feature/x" } }, ctx);
      assert.equal(r.status, 0, cwd);
    }
  });

  test("la voce di un altro progetto non sospende gli hook di questo", () => {
    const ctx = sandbox();
    writeFileSync(path.join(ctx.home, ".claude", "kit-progetti.json"), JSON.stringify({ [projectKey(path.join(ctx.base, "altro"))]: { hooks: "off" } }));
    assert.equal(hook("guard-commands.mjs", { cwd: ctx.project, tool_input: { command: "git push --force origin feature/x" } }, ctx).status, 2);
  });

  test('"hooks": false (booleano) non sospende', () => {
    const ctx = sandbox();
    configurazione(ctx, { hooks: false });
    assert.equal(hook("guard-commands.mjs", { cwd: ctx.project, tool_input: { command: "git push --force origin feature/x" } }, ctx).status, 2);
  });

  test("configurazione illeggibile: gli hook restano attivi (fail-open sul controllo, non sul blocco)", () => {
    const ctx = sandbox();
    writeFileSync(path.join(ctx.home, ".claude", "kit-progetti.json"), "{ non json");
    assert.equal(hook("guard-commands.mjs", { cwd: ctx.project, tool_input: { command: "git push --force origin feature/x" } }, ctx).status, 2);
  });
});

describe("modalità solo avvisi", () => {
  const forza = { tool_input: { command: "git push --force origin feature/x" } };

  test("valori riconosciuti: avvisi e warn (variabile o voce); off ha la precedenza", () => {
    const ctx = sandbox();
    for (const v of ["avvisi", "AVVISI", " warn "]) assert.equal(soloAvvisi(ctx.project, { env: { KIT_HOOKS: v }, config: {} }), true, v);
    for (const v of [undefined, "", "on", "off"]) assert.equal(soloAvvisi(ctx.project, { env: { KIT_HOOKS: v }, config: {} }), false, String(v));
    const key = projectKey(ctx.project);
    assert.equal(soloAvvisi(ctx.project, { env: {}, config: { [key]: { hooks: "avvisi" } } }), true);
    assert.equal(soloAvvisi(ctx.project, { env: { KIT_HOOKS: "off" }, config: { [key]: { hooks: "avvisi" } } }), false);
  });

  test("guard-commands: con KIT_HOOKS=avvisi il comando vietato passa con exit 0 e il messaggio come contesto", () => {
    const ctx = sandbox();
    const r = hook("guard-commands.mjs", { cwd: ctx.project, ...forza }, ctx, { kitHooks: "avvisi" });
    assert.equal(r.status, 0, r.stderr);
    assert.equal(r.stderr, "");
    const out = JSON.parse(r.stdout);
    assert.equal(out.hookSpecificOutput.hookEventName, "PreToolUse");
    assert.match(out.hookSpecificOutput.additionalContext, /modalità solo avvisi.*push forzato/s);
  });

  test("guard-commands: \"hooks\": \"avvisi\" nella voce del progetto, anche da una sottocartella", () => {
    const ctx = sandbox();
    configurazione(ctx, { hooks: "avvisi" });
    const r = hook("guard-commands.mjs", { cwd: path.join(ctx.project, "src", "Api"), ...forza }, ctx);
    assert.equal(r.status, 0, r.stderr);
    assert.match(r.stdout, /additionalContext/);
  });

  test("guard-write e limit-one-question: avviso invece di blocco", () => {
    const ctx = sandbox();
    const domande = { cwd: ctx.project, tool_input: { questions: [{ question: "a" }, { question: "b" }] } };
    assert.equal(hook("limit-one-question.mjs", domande, ctx).status, 2);
    const r = hook("limit-one-question.mjs", domande, ctx, { kitHooks: "avvisi" });
    assert.equal(r.status, 0, r.stderr);
    assert.match(r.stdout, /2 domande/);
  });

  test("senza modalità avvisi il blocco resta (exit 2, messaggio su stderr)", () => {
    const ctx = sandbox();
    const r = hook("guard-commands.mjs", { cwd: ctx.project, ...forza }, ctx);
    assert.equal(r.status, 2);
    assert.match(r.stderr, /Bloccato/);
    assert.equal(r.stdout, "");
  });
});
