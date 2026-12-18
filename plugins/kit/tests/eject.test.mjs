// Test del comando /kit:eject (scripts/eject.mjs e lib/eject.mjs). Tutto in cartelle temporanee e con home finta.
// Esecuzione, dalla root del repository:  node --test "plugins/kit/tests/eject.test.mjs"

import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { after, describe, test } from "node:test";
import { fileURLToPath } from "node:url";
import { applicaEject, formattaEject, pianoEject } from "../scripts/lib/eject.mjs";
import { projectKey } from "../scripts/lib/rules.mjs";

const scripts = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "scripts");
const sandboxes = [];

const scrivi = (file, testo) => {
  mkdirSync(path.dirname(file), { recursive: true });
  writeFileSync(file, testo);
};

/** Template finto con tre moduli (uno con versione breve) e progetto che ne ha copiati alcuni. */
function ambiente() {
  const base = mkdtempSync(path.join(os.tmpdir(), "kit-eject-"));
  sandboxes.push(base);
  const template = path.join(base, "template");
  const progetto = path.join(base, "progetto");
  const home = path.join(base, "home");
  mkdirSync(path.join(home, ".claude"), { recursive: true });
  scrivi(path.join(template, "_template", "moduli.json"), JSON.stringify({ moduli: [
    { nome: "core", cartella: "rules" },
    { nome: "git-flusso", cartella: "rules", versioneBreve: "_template/rules-standard/git-flusso.md" },
    { nome: "docker", cartella: "rules-optional" },
  ] }));
  scrivi(path.join(template, ".claude", "rules", "core.md"), "# core\n");
  scrivi(path.join(template, ".claude", "rules", "git-flusso.md"), "# git completo\n");
  scrivi(path.join(template, "_template", "rules-standard", "git-flusso.md"), "# git breve\n");
  scrivi(path.join(template, ".claude", "rules-optional", "docker.md"), "# docker\n");
  mkdirSync(path.join(progetto, ".git"), { recursive: true });
  scrivi(path.join(progetto, ".claude", "rules", "core.md"), "# core\r\n");
  scrivi(path.join(progetto, ".claude", "rules", "git-flusso.md"), "# git breve\n");
  scrivi(path.join(progetto, ".claude", "rules", "mio.md"), "# regola propria\n");
  scrivi(path.join(progetto, ".claude", "rules-optional", "docker.md"), "# docker MODIFICATO\n");
  scrivi(path.join(progetto, ".claude", "rules-optional", "dettaglio", "git-flusso.md"), "# git completo\n");
  scrivi(path.join(progetto, "CLAUDE.md"), "# P\n\n- **Profilo:** standard\n");
  return { base, template, progetto, home };
}

const rels = (voci) => voci.map((v) => v.rel).sort();

after(() => {
  for (const dir of sandboxes) rmSync(dir, { recursive: true, force: true });
});

describe("pianoEject", () => {
  test("rimuove i moduli identici (anche con fine riga diversa o versione breve), lascia modificati e propri", () => {
    const a = ambiente();
    const piano = pianoEject({ cwd: a.progetto, template: a.template, config: {} });
    assert.deepEqual(rels(piano.rimuovere), [".claude/rules-optional/dettaglio/git-flusso.md", ".claude/rules/core.md", ".claude/rules/git-flusso.md"]);
    assert.deepEqual(rels(piano.tenere), [".claude/rules-optional/docker.md", ".claude/rules/mio.md"]);
    assert.match(piano.tenere.find((t) => t.rel.endsWith("mio.md")).motivo, /non è un modulo/);
    assert.match(piano.tenere.find((t) => t.rel.endsWith("docker.md")).motivo, /modificato/);
  });

  test("segnala la voce del progetto in kit-progetti.json", () => {
    const a = ambiente();
    assert.equal(pianoEject({ cwd: a.progetto, template: a.template, config: { [projectKey(a.progetto)]: { hooks: "off" } } }).voceConfig, true);
    assert.equal(pianoEject({ cwd: a.progetto, template: a.template, config: {} }).voceConfig, false);
  });

  test("senza template o senza regole del kit lancia un errore chiaro", () => {
    const a = ambiente();
    assert.throws(() => pianoEject({ cwd: a.progetto, template: "", config: {} }), /KIT_CONFIG_TEMPLATE_DIR/);
    assert.throws(() => pianoEject({ cwd: a.base, template: a.template, config: {} }), /non usa le regole del kit/);
  });
});

describe("applicaEject", () => {
  test("cancella solo i file elencati, toglie le cartelle vuote e la voce, e non tocca CLAUDE.md", () => {
    const a = ambiente();
    const chiave = projectKey(a.progetto);
    const config = { [chiave]: { x: 1 }, altro: { y: 2 } };
    const piano = pianoEject({ cwd: a.progetto, template: a.template, config });
    let scritto = null;
    const r = applicaEject(piano, { config, scrivi: (_f, dati) => { scritto = dati; } });
    assert.equal(r.fatti.length, 3);
    assert.equal(r.voce, true);
    assert.deepEqual(scritto, { altro: { y: 2 } });
    assert.ok(!existsSync(path.join(a.progetto, ".claude", "rules", "core.md")));
    assert.ok(!existsSync(path.join(a.progetto, ".claude", "rules-optional", "dettaglio")), "la cartella vuota si toglie");
    assert.ok(existsSync(path.join(a.progetto, ".claude", "rules", "mio.md")));
    assert.ok(existsSync(path.join(a.progetto, ".claude", "rules-optional", "docker.md")));
    assert.ok(existsSync(path.join(a.progetto, "CLAUDE.md")));
  });

  test("rifiuta un percorso fuori da .claude", () => {
    const a = ambiente();
    const piano = { root: a.progetto, rimuovere: [{ rel: "CLAUDE.md", motivo: "" }], tenere: [], voceConfig: false };
    assert.throws(() => applicaEject(piano, { config: {}, scrivi: () => {} }), /fuori da \.claude/);
    assert.ok(existsSync(path.join(a.progetto, "CLAUDE.md")));
  });

  test("formattaEject distingue l'elenco dal risultato", () => {
    const a = ambiente();
    const piano = pianoEject({ cwd: a.progetto, template: a.template, config: {} });
    assert.match(formattaEject(piano), /nulla è stato cancellato/);
    assert.match(formattaEject(piano, { fatti: [".claude/rules/core.md"], voce: false }), /Eject del kit eseguito/);
  });
});

describe("script", () => {
  const lancia = (a, ...args) =>
    spawnSync(process.execPath, [path.join(scripts, "eject.mjs"), a.progetto, ...args], {
      encoding: "utf8",
      env: { ...process.env, KIT_CONFIG_TEMPLATE_DIR: a.template, USERPROFILE: a.home, HOME: a.home },
    });

  test("senza --applica non cancella nulla", () => {
    const a = ambiente();
    const r = lancia(a);
    assert.equal(r.status, 0, r.stderr);
    assert.match(r.stdout, /nulla è stato cancellato/);
    assert.ok(existsSync(path.join(a.progetto, ".claude", "rules", "core.md")));
  });

  test("con --applica cancella i file elencati e la voce nella home finta", () => {
    const a = ambiente();
    writeFileSync(path.join(a.home, ".claude", "kit-progetti.json"), JSON.stringify({ [projectKey(a.progetto)]: { x: 1 }, altro: {} }));
    const r = lancia(a, "--applica");
    assert.equal(r.status, 0, r.stderr);
    assert.match(r.stdout, /Eject del kit eseguito/);
    assert.ok(!existsSync(path.join(a.progetto, ".claude", "rules", "core.md")));
    assert.ok(existsSync(path.join(a.progetto, ".claude", "rules", "mio.md")));
    assert.deepEqual(JSON.parse(readFileSync(path.join(a.home, ".claude", "kit-progetti.json"), "utf8")), { altro: {} });
  });

  test("senza template stampa l'errore ed esce con 0", () => {
    const a = ambiente();
    const r = spawnSync(process.execPath, [path.join(scripts, "eject.mjs"), a.progetto], { encoding: "utf8", env: { ...process.env, KIT_CONFIG_TEMPLATE_DIR: "", CLAUDE_PLUGIN_ROOT: a.home, USERPROFILE: a.home, HOME: a.home } });
    assert.equal(r.status, 0);
    assert.match(r.stdout, /Eject non riuscito: serve il template/);
  });
});
