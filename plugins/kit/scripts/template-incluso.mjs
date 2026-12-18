#!/usr/bin/env node
// Rigenera o verifica la copia del template dentro il plugin (plugins/kit/template/).
// Uso: node template-incluso.mjs            rigenera la copia dall'originale
//      node template-incluso.mjs --verifica  non scrive nulla: elenca le differenze, exit 1 se ce ne sono
// Non è un hook. Va lanciato (e la copia committata) a ogni modifica di regole, di _template/, del CLAUDE.md modello o dei file di root.

import { confrontaTemplateIncluso, generaTemplateIncluso } from "./lib/template-incluso.mjs";

if (process.argv.includes("--verifica")) {
  const differenze = confrontaTemplateIncluso();
  if (differenze.length) {
    console.log(`La copia del template nel plugin non coincide con l'originale (${differenze.length}):`);
    for (const d of differenze) console.log(`  - ${d}`);
    console.log("Rigenerala con: node plugins/kit/scripts/template-incluso.mjs");
    process.exit(1);
  }
  console.log("La copia del template nel plugin coincide con l'originale.");
} else {
  const file = generaTemplateIncluso();
  console.log(`Copia del template rigenerata in plugins/kit/template: ${file.length} file.`);
}
