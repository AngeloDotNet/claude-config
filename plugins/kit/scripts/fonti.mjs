// Elenca le fonti di docs/fonti.md con la lettura oltre i sei mesi: node plugins/kit/scripts/fonti.mjs [--oggi AAAA-MM-GG] [cartella]
// Non è un hook. Sola lettura. Esce con 0 anche se ci sono fonti scadute: è un promemoria, non un controllo.
import { fontiScaduteIn } from "./lib/fonti.mjs";

const args = process.argv.slice(2);
const i = args.indexOf("--oggi");
const oggi = i >= 0 ? args.splice(i, 2)[1] : new Date().toISOString().slice(0, 10);
const radice = args[0] ?? process.cwd();
const scadute = fontiScaduteIn(radice, oggi);
if (scadute === null) {
  console.log(`Nessun docs/fonti.md in ${radice}.`);
} else if (scadute.length === 0) {
  console.log(`Nessuna fonte con la lettura oltre i sei mesi (al ${oggi}).`);
} else {
  console.log(`Fonti con la lettura oltre i sei mesi (al ${oggi}):`);
  for (const s of scadute) console.log(`- ${s.titolo} — letta il ${s.letta}, scaduta il ${s.scadenza}`);
}
