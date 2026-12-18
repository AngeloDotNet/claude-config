#!/usr/bin/env node
// Comando /kit:eject (skill omonima): elenca o toglie i moduli del kit dal progetto.
// Uso: node eject.mjs [cartella] [--applica]
// Senza --applica è sola lettura. Con --applica cancella per nome i soli file elencati dal piano.

import { applicaEject, formattaEject, pianoEject } from "./lib/eject.mjs";

const args = process.argv.slice(2);
const applica = args.includes("--applica");
const cartella = args.find((a) => !a.startsWith("--")) || process.cwd();
try {
  const piano = pianoEject({ cwd: cartella });
  console.log(formattaEject(piano, applica ? applicaEject(piano) : null));
} catch (error) {
  console.log(`Eject non riuscito: ${error?.message ?? error}`);
}
