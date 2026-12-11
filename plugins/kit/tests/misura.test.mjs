// Il peso delle regole non cresce senza che qualcuno lo decida (issue #218).
// Se fallisce: ridurre il testo, oppure alzare di proposito la soglia in scripts/lib/misura.mjs.
// Eseguire con: node --test plugins/kit/tests/misura.test.mjs
import { test } from "node:test";
import assert from "node:assert/strict";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { misura, PROFILI, SOGLIE, stimaToken } from "../scripts/lib/misura.mjs";

const template = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "..", "..");

test("la stima dei token è caratteri diviso 4", () => {
  assert.equal(stimaToken(4000), 1000);
});

for (const profilo of PROFILI) {
  test(`profilo ${profilo}: le regole restano entro le soglie`, () => {
    const m = misura(profilo, template);
    assert.ok(m.sempre > 0 && m.conPaths > 0, "nessuna regola misurata");
    assert.ok(m.sempre <= SOGLIE.sempre[profilo], `sempre caricate: ${m.sempre} caratteri, soglia ${SOGLIE.sempre[profilo]}`);
    assert.ok(m.conPaths <= SOGLIE.conPaths, `con paths: ${m.conPaths} caratteri, soglia ${SOGLIE.conPaths}`);
  });
}
