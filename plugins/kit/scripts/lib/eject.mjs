// Eject del kit da un progetto (/kit:eject): toglie i moduli di regole copiati dal template e la voce del progetto
// da ~/.claude/kit-progetti.json. Perimetro: solo i file di regole del kit, in .claude/rules, .claude/rules-optional e
// .claude/rules-optional/dettaglio, e solo se identici a una versione del template (completa o breve). I file modificati dal
// progetto, le regole proprie, CLAUDE.md, la CI e ogni altro file restano. Senza `applica` è sola lettura (elenco).

import { existsSync, readFileSync, readdirSync, rmdirSync, unlinkSync } from "node:fs";
import path from "node:path";
import { DETAIL, EXTRA, MANIFEST, RULES } from "./layout.mjs";
import { readJson, writeJsonAtomic } from "./io.mjs";
import { projectKey } from "./rules.mjs";
import { configFile, readConfig } from "./sito.mjs";
import { templateDir } from "./template.mjs";
import { kitRoot } from "./text.mjs";

const normalizza = (testo) => testo.replace(/\r\n/g, "\n").trim();
const leggi = (file) => (existsSync(file) ? normalizza(readFileSync(file, "utf8")) : null);

/** Versioni del modulo nel template che il progetto può aver copiato: completa (rules o rules-optional) e breve. */
function versioniDelTemplate(template, modulo) {
  const file = [`${RULES}/${modulo.nome}.md`, `${EXTRA}/${modulo.nome}.md`];
  if (modulo.versioneBreve) file.push(modulo.versioneBreve);
  return file.map((f) => leggi(path.join(template, f))).filter((t) => t !== null);
}

/**
 * Piano dell'eject: { root, rimuovere: [{ rel, motivo }], tenere: [{ rel, motivo }], voceConfig }.
 * Lancia un Error con un messaggio per l'utente se manca il template o il progetto non usa il kit.
 */
export function pianoEject({ cwd = process.cwd(), template = templateDir(), config = readConfig() } = {}) {
  const root = kitRoot(cwd);
  if (!root) throw new Error(`${path.resolve(cwd)} non usa le regole del kit (manca .claude/rules/core.md): niente da togliere`);
  if (!template || !existsSync(path.join(template, MANIFEST))) {
    throw new Error("serve il template per riconoscere i moduli del kit: imposta KIT_CONFIG_TEMPLATE_DIR (vedi /kit:diagnosi)");
  }
  const moduli = readJson(path.join(template, MANIFEST)).moduli ?? [];
  const noti = new Map(moduli.map((m) => [m.nome, m]));
  const rimuovere = [];
  const tenere = [];
  for (const cartella of [RULES, EXTRA, DETAIL]) {
    const dir = path.join(root, cartella);
    if (!existsSync(dir)) continue;
    for (const nome of readdirSync(dir).filter((n) => n.endsWith(".md")).sort()) {
      const rel = `${cartella}/${nome}`;
      const modulo = noti.get(nome.replace(/\.md$/, ""));
      if (!modulo) {
        tenere.push({ rel, motivo: "non è un modulo del kit" });
        continue;
      }
      const testo = leggi(path.join(root, rel));
      if (versioniDelTemplate(template, modulo).includes(testo)) rimuovere.push({ rel, motivo: "identico al template" });
      else tenere.push({ rel, motivo: "modificato dal progetto o di un'altra versione del template" });
    }
  }
  const voceConfig = Boolean(config && Object.prototype.hasOwnProperty.call(config, projectKey(root)));
  return { root, rimuovere, tenere, voceConfig };
}

/** Esegue il piano: cancella i file elencati (per nome), le cartelle rimaste vuote e la voce del progetto. */
export function applicaEject(piano, { config = readConfig(), scrivi = writeJsonAtomic } = {}) {
  const fatti = [];
  const radiceRegole = path.resolve(piano.root, ".claude");
  for (const { rel } of piano.rimuovere) {
    const file = path.resolve(piano.root, rel);
    // Difesa: si cancella solo dentro .claude della radice del progetto.
    if (!file.startsWith(radiceRegole + path.sep)) throw new Error(`percorso fuori da .claude: ${rel}`);
    if (existsSync(file)) {
      unlinkSync(file);
      fatti.push(rel);
    }
  }
  for (const cartella of [DETAIL, EXTRA, RULES]) {
    const dir = path.join(piano.root, cartella);
    try {
      if (existsSync(dir) && readdirSync(dir).length === 0) rmdirSync(dir);
    } catch {
      // cartella non vuota o non cancellabile: resta
    }
  }
  let voce = false;
  const chiave = projectKey(piano.root);
  if (piano.voceConfig && config && Object.prototype.hasOwnProperty.call(config, chiave)) {
    const resto = { ...config };
    delete resto[chiave];
    scrivi(configFile(), resto);
    voce = true;
  }
  return { fatti, voce };
}

/** Testo dell'elenco (modalità sola lettura) o del risultato (`eseguito`). */
export function formattaEject(piano, risultato = null) {
  const righe = [risultato ? "Eject del kit eseguito" : "Eject del kit: cosa verrebbe tolto (nulla è stato cancellato)", `Progetto: ${piano.root}`];
  righe.push(`${risultato ? "Rimossi" : "Da rimuovere"} (${risultato ? risultato.fatti.length : piano.rimuovere.length}):`);
  for (const r of risultato ? risultato.fatti.map((rel) => ({ rel, motivo: "" })) : piano.rimuovere) righe.push(`  - ${r.rel}${r.motivo ? ` (${r.motivo})` : ""}`);
  righe.push(`Da lasciare (${piano.tenere.length}):`);
  for (const r of piano.tenere) righe.push(`  - ${r.rel} (${r.motivo})`);
  righe.push(`Voce del progetto in ${configFile()}: ${risultato ? (risultato.voce ? "rimossa" : "non c'era") : piano.voceConfig ? "da rimuovere" : "assente"}`);
  righe.push("Restano sempre CLAUDE.md, la CI, i file di riferimento e ogni file non elencato sopra. Le modifiche non sono committate: si annullano con git.");
  return righe.join("\n");
}
