// Test del comando di priorità (scripts/priorita.mjs e lib/priorita.mjs).
// Esecuzione, dalla root del repository:  node --test "plugins/kit/tests/priorita.test.mjs"
// Home finta e cartelle temporanee: non toccano ~/.claude.

import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { after, describe, test } from "node:test";
import { fileURLToPath } from "node:url";
import { projectKey } from "../scripts/lib/rules.mjs";

const script = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "scripts", "priorita.mjs");
const sandboxes = [];

function setup(config) {
  const base = mkdtempSync(path.join(os.tmpdir(), "kit-prio-"));
  sandboxes.push(base);
  const home = path.join(base, "home");
  const project = path.join(base, "project");
  mkdirSync(project, { recursive: true });
  if (config !== undefined) {
    mkdirSync(path.join(home, ".claude"), { recursive: true });
    writeFileSync(path.join(home, ".claude", "kit-progetti.json"), typeof config === "string" ? config : JSON.stringify(config(projectKey(project))));
  }
  const file = path.join(home, ".claude", "kit-progetti.json");
  const run = (...args) =>
    spawnSync(process.execPath, [script, ...args], { cwd: project, encoding: "utf8", env: { ...process.env, USERPROFILE: home, HOME: home } });
  return { project, file, run, read: () => JSON.parse(readFileSync(file, "utf8")), key: projectKey(project) };
}

after(() => sandboxes.forEach((d) => rmSync(d, { recursive: true, force: true })));

describe("priorita", () => {
  test("stato: non-chiesta senza file, senza scrivere nulla", () => {
    const c = setup();
    const r = c.run("stato");
    assert.equal(r.status, 0, r.stderr);
    assert.equal(r.stdout.trim(), "non-chiesta");
    assert.equal(existsSync(c.file), false);
  });

  test("on crea il file e la voce; stato la legge", () => {
    const c = setup();
    assert.equal(c.run("on").status, 0);
    assert.deepEqual(c.read(), { [c.key]: { priorita: true } });
    assert.equal(c.run("stato").stdout.trim(), "attiva");
  });

  test("off conserva sincronizzazione, sito e le voci degli altri progetti", () => {
    const c = setup((k) => ({ altro: { sincronizzazione: true }, [k]: { sincronizzazione: true, priorita: true, sito: { esiste: false, chiesto: true } } }));
    const r = c.run("off");
    assert.equal(r.status, 0, r.stderr);
    assert.equal(r.stdout.trim(), "spenta");
    assert.deepEqual(c.read(), { altro: { sincronizzazione: true }, [c.key]: { sincronizzazione: true, priorita: false, sito: { esiste: false, chiesto: true } } });
    assert.equal(c.run("stato").stdout.trim(), "spenta");
  });

  test("non lascia file temporanei accanto alla configurazione", () => {
    const c = setup((k) => ({ [k]: {} }));
    c.run("on");
    assert.deepEqual(readdirSync(path.dirname(c.file)), ["kit-progetti.json"]);
  });

  test("file non valido: errore e contenuto invariato", () => {
    const c = setup("{ non json");
    const r = c.run("on");
    assert.equal(r.status, 1);
    assert.match(r.stderr, /Priorità non gestita/);
    assert.equal(readFileSync(c.file, "utf8"), "{ non json");
  });

  test("file che non è un oggetto: errore e contenuto invariato", () => {
    const c = setup("[1,2]");
    assert.equal(c.run("off").status, 1);
    assert.equal(readFileSync(c.file, "utf8"), "[1,2]");
  });

  test("comando sconosciuto: uso su stderr ed exit 1", () => {
    const c = setup();
    const r = c.run("boh");
    assert.equal(r.status, 1);
    assert.match(r.stderr, /Uso: node priorita\.mjs/);
  });
});
