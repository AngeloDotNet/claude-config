// Il progetto di prova (prove/) deve contenere ancora ogni difetto elencato in prove/attesi.json.
// Eseguire con: node --test plugins/kit/tests/prove.test.mjs

import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "..", "..", "prove");
const attesi = JSON.parse(readFileSync(path.join(root, "attesi.json"), "utf8"));

test("ogni tema ha dieci difetti con id distinti", () => {
  for (const [tema, difetti] of Object.entries(attesi)) assert.equal(difetti.length, 10, tema);
  const ids = Object.values(attesi).flat().map((d) => d.id);
  assert.equal(new Set(ids).size, ids.length);
});

test("ogni difetto elencato è ancora nel codice", () => {
  for (const { id, file, contiene, assente } of Object.values(attesi).flat()) {
    const text = readFileSync(path.join(root, "app", file), "utf8");
    assert.notEqual(contiene === undefined, assente === undefined, `${id}: serve «contiene» oppure «assente»`);
    if (contiene !== undefined) assert.ok(text.includes(contiene), `${id}: in ${file} non c'è più «${contiene}»`);
    else assert.ok(!text.includes(assente), `${id}: in ${file} ora c'è «${assente}»`);
  }
});
