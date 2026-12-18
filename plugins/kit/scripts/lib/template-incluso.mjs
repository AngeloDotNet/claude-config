// Copia del template dentro il plugin (`plugins/kit/template/`), perché chi installa il plugin dal marketplace non ha il
// repository: Claude Code copia nella cache solo la cartella del plugin, quindi i file fuori da lì non arrivano.
// La copia contiene ciò che gli script leggono dal template: moduli di regole, `_template/`, il CLAUDE.md modello e i
// file di root. Si rigenera con `node plugins/kit/scripts/template-incluso.mjs`; il test `template-incluso.test.mjs`
// fallisce se non coincide con l'originale. I moduli `soloTemplate` (regole del solo repository) non entrano.

import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { EXTRA, MANIFEST, ROOT_FILES, RULES } from "./layout.mjs";

/** Nome della cartella della copia dentro il plugin. */
export const CARTELLA_INCLUSA = "template";

/** Radice del repository del kit, due livelli sopra il plugin (solo per chi genera o verifica la copia). */
export function radiceRepository() {
  return path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..", "..", "..");
}

/** Cartella della copia, dentro il plugin. */
export function cartellaIncluso(repo = radiceRepository()) {
  return path.join(repo, "plugins", "kit", CARTELLA_INCLUSA);
}

const leggiJson = (file) => JSON.parse(readFileSync(file, "utf8").replace(/^﻿/, ""));

/** Percorsi (relativi, con /) che compongono la copia, a partire dal repository. */
export function elencoSorgenti(repo = radiceRepository()) {
  const solo = new Set(leggiJson(path.join(repo, MANIFEST)).soloTemplate ?? []);
  const file = [];
  for (const cartella of [RULES, EXTRA]) {
    const dir = path.join(repo, cartella);
    if (!existsSync(dir)) continue;
    for (const nome of readdirSync(dir).sort()) {
      const percorso = path.join(dir, nome);
      if (statSync(percorso).isFile() && nome.endsWith(".md") && !solo.has(nome.replace(/\.md$/, ""))) file.push(`${cartella}/${nome}`);
    }
  }
  const passa = (dir, prefisso) => {
    for (const nome of readdirSync(path.join(repo, dir)).sort()) {
      const rel = `${prefisso}/${nome}`;
      if (statSync(path.join(repo, rel)).isDirectory()) passa(rel, rel);
      else file.push(rel);
    }
  };
  passa("_template", "_template");
  for (const nome of ["CLAUDE.md", ...ROOT_FILES]) if (existsSync(path.join(repo, nome))) file.push(nome);
  return file;
}

/** Rigenera la copia: la cartella si svuota e si ricopia, così un file tolto dall'originale sparisce anche qui. */
export function generaTemplateIncluso(repo = radiceRepository()) {
  const dest = cartellaIncluso(repo);
  rmSync(dest, { recursive: true, force: true });
  const file = elencoSorgenti(repo);
  for (const rel of file) {
    const a = path.join(dest, rel);
    mkdirSync(path.dirname(a), { recursive: true });
    cpSync(path.join(repo, rel), a);
  }
  return file;
}

const normalizza = (buffer) => buffer.toString("utf8").replace(/\r\n/g, "\n");

/** Elenca le differenze tra l'originale e la copia (mancanti, in più, diversi); vuoto se coincidono. Ignora i fine riga. */
export function confrontaTemplateIncluso(repo = radiceRepository()) {
  const dest = cartellaIncluso(repo);
  const differenze = [];
  const attesi = new Set(elencoSorgenti(repo));
  for (const rel of attesi) {
    const copia = path.join(dest, rel);
    if (!existsSync(copia)) differenze.push(`manca nella copia: ${rel}`);
    else if (normalizza(readFileSync(copia)) !== normalizza(readFileSync(path.join(repo, rel)))) differenze.push(`diverso: ${rel}`);
  }
  const trovati = [];
  const passa = (dir, prefisso) => {
    if (!existsSync(dir)) return;
    for (const nome of readdirSync(dir)) {
      const rel = prefisso ? `${prefisso}/${nome}` : nome;
      if (statSync(path.join(dir, nome)).isDirectory()) passa(path.join(dir, nome), rel);
      else trovati.push(rel);
    }
  };
  passa(dest, "");
  for (const rel of trovati) if (!attesi.has(rel)) differenze.push(`in più nella copia: ${rel}`);
  return differenze;
}
