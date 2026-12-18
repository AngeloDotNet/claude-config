// Controllo a campione: ogni blocco di guard-commands dice cosa fare al posto del comando vietato,
// cioè non ricade sul testo generico «la esegue l'utente» (tranne le operazioni che sono davvero dell'utente).
// Esecuzione, dalla root del repository:  node --test "plugins/kit/tests/messaggi-blocco.test.mjs"

import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { after, test } from "node:test";
import { fileURLToPath } from "node:url";

const script = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "scripts", "guard-commands.mjs");
const base = mkdtempSync(path.join(os.tmpdir(), "kit-msg-"));
const progetto = path.join(base, "progetto");
mkdirSync(path.join(base, "home", ".claude"), { recursive: true });
mkdirSync(path.join(progetto, ".git"), { recursive: true });
after(() => rmSync(base, { recursive: true, force: true }));

const GENERICO = /la esegue l'utente\./;

function blocco(command) {
  const env = { ...process.env, USERPROFILE: path.join(base, "home"), HOME: path.join(base, "home"), KIT_LOG: "off" };
  delete env.KIT_HOOKS;
  return spawnSync(process.execPath, [script], { input: JSON.stringify({ cwd: progetto, tool_input: { command } }), encoding: "utf8", env });
}

const CON_ALTERNATIVA = [
  "git push --force origin feature/x",
  "git reset --hard HEAD~1",
  "git clean -fd",
  "git checkout -f",
  "git checkout -- .",
  "git restore .",
  "git stash drop",
  "git commit --no-verify -m 'fix(x): y'",
  "rm -rf cartella",
  "git branch -D main",
  "git push origin --delete develop",
  "git add -A",
  "git push origin main",
];

for (const comando of CON_ALTERNATIVA) {
  test(`«${comando}» è bloccato e dice cosa fare`, () => {
    const r = blocco(comando);
    assert.equal(r.status, 2, r.stdout + r.stderr);
    assert.match(r.stderr, /Bloccato dall'hook guard-commands: .+\. .{20,}/);
    assert.doesNotMatch(r.stderr, GENERICO, r.stderr);
  });
}
