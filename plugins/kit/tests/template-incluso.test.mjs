// Test della copia del template dentro il plugin (lib/template-incluso.mjs) e della sua risoluzione (lib/template.mjs).
// Esecuzione, dalla root del repository:  node --test "plugins/kit/tests/template-incluso.test.mjs"
// Il primo test confronta la copia vera con l'originale: se fallisce, rigenerala con
//   node plugins/kit/scripts/template-incluso.mjs

import assert from "node:assert/strict";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { after, describe, test } from "node:test";
import { confrontaTemplateIncluso, elencoSorgenti, generaTemplateIncluso } from "../scripts/lib/template-incluso.mjs";
import { templateDir, templateIncluso, templateOrigine } from "../scripts/lib/template.mjs";

const sandboxes = [];
const scrivi = (file, testo) => {
  mkdirSync(path.dirname(file), { recursive: true });
  writeFileSync(file, testo);
};

/** Repository finto con due moduli (uno `soloTemplate`), un file opzionale, _template, CLAUDE.md e un file di root. */
function repoFinto() {
  const repo = mkdtempSync(path.join(os.tmpdir(), "kit-incluso-"));
  sandboxes.push(repo);
  scrivi(path.join(repo, "_template", "moduli.json"), JSON.stringify({ soloTemplate: ["interno"], moduli: [{ nome: "core" }] }));
  scrivi(path.join(repo, "_template", "ci", "ci.yml"), "name: ci\n");
  scrivi(path.join(repo, ".claude", "rules", "core.md"), "# core\n");
  scrivi(path.join(repo, ".claude", "rules", "interno.md"), "# solo template\n");
  scrivi(path.join(repo, ".claude", "rules-optional", "docker.md"), "# docker\n");
  scrivi(path.join(repo, "CLAUDE.md"), "# modello\n");
  scrivi(path.join(repo, ".gitignore"), "bin/\n");
  return repo;
}

after(() => {
  for (const dir of sandboxes) rmSync(dir, { recursive: true, force: true });
});

test("la copia del template nel plugin coincide con l'originale del repository", () => {
  assert.deepEqual(confrontaTemplateIncluso(), [], "rigenera la copia: node plugins/kit/scripts/template-incluso.mjs");
});

describe("generazione e confronto", () => {
  test("copia moduli, opzionali, _template, CLAUDE.md e file di root; esclude i moduli soloTemplate", () => {
    const repo = repoFinto();
    const file = generaTemplateIncluso(repo);
    assert.ok(!file.includes(".claude/rules/interno.md"));
    for (const rel of [".claude/rules/core.md", ".claude/rules-optional/docker.md", "_template/moduli.json", "_template/ci/ci.yml", "CLAUDE.md", ".gitignore"]) {
      assert.ok(file.includes(rel), rel);
      assert.ok(existsSync(path.join(repo, "plugins", "kit", "template", rel)), rel);
    }
    assert.deepEqual(confrontaTemplateIncluso(repo), []);
  });

  test("segnala file diversi, mancanti e in più; ignora i fine riga", () => {
    const repo = repoFinto();
    generaTemplateIncluso(repo);
    const copia = path.join(repo, "plugins", "kit", "template");
    writeFileSync(path.join(repo, "CLAUDE.md"), "# modello\r\n");
    assert.deepEqual(confrontaTemplateIncluso(repo), [], "i fine riga non contano");
    writeFileSync(path.join(repo, ".claude", "rules", "core.md"), "# core cambiato\n");
    rmSync(path.join(copia, "_template", "ci", "ci.yml"));
    scrivi(path.join(copia, "avanzo.md"), "x\n");
    const diff = confrontaTemplateIncluso(repo).sort();
    assert.deepEqual(diff, ["diverso: .claude/rules/core.md", "in più nella copia: avanzo.md", "manca nella copia: _template/ci/ci.yml"]);
  });

  test("rigenerando, un file tolto dall'originale sparisce dalla copia", () => {
    const repo = repoFinto();
    generaTemplateIncluso(repo);
    rmSync(path.join(repo, ".claude", "rules-optional", "docker.md"));
    generaTemplateIncluso(repo);
    assert.ok(!existsSync(path.join(repo, "plugins", "kit", "template", ".claude", "rules-optional", "docker.md")));
    assert.ok(!elencoSorgenti(repo).includes(".claude/rules-optional/docker.md"));
  });

  test("la copia vera non contiene i moduli soloTemplate (manutenzione-kit)", () => {
    const radice = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1")), "..", "template");
    assert.ok(existsSync(path.join(radice, ".claude", "rules", "core.md")));
    assert.ok(!existsSync(path.join(radice, ".claude", "rules", "manutenzione-kit.md")));
  });
});

describe("risoluzione del template", () => {
  const con = (env, fn) => {
    const salvate = { K: process.env.KIT_CONFIG_TEMPLATE_DIR, P: process.env.CLAUDE_PLUGIN_ROOT };
    for (const [k, v] of Object.entries({ KIT_CONFIG_TEMPLATE_DIR: env.dir, CLAUDE_PLUGIN_ROOT: env.plugin })) {
      if (v === undefined) delete process.env[k];
      else process.env[k] = v;
    }
    try {
      fn();
    } finally {
      for (const [k, v] of [["KIT_CONFIG_TEMPLATE_DIR", salvate.K], ["CLAUDE_PLUGIN_ROOT", salvate.P]]) {
        if (v === undefined) delete process.env[k];
        else process.env[k] = v;
      }
    }
  };
  const pluginConTemplate = () => {
    const plugin = mkdtempSync(path.join(os.tmpdir(), "kit-plugin-"));
    sandboxes.push(plugin);
    scrivi(path.join(plugin, "template", ".claude", "rules", "core.md"), "# core\n");
    return plugin;
  };

  test("la variabile ha la precedenza sulla copia inclusa", () => {
    const plugin = pluginConTemplate();
    con({ dir: "/altro/template", plugin }, () => {
      assert.equal(templateDir(), "/altro/template");
      assert.equal(templateOrigine(), "variabile");
    });
  });

  test("senza variabile vale la copia inclusa nel plugin", () => {
    const plugin = pluginConTemplate();
    con({ dir: undefined, plugin }, () => {
      assert.equal(templateDir(), path.join(plugin, "template"));
      assert.equal(templateOrigine(), "incluso");
      assert.equal(templateIncluso(), path.join(plugin, "template"));
    });
  });

  test("senza variabile e senza copia inclusa: nessun template", () => {
    const vuoto = mkdtempSync(path.join(os.tmpdir(), "kit-plugin-"));
    sandboxes.push(vuoto);
    con({ dir: undefined, plugin: vuoto }, () => {
      assert.equal(templateDir(), "");
      assert.equal(templateOrigine(), "");
    });
  });

  test("una copia inclusa senza core.md non conta", () => {
    const plugin = mkdtempSync(path.join(os.tmpdir(), "kit-plugin-"));
    sandboxes.push(plugin);
    scrivi(path.join(plugin, "template", "vuoto.txt"), "x");
    con({ dir: undefined, plugin }, () => assert.equal(templateDir(), ""));
  });
});

test("il manifest della copia vera è leggibile e coerente con l'originale", () => {
  const radice = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1")), "..", "template");
  const copia = JSON.parse(readFileSync(path.join(radice, "_template", "moduli.json"), "utf8"));
  assert.ok(Array.isArray(copia.moduli) && copia.moduli.length > 0);
});

test("regole.mjs copia senza --template né variabile: usa la copia inclusa nel plugin", async () => {
  const { spawnSync } = await import("node:child_process");
  const { fileURLToPath } = await import("node:url");
  const script = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "scripts", "regole.mjs");
  const destinazione = mkdtempSync(path.join(os.tmpdir(), "kit-dest-"));
  sandboxes.push(destinazione);
  mkdirSync(path.join(destinazione, ".git"));
  const env = { ...process.env };
  delete env.KIT_CONFIG_TEMPLATE_DIR;
  delete env.CLAUDE_PLUGIN_ROOT;
  const r = spawnSync(process.execPath, [script, "copia", "--target", destinazione, "--solo-git"], { encoding: "utf8", env });
  assert.equal(r.status, 0, r.stdout + r.stderr);
  assert.ok(existsSync(path.join(destinazione, ".claude", "rules", "core.md")));
  assert.ok(existsSync(path.join(destinazione, "CLAUDE.md")));
});
