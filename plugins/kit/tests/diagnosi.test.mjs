// Test del comando /kit:diagnosi (scripts/diagnosi.mjs e lib/diagnosi.mjs).
// Esecuzione, dalla root del repository:  node --test "plugins/kit/tests/diagnosi.test.mjs"
// Cartelle temporanee e home finta: non toccano ~/.claude. gh è sostituito da una funzione finta, salvo nel
// test di fumo, dove il PATH contiene solo la cartella di Node.

import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { after, describe, test } from "node:test";
import { fileURLToPath } from "node:url";
import { AVVISO, ERRORE, GH_LINE, INFO, OK, controlloPeso, diagnosi, formatta } from "../scripts/lib/diagnosi.mjs";
import { projectKey } from "../scripts/lib/rules.mjs";

const scripts = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "scripts");
const sandboxes = [];

function write(file, text) {
  mkdirSync(path.dirname(file), { recursive: true });
  writeFileSync(file, text);
}

const CLAUDE = (extra = "") => `# Progetto\n\n- **Profilo:** standard\n${extra}`;
const GH_SI = "- **GitHub CLI (gh) installata:** sì (2026-12-01)\n";

/** Home finta, plugin «installato», template opzionale e progetto (con o senza regole). */
function setup({ installed = "3.7.0", latest = "3.7.0", rules = true, claude = CLAUDE(GH_SI), config = null, templateCore = "4.7", projectCore = "4.7" } = {}) {
  const base = mkdtempSync(path.join(os.tmpdir(), "kit-diag-"));
  sandboxes.push(base);
  const home = path.join(base, "home");
  const project = path.join(base, "project");
  const installedRoot = path.join(base, "installed");
  const template = path.join(base, "template");
  mkdirSync(path.join(home, ".claude"), { recursive: true });
  mkdirSync(project, { recursive: true });
  mkdirSync(path.join(project, ".git"));
  if (installed) write(path.join(installedRoot, ".claude-plugin", "plugin.json"), JSON.stringify({ name: "kit", version: installed }));
  if (latest) write(path.join(template, "plugins", "kit", ".claude-plugin", "plugin.json"), JSON.stringify({ name: "kit", version: latest }));
  write(path.join(template, "_template", "moduli.json"), "{}");
  write(path.join(template, ".claude", "rules", "core.md"), `# core\n\n> Versione ${templateCore} — ultima revisione: 2026-12-09.\n`);
  if (rules) {
    write(path.join(project, ".claude", "rules", "core.md"), `# core\n\n> Versione ${projectCore} — ultima revisione: 2026-12-09.\n`);
    write(path.join(project, ".claude", "rules", "backend.md"), '---\npaths:\n  - "**/*.cs"\n---\n# backend\n');
    write(path.join(project, ".claude", "rules-optional", "docker.md"), "# docker\n");
  }
  if (claude !== null) write(path.join(project, "CLAUDE.md"), claude);
  if (config) write(path.join(home, ".claude", "kit-progetti.json"), JSON.stringify(config(project)));
  return { base, home, project, installedRoot, template };
}

/** Esegue diagnosi() nel processo, con ambiente e gh finti. */
function eseguiInProcesso(ctx, { gh = { presente: true, autenticata: true }, withTemplate = true, kitHooks } = {}) {
  const salvate = { USERPROFILE: process.env.USERPROFILE, HOME: process.env.HOME, CLAUDE_PLUGIN_ROOT: process.env.CLAUDE_PLUGIN_ROOT, KIT_CONFIG_TEMPLATE_DIR: process.env.KIT_CONFIG_TEMPLATE_DIR, KIT_HOOKS: process.env.KIT_HOOKS };
  process.env.USERPROFILE = ctx.home;
  process.env.HOME = ctx.home;
  process.env.CLAUDE_PLUGIN_ROOT = ctx.installedRoot;
  if (kitHooks === undefined) delete process.env.KIT_HOOKS;
  else process.env.KIT_HOOKS = kitHooks;
  if (withTemplate) process.env.KIT_CONFIG_TEMPLATE_DIR = ctx.template;
  else delete process.env.KIT_CONFIG_TEMPLATE_DIR;
  try {
    return diagnosi({ cwd: ctx.project, gh: () => gh });
  } finally {
    for (const [k, v] of Object.entries(salvate)) {
      if (v === undefined) delete process.env[k];
      else process.env[k] = v;
    }
  }
}

const trova = (righe, voce) => righe.find((r) => r.voce === voce);

after(() => {
  for (const dir of sandboxes) rmSync(dir, { recursive: true, force: true });
});

describe("diagnosi: registro dei blocchi", () => {
  test("senza registro: nessun blocco", () => {
    const r = trova(eseguiInProcesso(setup()), "Blocchi degli hook");
    assert.equal(r.stato, INFO);
    assert.match(r.testo, /nessuno negli ultimi 7 giorni/);
  });

  test("con blocchi recenti: totale e regole più frequenti, ignorando quelli vecchi", () => {
    const ctx = setup();
    const voce = (giorniPrima, hook, regola) => JSON.stringify({ ts: new Date(Date.now() - giorniPrima * 86400000).toISOString(), hook, regola, esito: "bloccato", progetto: "p" });
    write(path.join(ctx.home, ".claude", "kit-log.jsonl"), [voce(0, "guard-write", "segreto"), voce(1, "guard-write", "segreto"), voce(2, "guard-commands", "push-force"), voce(30, "guard-write", "skip")].join("\n") + "\n");
    const r = trova(eseguiInProcesso(ctx), "Blocchi degli hook");
    assert.match(r.testo, /3 negli ultimi 7 giorni; più frequenti: guard-write\/segreto ×2, guard-commands\/push-force ×1/);
    assert.doesNotMatch(r.testo, /skip/);
  });
});

describe("diagnosi: interruttore degli hook", () => {
  test("senza interruttore: hook attivi", () => {
    assert.equal(trova(eseguiInProcesso(setup()), "Hook del kit").stato, OK);
  });

  test("KIT_HOOKS=off: avviso che dice come riattivarli", () => {
    const r = trova(eseguiInProcesso(setup(), { kitHooks: "off" }), "Hook del kit");
    assert.equal(r.stato, AVVISO);
    assert.match(r.testo, /SOSPESI.*KIT_HOOKS=off/);
  });

  test('"hooks": "off" nella voce del progetto: avviso', () => {
    const ctx = setup({ config: (p) => ({ [projectKey(p)]: { hooks: "off" } }) });
    const r = trova(eseguiInProcesso(ctx), "Hook del kit");
    assert.equal(r.stato, AVVISO);
    assert.match(r.testo, /voce del progetto/);
  });

  test("KIT_HOOKS=avvisi: avviso che i blocchi diventano avvisi", () => {
    const r = trova(eseguiInProcesso(setup(), { kitHooks: "avvisi" }), "Hook del kit");
    assert.equal(r.stato, AVVISO);
    assert.match(r.testo, /SOLO AVVISI/);
  });
});

describe("diagnosi: peso delle regole", () => {
  test("sotto le soglie: OK con caratteri e token stimati", () => {
    const r = controlloPeso({ sempre: 4000, conPaths: 8000 }, "mini");
    assert.equal(r.stato, OK);
    assert.match(r.testo, /sempre in contesto 4000 caratteri \(~1000 token, soglia del profilo mini: 19000\)/);
    assert.match(r.testo, /sui file corrispondenti 8000 \(~2000 token/);
  });

  test("la soglia dipende dal profilo: gli stessi caratteri passano in strutturato e non in mini", () => {
    assert.equal(controlloPeso({ sempre: 30000, conPaths: 0 }, "strutturato").stato, OK);
    const r = controlloPeso({ sempre: 30000, conPaths: 0 }, "mini");
    assert.equal(r.stato, AVVISO);
    assert.match(r.testo, /superata la soglia per le regole sempre caricate/);
    assert.match(r.testo, /rules-optional/);
  });

  test("regole con paths oltre la soglia: avviso che le nomina", () => {
    const r = controlloPeso({ sempre: 1000, conPaths: 200000 }, "standard");
    assert.equal(r.stato, AVVISO);
    assert.match(r.testo, /superata la soglia per quelle con paths/);
  });

  test("un profilo sconosciuto usa la soglia più alta", () => {
    assert.equal(controlloPeso({ sempre: 88000, conPaths: 0 }, "boh").stato, OK);
  });

  test("nel rapporto compare la riga con il peso dei moduli del progetto", () => {
    const r = trova(eseguiInProcesso(setup()), "Peso delle regole");
    assert.equal(r.stato, OK);
    assert.match(r.testo, /sempre in contesto \d+ caratteri/);
  });
});

describe("diagnosi: template incluso nel plugin", () => {
  test("senza variabile ma con il template nel plugin: OK, niente avviso su KIT_CONFIG_TEMPLATE_DIR", () => {
    const ctx = setup();
    write(path.join(ctx.installedRoot, "template", ".claude", "rules", "core.md"), "# core\n\n> Versione 4.7 — ultima revisione: 2026-12-09.\n");
    write(path.join(ctx.installedRoot, "template", "_template", "moduli.json"), "{}");
    const righe = eseguiInProcesso(ctx, { withTemplate: false });
    const r = trova(righe, "Template");
    assert.equal(r.stato, OK);
    assert.match(r.testo, /incluso nel plugin/);
    assert.ok(!righe.some((x) => x.voce === "KIT_CONFIG_TEMPLATE_DIR"), "nessuna riga sulla variabile");
  });

  test("template incluso senza manifest: errore che dice di reinstallare", () => {
    const ctx = setup();
    write(path.join(ctx.installedRoot, "template", ".claude", "rules", "core.md"), "# core\n");
    const r = trova(eseguiInProcesso(ctx, { withTemplate: false }), "Template");
    assert.equal(r.stato, ERRORE);
    assert.match(r.testo, /reinstalla il plugin/);
  });
});

describe("diagnosi: template e plugin", () => {
  test("tutto in ordine: nessun errore né avviso", () => {
    const righe = eseguiInProcesso(setup());
    assert.equal(righe.filter((r) => r.stato === ERRORE || r.stato === AVVISO).length, 0, formatta(righe));
    assert.equal(trova(righe, "Versione del plugin").stato, OK);
    assert.equal(trova(righe, "Regole del progetto").stato, OK);
  });

  test("KIT_CONFIG_TEMPLATE_DIR non impostata: avviso con il rimando alla guida di installazione", () => {
    const r = trova(eseguiInProcesso(setup(), { withTemplate: false }), "KIT_CONFIG_TEMPLATE_DIR");
    assert.equal(r.stato, AVVISO);
    assert.match(r.testo, /non impostata/);
    assert.match(r.testo, /docs\/installazione\.md/);
  });

  test("KIT_CONFIG_TEMPLATE_DIR su una cartella che non esiste: errore", () => {
    const ctx = setup();
    ctx.template = path.join(ctx.base, "assente");
    assert.equal(trova(eseguiInProcesso(ctx), "KIT_CONFIG_TEMPLATE_DIR").stato, ERRORE);
  });

  test("cartella senza il manifest dei moduli: errore", () => {
    const ctx = setup();
    rmSync(path.join(ctx.template, "_template"), { recursive: true, force: true });
    const r = trova(eseguiInProcesso(ctx), "KIT_CONFIG_TEMPLATE_DIR");
    assert.equal(r.stato, ERRORE);
    assert.match(r.testo, /moduli\.json/);
  });

  test("plugin installato più vecchio del template: avviso con i comandi di aggiornamento", () => {
    const r = trova(eseguiInProcesso(setup({ installed: "3.6.0", latest: "3.7.0" })), "Versione del plugin");
    assert.equal(r.stato, AVVISO);
    assert.match(r.testo, /plugin update kit@claude-config/);
  });

  test("versione 3.10 contro 3.9: il confronto è numerico", () => {
    assert.equal(trova(eseguiInProcesso(setup({ installed: "3.9.0", latest: "3.10.0" })), "Versione del plugin").stato, AVVISO);
  });

  test("manifest del plugin illeggibile: avviso, nessuna eccezione", () => {
    assert.equal(trova(eseguiInProcesso(setup({ installed: null })), "Plugin kit").stato, AVVISO);
  });
});

describe("diagnosi: progetto", () => {
  test("senza core.md il progetto non usa il kit: informazione, niente controlli di profilo", () => {
    const righe = eseguiInProcesso(setup({ rules: false }));
    assert.equal(trova(righe, "Progetto").stato, INFO);
    assert.equal(trova(righe, "Profilo"), undefined);
  });

  test("moduli: distingue i sempre caricati da quelli con paths e conta gli opzionali", () => {
    const r = trova(eseguiInProcesso(setup()), "Moduli caricati");
    assert.match(r.testo, /2 in \.claude\/rules/);
    assert.match(r.testo, /sempre in contesto: core;/);
    assert.match(r.testo, /\(paths\): backend;/);
    assert.match(r.testo, /1 in \.claude\/rules-optional/);
  });

  test("CLAUDE.md senza riga Profilo: avviso", () => {
    assert.equal(trova(eseguiInProcesso(setup({ claude: `# Progetto\n${GH_SI}` })), "Profilo").stato, AVVISO);
  });

  test("regole del progetto indietro rispetto al template: avviso con /kit:regole", () => {
    const r = trova(eseguiInProcesso(setup({ templateCore: "4.7", projectCore: "4.5" })), "Regole del progetto");
    assert.equal(r.stato, AVVISO);
    assert.match(r.testo, /\/kit:regole/);
  });
});

describe("diagnosi: GitHub CLI", () => {
  test("riga «sì» e gh autenticata: ok", () => {
    assert.equal(trova(eseguiInProcesso(setup()), "Riga gh nel CLAUDE.md").stato, OK);
  });

  test("riga «sì» ma gh non utilizzabile: errore", () => {
    const righe = eseguiInProcesso(setup(), { gh: { presente: false, autenticata: false } });
    assert.equal(trova(righe, "Riga gh nel CLAUDE.md").stato, ERRORE);
    assert.equal(trova(righe, "GitHub CLI sul PC").stato, INFO);
  });

  test("gh installata ma non autenticata: avviso", () => {
    assert.equal(trova(eseguiInProcesso(setup(), { gh: { presente: true, autenticata: false } }), "GitHub CLI sul PC").stato, AVVISO);
  });

  test("riga «no»: informazione, il piano va nel file locale", () => {
    const ctx = setup({ claude: CLAUDE("- **GitHub CLI (gh) installata:** no (2026-12-01)\n") });
    const r = trova(eseguiInProcesso(ctx), "Riga gh nel CLAUDE.md");
    assert.equal(r.stato, INFO);
    assert.match(r.testo, /piano-locale/);
  });

  test("riga assente: avviso (fail closed)", () => {
    const r = trova(eseguiInProcesso(setup({ claude: CLAUDE() })), "Riga gh nel CLAUDE.md");
    assert.equal(r.stato, AVVISO);
    assert.match(r.testo, /assente/);
  });

  test("riga con formato non valido: avviso, vale come «no»", () => {
    const ctx = setup({ claude: CLAUDE("- **GitHub CLI (gh) installata:** forse\n") });
    const r = trova(eseguiInProcesso(ctx), "Riga gh nel CLAUDE.md");
    assert.equal(r.stato, AVVISO);
    assert.match(r.testo, /formato non valido/);
  });

  test("riga del Project: «sì» con lettera accentata riconosciuta", () => {
    const ctx = setup({ claude: CLAUDE(`${GH_SI}- **GitHub Project del repository:** sì (2026-12-03)\n`) });
    assert.equal(trova(eseguiInProcesso(ctx), "Riga GitHub Project nel CLAUDE.md").testo, "«sì»");
  });

  test("la regex della riga gh coincide con quella di guard-commands.mjs", () => {
    assert.ok(readFileSync(path.join(scripts, "guard-commands.mjs"), "utf8").includes(GH_LINE.source), "le due espressioni non coincidono più");
  });
});

describe("diagnosi: kit-progetti.json", () => {
  test("nessuna voce per il progetto: informazione sui default", () => {
    const r = trova(eseguiInProcesso(setup()), "Voce del progetto");
    assert.equal(r.stato, INFO);
    assert.match(r.testo, /sincronizzazione spenta/);
  });

  test("sincronizzazione attiva senza template: errore", () => {
    const ctx = setup({ config: (p) => ({ [projectKey(p)]: { sincronizzazione: true } }) });
    assert.equal(trova(eseguiInProcesso(ctx, { withTemplate: false }), "Sincronizzazione").stato, ERRORE);
  });

  test("sincronizzazione attiva con template, priorità e sito inesistente", () => {
    const ctx = setup({ config: (p) => ({ [projectKey(p)]: { sincronizzazione: true, priorita: true, sito: { esiste: true, percorso: path.join(os.tmpdir(), "kit-diag-assente-xyz") } } }) });
    const righe = eseguiInProcesso(ctx);
    assert.equal(trova(righe, "Sincronizzazione").stato, INFO);
    assert.match(trova(righe, "Sincronizzazione").testo, /attiva/);
    assert.match(trova(righe, "Priorità").testo, /attiva/);
    assert.equal(trova(righe, "Sito di documentazione").stato, AVVISO);
  });
});

describe("diagnosi: sola lettura e script", () => {
  test("formatta: una riga per controllo e il riepilogo con errori e avvisi", () => {
    const testo = formatta([{ stato: OK, voce: "A", testo: "x" }, { stato: ERRORE, voce: "B", testo: "y" }, { stato: AVVISO, voce: "C", testo: "z" }]);
    assert.match(testo, /^Diagnosi del kit \(sola lettura\)\n\[OK\] A: x\n\[ERRORE\] B: y\n\[AVVISO\] C: z\nEsito: 1 errore, 1 avviso\.$/);
  });

  test("lo script gira con exit 0 e non scrive nulla nel progetto né nella home", () => {
    const ctx = setup();
    const prima = readFileSync(path.join(ctx.project, "CLAUDE.md"), "utf8");
    const env = { ...process.env, USERPROFILE: ctx.home, HOME: ctx.home, CLAUDE_PLUGIN_ROOT: ctx.installedRoot, KIT_CONFIG_TEMPLATE_DIR: ctx.template, PATH: path.dirname(process.execPath) };
    const r = spawnSync(process.execPath, [path.join(scripts, "diagnosi.mjs"), ctx.project], { encoding: "utf8", env });
    assert.equal(r.status, 0, r.stderr);
    assert.match(r.stdout, /^Diagnosi del kit \(sola lettura\)/);
    assert.match(r.stdout, /\[INFO\] GitHub CLI sul PC: non trovata nel PATH/);
    assert.match(r.stdout, /Esito: \d+ error/);
    assert.equal(readFileSync(path.join(ctx.project, "CLAUDE.md"), "utf8"), prima);
    assert.deepEqual(readdirSync(path.join(ctx.home, ".claude")), []);
  });
});
