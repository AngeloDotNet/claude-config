// Test dell'hook approve-cleanup (approvazione della cancellazione di branch di lavoro con PR mergiata) e della
// sua libreria. `gh` e `git` sono simulati nei test della libreria; lo script vero si prova solo nei casi che non
// dipendono da una PR reale. Eseguire con: node --test plugins/kit/tests/approve-cleanup.test.mjs

import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { decidiPulizia, MAX_RAMI, riconosciPulizia } from "../scripts/lib/approva-pulizia.mjs";

const radice = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const script = path.join(radice, "scripts", "approve-cleanup.mjs");

// ── Riconoscimento del comando ────────────────────────────────────────────────

test("riconosce la cancellazione locale e remota di branch di lavoro", () => {
  assert.deepEqual(riconosciPulizia("git branch -D feature/kit-consegna"), { tipo: "locale", rami: ["feature/kit-consegna"] });
  assert.deepEqual(riconosciPulizia("git branch -d feature/a bugfix/b"), { tipo: "locale", rami: ["feature/a", "bugfix/b"] });
  assert.deepEqual(riconosciPulizia("git branch --delete --force release/1.2.0"), { tipo: "locale", rami: ["release/1.2.0"] });
  assert.deepEqual(riconosciPulizia("git push origin --delete hotfix/1.2.1"), { tipo: "remoto", rami: ["hotfix/1.2.1"] });
  assert.deepEqual(riconosciPulizia("git push --delete origin feature/x feature/y"), { tipo: "remoto", rami: ["feature/x", "feature/y"] });
  assert.deepEqual(riconosciPulizia("git push origin :feature/x :bugfix/y"), { tipo: "remoto", rami: ["feature/x", "bugfix/y"] });
  assert.deepEqual(riconosciPulizia("  git branch -D feature/x  "), { tipo: "locale", rami: ["feature/x"] });
});

test("non riconosce nulla che non sia una cancellazione semplice di branch di lavoro", () => {
  const no = [
    "git branch -D main",
    "git branch -D develop",
    "git branch -D master",
    "git branch -D feature/x && rm -rf /",
    "git branch -D feature/x; ls",
    "git branch -D feature/x | cat",
    "git branch -D feature/x > out.txt",
    "git branch -D $(echo feature/x)",
    "git branch -D `echo feature/x`",
    "git branch -D 'feature/x'",
    'git branch -D "feature/x"',
    "git branch -D feature/*",
    "git branch -D feature/x\ngit branch -D main",
    "git branch -D feature/x\tmain",
    "git branch -D",
    "git branch feature/x",
    "git branch -rd origin/feature/x",
    "git branch -D refs/heads/feature/x",
    "git branch -D feature/..",
    "git -C ../altro branch -D feature/x",
    "git -c core.hooksPath=/x branch -D feature/x",
    "git push origin --delete main",
    "git push origin --delete develop",
    "git push origin :main",
    "git push origin --delete feature/x main",
    "git push upstream --delete feature/x",
    "git push --force origin :feature/x",
    "git push origin feature/x",
    "git push origin feature/x :feature/y",
    "git push origin --delete :feature/x",
    "git push origin --delete refs/heads/feature/x",
    "git push --all origin",
    "git tag -d feature/x",
    "echo git branch -D feature/x",
    "gh pr merge 3",
    "",
    "   ",
    null,
    undefined,
    42,
  ];
  for (const comando of no) assert.equal(riconosciPulizia(comando), null, `non doveva riconoscere: ${JSON.stringify(comando)}`);
});

test(`oltre ${MAX_RAMI} branch in un solo comando non si decide`, () => {
  const rami = Array.from({ length: MAX_RAMI + 1 }, (_, i) => `feature/f${i}`);
  assert.equal(riconosciPulizia(`git branch -D ${rami.join(" ")}`), null);
  assert.notEqual(riconosciPulizia(`git branch -D ${rami.slice(0, MAX_RAMI).join(" ")}`), null);
});

// ── Decisione, con gh e git simulati ──────────────────────────────────────────

const OID = "a".repeat(40);
const ALTRO = "b".repeat(40);

/** Dipendenze simulate: `prs` per branch, `punte` per riferimento, `antenati` come coppie "a>b". */
function dipendenze({ prs = {}, punte = {}, antenati = [], erroreGh = false } = {}) {
  return {
    prs: (ramo) => {
      if (erroreGh) throw new Error("gh non disponibile");
      return prs[ramo] ?? [];
    },
    punta: (rif) => punte[rif] ?? "",
    antenato: (a, b) => antenati.includes(`${a}>${b}`),
  };
}

const mergiata = (extra = {}) => ({ number: 7, state: "MERGED", baseRefName: "develop", headRefOid: OID, ...extra });

test("approva un branch con PR mergiata verso develop e punta uguale a quella della PR", () => {
  const esito = decidiPulizia(
    "git branch -D feature/x",
    dipendenze({ prs: { "feature/x": [mergiata()] }, punte: { "refs/heads/feature/x": OID } })
  );
  assert.equal(esito.decisione, "allow");
  assert.match(esito.motivo, /PR #7 mergiata verso develop/);
});

test("approva anche se il branch è un antenato del commit della PR e se la base è main", () => {
  const esito = decidiPulizia(
    "git branch -d release/1.2.0",
    dipendenze({
      prs: { "release/1.2.0": [mergiata({ baseRefName: "main" })] },
      punte: { "refs/heads/release/1.2.0": ALTRO },
      antenati: [`${ALTRO}>${OID}`],
    })
  );
  assert.equal(esito.decisione, "allow");
});

test("per il remoto controlla origin/<branch>, non il branch locale", () => {
  const dip = dipendenze({ prs: { "feature/x": [mergiata()] }, punte: { "refs/remotes/origin/feature/x": OID } });
  assert.equal(decidiPulizia("git push origin --delete feature/x", dip).decisione, "allow");
  const soloLocale = dipendenze({ prs: { "feature/x": [mergiata()] }, punte: { "refs/heads/feature/x": OID } });
  const esito = decidiPulizia("git push origin --delete feature/x", soloLocale);
  assert.equal(esito.decisione, "ask");
  assert.match(esito.motivo, /git fetch/);
});

test("chiede conferma se la PR del branch è ancora aperta, anche con una PR mergiata più vecchia", () => {
  const esito = decidiPulizia(
    "git branch -D feature/x",
    dipendenze({
      prs: { "feature/x": [mergiata(), { number: 9, state: "OPEN", baseRefName: "develop", headRefOid: ALTRO }] },
      punte: { "refs/heads/feature/x": OID },
    })
  );
  assert.equal(esito.decisione, "ask");
  assert.match(esito.motivo, /#9 è ancora aperta/);
});

test("chiede conferma se non c'è nessuna PR, o solo PR chiuse senza merge, o con altra destinazione", () => {
  for (const prs of [[], [{ number: 1, state: "CLOSED", baseRefName: "develop", headRefOid: OID }], [mergiata({ baseRefName: "feature/altro" })]]) {
    const esito = decidiPulizia("git branch -D feature/x", dipendenze({ prs: { "feature/x": prs }, punte: { "refs/heads/feature/x": OID } }));
    assert.equal(esito.decisione, "ask");
    assert.match(esito.motivo, /nessuna PR mergiata verso develop o main/);
  }
});

test("chiede conferma se il branch ha commit successivi a quelli della PR mergiata (nome riusato)", () => {
  const esito = decidiPulizia(
    "git branch -D feature/x",
    dipendenze({ prs: { "feature/x": [mergiata()] }, punte: { "refs/heads/feature/x": ALTRO } })
  );
  assert.equal(esito.decisione, "ask");
  assert.match(esito.motivo, /commit successivi/);
});

test("chiede conferma se gh non risponde o se il branch non esiste", () => {
  const gh = decidiPulizia("git branch -D feature/x", dipendenze({ erroreGh: true }));
  assert.equal(gh.decisione, "ask");
  assert.match(gh.motivo, /non riesco a leggere/);
  const assente = decidiPulizia("git branch -D feature/x", dipendenze({ prs: { "feature/x": [mergiata()] } }));
  assert.equal(assente.decisione, "ask");
  assert.match(assente.motivo, /non trovo il branch locale/);
});

test("con più branch basta uno non verificato per chiedere conferma per tutto il comando", () => {
  const dip = dipendenze({
    prs: { "feature/a": [mergiata()], "feature/b": [{ number: 2, state: "OPEN", baseRefName: "develop", headRefOid: OID }] },
    punte: { "refs/heads/feature/a": OID, "refs/heads/feature/b": OID },
  });
  const esito = decidiPulizia("git branch -D feature/a feature/b", dip);
  assert.equal(esito.decisione, "ask");
  assert.match(esito.motivo, /feature\/b/);
});

test("un comando non riconosciuto non riceve nessuna decisione", () => {
  assert.equal(decidiPulizia("git status", dipendenze()), null);
  assert.equal(decidiPulizia("git branch -D main", dipendenze()), null);
});

// ── Lo script vero ────────────────────────────────────────────────────────────

function eseguiHook(input, env = {}) {
  const r = spawnSync(process.execPath, [script], {
    input: JSON.stringify(input),
    encoding: "utf8",
    timeout: 60000,
    env: { ...process.env, KIT_HOOKS: "", ...env },
  });
  return { code: r.status, out: r.stdout ?? "", err: r.stderr ?? "" };
}

test("script: un comando che non è una cancellazione non produce output né errori", () => {
  const r = eseguiHook({ tool_name: "Bash", cwd: os.tmpdir(), tool_input: { command: "git status" } });
  assert.deepEqual([r.code, r.out, r.err], [0, "", ""]);
});

test("script: uno strumento diverso da Bash e PowerShell, o un input illeggibile, non produce nulla", () => {
  assert.equal(eseguiHook({ tool_name: "Edit", tool_input: { command: "git branch -D feature/x" } }).out, "");
  const r = spawnSync(process.execPath, [script], { input: "non è json", encoding: "utf8", timeout: 20000 });
  assert.deepEqual([r.status, r.stdout], [0, ""]);
});

test("script: con KIT_HOOKS=off l'hook è sospeso anche per una cancellazione riconosciuta", () => {
  const r = eseguiHook({ tool_name: "Bash", cwd: os.tmpdir(), tool_input: { command: "git branch -D feature/x" } }, { KIT_HOOKS: "off" });
  assert.deepEqual([r.code, r.out], [0, ""]);
});

test("script: se la PR non si può verificare risponde «ask» con il formato di Claude Code, mai «allow»", () => {
  const cartella = mkdtempSync(path.join(os.tmpdir(), "kit-cleanup-"));
  try {
    const r = eseguiHook({ tool_name: "PowerShell", cwd: cartella, tool_input: { command: "git branch -D feature/x" } });
    assert.equal(r.code, 0);
    const json = JSON.parse(r.out);
    assert.equal(json.hookSpecificOutput.hookEventName, "PreToolUse");
    assert.equal(json.hookSpecificOutput.permissionDecision, "ask");
    assert.match(json.hookSpecificOutput.permissionDecisionReason, /^Kit, pulizia dei branch: feature\/x/);
  } finally {
    rmSync(cartella, { recursive: true, force: true });
  }
});

// ── Registrazione nel plugin ──────────────────────────────────────────────────

test("hooks.json registra approve-cleanup su Bash e PowerShell accanto a guard-commands", () => {
  const hooks = JSON.parse(readFileSync(path.join(radice, "hooks", "hooks.json"), "utf8"));
  const voce = hooks.hooks.PreToolUse.find((v) => v.matcher === "Bash|PowerShell");
  assert.ok(voce, "manca la voce PreToolUse per Bash|PowerShell");
  const comandi = voce.hooks.map((h) => h.args.join(" "));
  assert.ok(comandi.some((c) => c.endsWith("scripts/guard-commands.mjs")), "guard-commands resta registrato");
  assert.ok(comandi.some((c) => c.endsWith("scripts/approve-cleanup.mjs")), "approve-cleanup è registrato");
});
