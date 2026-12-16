// Test del promemoria sulle fonti scadute (lib/fonti.mjs, scripts/fonti.mjs, session-start.mjs).
// Esecuzione, dalla root del repository:  node --test "plugins/kit/tests/fonti.test.mjs"
// Date fisse: il risultato non dipende dal giorno in cui si lancia il test.

import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { after, describe, test } from "node:test";
import { fileURLToPath } from "node:url";
import { aggiungiMesi, avvisoFonti, fontiScadute, fontiScaduteIn } from "../scripts/lib/fonti.mjs";

const scripts = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "scripts");
const sandboxes = [];
const FONTI = [
  "# Note di verifica delle fonti",
  "",
  "- **Strumenti di osservabilità** (`osservabilita.md`): licenze verificate il 2026-10-25 sui repository ufficiali.",
  "- **Skill di superpowers** (versione 7.0.2, commit `22f0b46` del 2026-11-03): letta il 2026-12-11.",
  "| Fonte | Regola | Letta il |",
  "| OWASP Top 10 2025 | `security-avanzata.md` | 2026-11-04 |",
  "| Guida angular.dev su zoneless | `frontend.md` | non verificato |",
  "Testo libero con 2026-01-01 che non è un elenco.",
].join("\n");

function sandbox() {
  const dir = mkdtempSync(path.join(os.tmpdir(), "kit-fonti-"));
  sandboxes.push(dir);
  return dir;
}
after(() => sandboxes.forEach((d) => rmSync(d, { recursive: true, force: true })));

describe("promemoria sulle fonti scadute", () => {
  test("aggiungiMesi: fine anno e fine mese", () => {
    assert.equal(aggiungiMesi("2026-10-25", 6), "2027-04-25");
    assert.equal(aggiungiMesi("2026-08-31", 6), "2027-03-03"); // febbraio non ha il 31: la data scivola al mese dopo
  });

  test("scade solo dopo sei mesi dalla data più recente della riga", () => {
    assert.deepEqual(fontiScadute(FONTI, "2027-04-25"), []); // il giorno della scadenza non è ancora scaduta
    const s = fontiScadute(FONTI, "2027-04-26");
    assert.deepEqual(s.map((x) => x.titolo), ["Strumenti di osservabilità"]);
    assert.equal(s[0].letta, "2026-10-25");
  });

  test("la data di un commit nella stessa riga non anticipa la scadenza", () => {
    const s = fontiScadute(FONTI, "2027-06-12"); // 2026-12-11 + 6 mesi = 2027-06-11
    assert.ok(s.some((x) => x.titolo === "Skill di superpowers"));
  });

  test("righe senza data, «non verificato» e testo libero si ignorano", () => {
    const titoli = fontiScadute(FONTI, "2030-01-01").map((x) => x.titolo);
    assert.ok(!titoli.some((t) => /zoneless|Testo libero/.test(t)));
    assert.ok(titoli.includes("OWASP Top 10 2025"));
  });

  test("avvisoFonti: nessun avviso senza scadute, riga unica con le prime tre", () => {
    assert.equal(avvisoFonti([]), null);
    assert.equal(avvisoFonti(null), null);
    const a = avvisoFonti(fontiScadute(FONTI, "2030-01-01"));
    assert.match(a, /^\[Promemoria fonti\] 3 fonti/);
    assert.equal(a.split("\n").length, 1);
  });

  test("fontiScaduteIn: null senza docs/fonti.md", () => {
    assert.equal(fontiScaduteIn(sandbox(), "2030-01-01"), null);
  });

  test("scripts/fonti.mjs: elenco con --oggi e codice di uscita 0", () => {
    const dir = sandbox();
    mkdirSync(path.join(dir, "docs"));
    writeFileSync(path.join(dir, "docs", "fonti.md"), FONTI);
    const r = spawnSync(process.execPath, [path.join(scripts, "fonti.mjs"), "--oggi", "2027-04-26", dir], { encoding: "utf8" });
    assert.equal(r.status, 0);
    assert.match(r.stdout, /Strumenti di osservabilità — letta il 2026-10-25, scaduta il 2027-04-25/);
  });

  test("session-start: avviso solo nel repository del kit e solo con source startup", () => {
    const kit = sandbox();
    mkdirSync(path.join(kit, "docs"));
    mkdirSync(path.join(kit, "plugins", "kit", ".claude-plugin"), { recursive: true });
    writeFileSync(path.join(kit, "plugins", "kit", ".claude-plugin", "plugin.json"), "{}");
    writeFileSync(path.join(kit, "docs", "fonti.md"), "- **Vecchia** (`x.md`): letta il 2020-01-01.\n");
    const lancia = (cwd, source) =>
      spawnSync(process.execPath, [path.join(scripts, "session-start.mjs")], { input: JSON.stringify({ cwd, source }), encoding: "utf8", env: { ...process.env, KIT_HOOKS: "on", HOME: sandbox(), USERPROFILE: sandbox() } }).stdout;
    assert.match(lancia(kit, "startup"), /Promemoria fonti/);
    assert.equal(lancia(kit, "resume"), "");
    const altro = sandbox();
    mkdirSync(path.join(altro, "docs"));
    writeFileSync(path.join(altro, "docs", "fonti.md"), "- **Vecchia**: letta il 2020-01-01.\n");
    assert.equal(lancia(altro, "startup"), "");
  });
});
