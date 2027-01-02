// Test dei blocchi marcati del CLAUDE.md modello: filtro per profilo e copia con `regole.mjs`.
// Eseguire con: node --test plugins/kit/tests/marcatori.test.mjs

import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { cpSync, existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { filtraPerProfilo } from "../scripts/lib/marcatori.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const script = path.join(here, "..", "scripts", "regole.mjs");

const MODELLO = [
  "# Modello",
  "- **Profilo:** [standard (consigliato per i progetti nuovi) | strutturato | mini]",
  "<!-- blocco:no-mini -->",
  "lungo",
  "<!-- /blocco:no-mini -->",
  "<!-- blocco:solo-mini -->",
  "corto",
  "<!-- /blocco:solo-mini -->",
  "fine",
  "",
].join("\n");

test("mini: toglie i blocchi no-mini e i marcatori dei blocchi solo-mini", () => {
  const out = filtraPerProfilo(MODELLO, "mini");
  assert.doesNotMatch(out, /lungo|blocco:/);
  assert.match(out, /^corto\nfine\n$/m);
});

test("altri profili e solo Git: toglie i blocchi solo-mini e i marcatori", () => {
  for (const profilo of ["standard", "strutturato", null]) {
    const out = filtraPerProfilo(MODELLO, profilo);
    assert.doesNotMatch(out, /corto|blocco:/, String(profilo));
    assert.match(out, /^lungo\nfine\n$/m);
  }
});

test("conserva i fine riga CRLF e lascia invariato un testo senza marcatori", () => {
  const crlf = MODELLO.replace(/\n/g, "\r\n");
  assert.equal(filtraPerProfilo(crlf, "mini"), filtraPerProfilo(MODELLO, "mini").replace(/\n/g, "\r\n"));
  assert.equal(filtraPerProfilo("a\r\nb", "mini"), "a\r\nb");
});

test("marcatori non validi: errore", () => {
  const casi = {
    "non chiuso": "<!-- blocco:no-mini -->\nx\n",
    "chiuso senza apertura": "x\n<!-- /blocco:no-mini -->\n",
    annidato: "<!-- blocco:no-mini -->\n<!-- blocco:solo-mini -->\n<!-- /blocco:solo-mini -->\n<!-- /blocco:no-mini -->\n",
    "chiusura diversa": "<!-- blocco:no-mini -->\n<!-- /blocco:solo-mini -->\n",
    "nome sconosciuto": "<!-- blocco:mini -->\n<!-- /blocco:mini -->\n",
    "non su riga propria": "testo <!-- blocco:no-mini -->\n<!-- /blocco:no-mini -->\n",
  };
  for (const [nome, testo] of Object.entries(casi)) assert.throws(() => filtraPerProfilo(testo, "mini"), /marcator/i, nome);
});

/** Template temporaneo con il CLAUDE.md dato e una cartella di progetto vuota. */
function conTemplate(claude, fn) {
  const root = mkdtempSync(path.join(os.tmpdir(), "kit-marcatori-"));
  try {
    const template = path.join(root, "template");
    const target = path.join(root, "progetto");
    cpSync(path.join(here, "..", "template"), template, { recursive: true });
    cpSync(path.join(here, "..", "template", ".gitignore"), path.join(target, ".gitignore"));
    writeFileSync(path.join(template, "CLAUDE.md"), claude);
    const copia = (profilo) =>
      spawnSync(process.execPath, [script, "copia", "--template", template, "--target", target, "--profilo", profilo], { encoding: "utf8", timeout: 30000 });
    fn({ target, copia });
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
}

test("copia: il CLAUDE.md del progetto è filtrato per profilo e ha il profilo scritto", () => {
  for (const [profilo, presente, assente] of [["mini", "corto", "lungo"], ["standard", "lungo", "corto"]]) {
    conTemplate(MODELLO, ({ target, copia }) => {
      const r = copia(profilo);
      assert.equal(r.status, 0, r.stderr);
      const testo = readFileSync(path.join(target, "CLAUDE.md"), "utf8");
      assert.match(testo, new RegExp(`\\*\\*Profilo:\\*\\* ${profilo}`));
      assert.ok(testo.includes(presente));
      assert.ok(!testo.includes(assente) && !testo.includes("blocco:"));
    });
  }
});

test("copia: un CLAUDE.md già presente non viene filtrato", () => {
  conTemplate(MODELLO, ({ target, copia }) => {
    const mio = "## Progetto\n- **Profilo:** mini\n<!-- blocco:no-mini -->\nmio\n<!-- /blocco:no-mini -->\n";
    writeFileSync(path.join(target, "CLAUDE.md"), mio);
    const r = copia("mini");
    assert.equal(r.status, 0, r.stderr);
    assert.equal(readFileSync(path.join(target, "CLAUDE.md"), "utf8"), mio);
  });
});

test("copia: con marcatori non validi nel modello non scrive nulla", () => {
  conTemplate("<!-- blocco:no-mini -->\nx\n", ({ target, copia }) => {
    const r = copia("mini");
    assert.equal(r.status, 1);
    assert.match(r.stderr, /marcator/i);
    assert.ok(!existsSync(path.join(target, ".claude")) && !existsSync(path.join(target, "CLAUDE.md")));
  });
});
