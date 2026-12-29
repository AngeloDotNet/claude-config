// Ambito della code review prima della PR: node review.mjs <stato|segna> <branch-di-partenza>
// Non è un hook. `stato` è in sola lettura; `segna` scrive solo dentro `.git`.
import { segna, stato } from "./lib/review.mjs";

const [comando, base] = process.argv.slice(2);
if (!["stato", "segna"].includes(comando) || !base) {
  console.error("Uso: node review.mjs <stato|segna> <branch-di-partenza>");
  process.exit(2);
}

try {
  if (comando === "segna") {
    console.log(`Registrati come rivisti ${segna(process.cwd(), base).length} file.`);
  } else {
    const { esito, daRivedere, documenti } = stato(process.cwd(), base);
    console.log(`Esito: ${esito}`);
    console.log(`Da rivedere (${daRivedere.length}):`);
    for (const nome of daRivedere) console.log(`  ${nome}`);
    console.log(`Documentazione, esente (${documenti.length}).`);
  }
} catch (errore) {
  console.error(`Errore: ${errore.message}`);
  process.exit(1);
}
