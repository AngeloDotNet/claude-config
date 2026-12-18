// Test del comando /kit:segnala (scripts/segnala.mjs e lib/segnala.mjs): il testo non deve contenere dati personali.
// Esecuzione, dalla root del repository:  node --test "plugins/kit/tests/segnala.test.mjs"

import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { after, describe, test } from "node:test";
import { fileURLToPath } from "node:url";
import { AVVISO, ERRORE, INFO, OK } from "../scripts/lib/diagnosi.mjs";
import { redigi, segnala } from "../scripts/lib/segnala.mjs";

const scripts = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "scripts");
const sandboxes = [];

function progetto() {
  const base = mkdtempSync(path.join(os.tmpdir(), "kit-segnala-"));
  sandboxes.push(base);
  const dir = path.join(base, "MarioRossi", "ClienteSegreto");
  mkdirSync(path.join(dir, ".git"), { recursive: true });
  mkdirSync(path.join(dir, ".claude", "rules"), { recursive: true });
  writeFileSync(path.join(dir, ".claude", "rules", "core.md"), "# core\n");
  writeFileSync(path.join(dir, "CLAUDE.md"), "# P\n\n- **Profilo:** standard\n");
  return { base, dir };
}

after(() => {
  for (const dir of sandboxes) rmSync(dir, { recursive: true, force: true });
});

describe("redigi", () => {
  test("sostituisce i percorsi in entrambe le forme di barra, dal più lungo", () => {
    const testo = redigi("a C:\\Users\\mario\\progetti\\app e C:/Users/mario/progetti/app/src, home C:\\Users\\mario", {
      sostituzioni: [["C:\\Users\\mario\\progetti\\app", "<progetto>"], ["C:\\Users\\mario", "<home>"]],
    });
    assert.equal(testo, "a <progetto> e <progetto>/src, home <home>");
  });

  test("sostituisce nome utente (parola intera) ed email", () => {
    const testo = redigi("utente mario, mario.rossi@example.com, marione", { utente: "mario" });
    assert.equal(testo, "utente <utente>, <email>, marione");
  });

  test("un nome utente di meno di tre lettere non si sostituisce (troppi falsi positivi)", () => {
    assert.equal(redigi("al bar", { utente: "al" }), "al bar");
  });

  test("percorsi assoluti residui diventano <percorso>", () => {
    assert.equal(redigi("letto D:\\altro\\file.txt ok"), "letto <percorso> ok");
  });
});

describe("segnala", () => {
  test("il testo non contiene percorso del progetto, nome utente né email, e riporta solo errori e avvisi", () => {
    const { dir } = progetto();
    const righe = [
      { stato: OK, voce: "Progetto", testo: `${dir} usa le regole del kit` },
      { stato: INFO, voce: "Moduli", testo: "elenco" },
      { stato: AVVISO, voce: "Template", testo: `non trovato in ${dir}\\template, scrivere a mario.rossi@example.com` },
      { stato: ERRORE, voce: "gh", testo: "non utilizzabile" },
    ];
    const testo = segnala({ cwd: dir, righe, utente: "MarioRossi", home: path.dirname(path.dirname(dir)) });
    assert.ok(!testo.includes(dir), testo);
    assert.ok(!/MarioRossi|ClienteSegreto|example\.com/i.test(testo), testo);
    assert.match(testo, /\[AVVISO\] Template: non trovato in <progetto>/);
    assert.match(testo, /\[ERRORE\] gh: non utilizzabile/);
    assert.ok(!testo.includes("[OK]") && !testo.includes("[INFO]"), "solo errori e avvisi");
    assert.match(testo, /Profilo del progetto: standard/);
    assert.match(testo, /Nulla è stato inviato/);
  });

  test("senza problemi lo dice", () => {
    const { dir } = progetto();
    const testo = segnala({ cwd: dir, righe: [{ stato: OK, voce: "Node", testo: "ok" }], utente: "" });
    assert.match(testo, /nessun errore né avviso/);
  });

  test("cartella senza regole del kit: lo dice", () => {
    const base = mkdtempSync(path.join(os.tmpdir(), "kit-segnala-"));
    sandboxes.push(base);
    mkdirSync(path.join(base, ".git"));
    assert.match(segnala({ cwd: base, righe: [], utente: "" }), /il progetto non usa le regole del kit/);
  });
});

test("fumo: lo script gira con exit 0 e stampa l'intestazione", () => {
  const { dir } = progetto();
  const r = spawnSync(process.execPath, [path.join(scripts, "segnala.mjs"), dir], { encoding: "utf8" });
  assert.equal(r.status, 0, r.stderr);
  assert.match(r.stdout, /^## Segnalazione del kit/);
  assert.ok(!r.stdout.includes(dir), "il percorso del progetto non deve comparire");
});
