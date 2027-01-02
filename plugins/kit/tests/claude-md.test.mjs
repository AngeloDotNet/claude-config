// Test del CLAUDE.md modello: la scheda di avvio sta prima della regola inviolabile e non introduce un secondo
// campo «Profilo», che la sincronizzazione e `regole.mjs` leggerebbero al posto di quello vero.
// Esecuzione, dalla root del repository:  node --test "plugins/kit/tests/claude-md.test.mjs"

import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";
import { PROFILE_VALUE } from "../scripts/lib/layout.mjs";
import { filtraPerProfilo } from "../scripts/lib/marcatori.mjs";

const testo = readFileSync(path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "..", "..", "CLAUDE.md"), "utf8").replace(/\r\n/g, "\n");

test("la scheda di avvio precede la regola inviolabile", () => {
  const scheda = testo.indexOf("## Scheda di avvio");
  assert.ok(scheda > 0, "manca la scheda di avvio");
  assert.ok(scheda < testo.indexOf("## Regola inviolabile"), "la scheda deve stare prima della regola inviolabile");
});

test("la scheda nomina gli otto campi, e ognuno esiste nel modello", () => {
  const scheda = testo.slice(testo.indexOf("## Scheda di avvio"), testo.indexOf("## Regola inviolabile"));
  const campi = ["Profilo", "Scopo", "Tipo", "Stato", "Architettura backend", "Database", "Branch principale"];
  for (const campo of campi) {
    assert.ok(scheda.includes(campo), `la scheda non nomina ${campo}`);
    assert.match(testo, new RegExp(`^- \\*\\*${campo}:\\*\\*`, "m"), `nel modello manca il campo ${campo}`);
  }
  assert.match(scheda, /comandi di build e di test/);
  assert.match(testo, /\| Build backend \|/);
  assert.match(testo, /\| Test backend \|/);
});

test("c'è un solo campo «Profilo» riconosciuto dal codice", () => {
  const righe = testo.split("\n").filter((r) => new RegExp(PROFILE_VALUE.source, "i").test(r) || /^[ \t]*(?:-[ \t]*)?(?:\*\*)?Profilo:/.test(r));
  assert.equal(righe.length, 1, righe.join("\n"));
});

const campo = (t, nome) => t.split("\n").some((r) => r.startsWith(`- **${nome}:**`));

test("profilo mini: restano i campi da chiedere, spariscono quelli con default", () => {
  const mini = filtraPerProfilo(testo, "mini");
  for (const nome of ["Profilo", "Scopo", "Tipo", "Stato", "Architettura backend", "Database", "Tecnologia frontend", "Sviluppo mobile", "Branch principale"]) {
    assert.ok(campo(mini, nome), `manca ${nome}`);
  }
  for (const nome of ["ORM", "Cache", "Multi-tenancy", "Soft delete", "Logging", "Messaggistica", "Micro frontend", "Osservabilità", "Upload di file", "Repository (Clean e Vertical Slice)"]) {
    assert.equal(campo(mini, nome), false, `${nome} non va nel mini`);
  }
  assert.equal(mini.split("\n").filter((r) => r.startsWith("- **Default del profilo `mini`**")).length, 1);
  // I campi senza default restano nominati, così Claude sa che esistono.
  assert.match(mini, /Da chiedere quando diventano rilevanti.*Upload di file/);
  assert.ok(mini.length < 12000, `CLAUDE.md del mini: ${mini.length} caratteri`);
});

test("profili standard e strutturato: tutti i campi, nessun testo del mini", () => {
  for (const profilo of ["standard", "strutturato", null]) {
    const t = filtraPerProfilo(testo, profilo);
    for (const nome of ["ORM", "Cache", "Upload di file", "Osservabilità", "Micro frontend"]) assert.ok(campo(t, nome), `${profilo}: manca ${nome}`);
    assert.doesNotMatch(t, /Da chiedere quando diventano rilevanti|blocco:/);
    assert.equal(t.split("\n").filter((r) => r.startsWith("- **Default del profilo `mini`**")).length, 1);
  }
});
