// Test di lib/io.mjs e del salvataggio dello stato (rilievi 2.7, 2.10 e 2.13 di ANALISI-MIGLIORAMENTI-2.md):
// JSON con BOM, scrittura atomica, unione dello stato tra sessioni in parallelo e potatura delle cartelle sparite.
// Lo stato si prova in un processo figlio con una home finta, per non toccare ~/.claude reale.
// Eseguire con: node --test plugins/kit/tests/io.test.mjs

import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { parseJson, readJson, stripBom, writeJsonAtomic } from "../scripts/lib/io.mjs";

const lib = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "scripts", "lib");

test("BOM: parseJson e readJson accettano un file salvato con BOM UTF-8", () => {
  const dir = mkdtempSync(path.join(os.tmpdir(), "kit-io-"));
  try {
    const file = path.join(dir, "kit-progetti.json");
    writeFileSync(file, "﻿" + JSON.stringify({ a: { sincronizzazione: true } }), "utf8");
    assert.deepEqual(readJson(file), { a: { sincronizzazione: true } });
    assert.deepEqual(parseJson('﻿{"x":1}'), { x: 1 });
    assert.equal(stripBom("abc"), "abc");
    assert.throws(() => parseJson("﻿non json"));
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("writeJsonAtomic: scrive il file e non lascia file temporanei", () => {
  const dir = mkdtempSync(path.join(os.tmpdir(), "kit-io-"));
  try {
    const file = path.join(dir, "stato.json");
    writeJsonAtomic(file, { b: 2 });
    writeJsonAtomic(file, { b: 3 });
    assert.deepEqual(JSON.parse(readFileSync(file, "utf8")), { b: 3 });
    assert.deepEqual(readdirSync(dir).filter((f) => f.endsWith(".tmp")), []);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

/** Esegue `code` (modulo ES) con una home finta e restituisce lo stato salvato. */
function withHome(home, code) {
  const r = spawnSync(process.execPath, ["--input-type=module", "-e", code], {
    encoding: "utf8",
    env: { ...process.env, HOME: home, USERPROFILE: home },
  });
  assert.equal(r.status, 0, r.stderr);
  return JSON.parse(readFileSync(path.join(home, ".claude", "session-rules-state.json"), "utf8"));
}

test("saveState: con lo stato iniziale unisce le modifiche a quelle di un'altra sessione e pota le cartelle sparite", () => {
  const home = mkdtempSync(path.join(os.tmpdir(), "kit-home-"));
  try {
    mkdirSync(path.join(home, ".claude"));
    const a = path.join(home, "progetto-a").replace(/\\/g, "/");
    const b = path.join(home, "progetto-b").replace(/\\/g, "/");
    const gone = path.join(home, "sparito").replace(/\\/g, "/");
    mkdirSync(a);
    mkdirSync(b);
    // Stato iniziale con BOM: va letto lo stesso.
    writeFileSync(path.join(home, ".claude", "session-rules-state.json"), "﻿" + JSON.stringify({ [`${a}#plugin`]: "s0", [`${gone}#plugin`]: "s0" }));
    const rules = pathToFileURL(path.join(lib, "rules.mjs")).href;
    const state = withHome(
      home,
      `import { loadState, saveState } from ${JSON.stringify(rules)};
       import { writeFileSync } from "node:fs";
       const state = loadState();
       const before = JSON.stringify(state);
       // Un'altra sessione scrive nel frattempo la sua voce.
       const other = { ...state, [${JSON.stringify(`${b}#plugin`)}]: "s2" };
       writeFileSync(${JSON.stringify(path.join(home, ".claude", "session-rules-state.json"))}, JSON.stringify(other));
       state[${JSON.stringify(`${a}#plugin`)}] = "s1";
       saveState(state, before);`
    );
    assert.equal(state[`${a}#plugin`], "s1"); // la modifica di questa sessione
    assert.equal(state[`${b}#plugin`], "s2"); // quella dell'altra sessione resta
    assert.equal(`${gone}#plugin` in state, false); // cartella sparita: voce tolta
  } finally {
    rmSync(home, { recursive: true, force: true });
  }
});
