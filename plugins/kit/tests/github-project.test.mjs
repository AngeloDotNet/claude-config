// Test di guard-commands per i GitHub Project (git-flusso.md, «Integrazione GitHub»): i comandi
// gh project di scrittura passano solo con la riga «GitHub CLI (gh) installata» sì; la lettura è libera;
// la cancellazione di un Project è sempre bloccata. Ogni caso usa una cartella temporanea con CLAUDE.md.
// Eseguire con: node --test plugins/kit/tests/github-project.test.mjs

import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const scripts = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "scripts");

function guard(command, cwd) {
  const r = spawnSync(process.execPath, [path.join(scripts, "guard-commands.mjs")], {
    input: JSON.stringify({ tool_input: { command }, cwd }),
    encoding: "utf8",
    timeout: 15000,
    env: { ...process.env, KIT_LOG: "off" }, // i blocchi dei test non vanno nel registro reale (lib/blocchi.mjs)
  });
  return { code: r.status, err: r.stderr ?? "" };
}

/** Cartella temporanea con il CLAUDE.md indicato, passata a fn. */
function project(claudeMd, fn) {
  const dir = mkdtempSync(path.join(os.tmpdir(), "kit-ghproject-"));
  try {
    writeFileSync(path.join(dir, "CLAUDE.md"), claudeMd, "utf8");
    return fn(dir);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

const ghLine = (value) =>
  `# Progetto\n\n## Eccezioni alle regole globali\n- [nessuna]\n` +
  `- **GitHub CLI (gh) installata:** ${value}\n`;

test("gh project create/item-add: senza gh sì sono bloccati (fail closed)", () => {
  project(ghLine("no (2026-12-03)"), (dir) => {
    assert.equal(guard("gh project create --owner AngeloDotNet --title \"Piano\"", dir).code, 2);
    assert.equal(guard("gh project item-add 1 --owner AngeloDotNet --url https://github.com/AngeloDotNet/claude-config/issues/173", dir).code, 2);
  });
});

test("gh project create/item-add: con gh sì passano", () => {
  project(ghLine("sì (2026-12-03)"), (dir) => {
    assert.equal(guard("gh project create --owner AngeloDotNet --title \"Piano\"", dir).code, 0);
    assert.equal(guard("gh project item-add 1 --owner AngeloDotNet --url https://github.com/AngeloDotNet/claude-config/issues/173", dir).code, 0);
    assert.equal(guard("gh project link 1 --owner AngeloDotNet --repo AngeloDotNet/claude-config", dir).code, 0);
  });
});

test("gh project list/view: lettura sempre consentita, anche senza riga gh", () => {
  project(ghLine("no (2026-12-03)"), (dir) => {
    assert.equal(guard("gh project list --owner AngeloDotNet", dir).code, 0);
    assert.equal(guard("gh project view 1 --owner AngeloDotNet", dir).code, 0);
  });
});

test("gh project delete: sempre bloccato, anche con gh sì", () => {
  project(ghLine("sì (2026-12-03)"), (dir) => {
    assert.equal(guard("gh project delete 1 --owner AngeloDotNet", dir).code, 2);
  });
});
