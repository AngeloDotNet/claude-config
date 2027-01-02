// Stampa il peso delle regole per profilo: node plugins/kit/scripts/misura.mjs [cartella-template]
// Non è un hook. Sola lettura sul template; la copia di prova è in una cartella temporanea.
import path from "node:path";
import { fileURLToPath } from "node:url";
import { misura, PROFILI, SOGLIE, stimaToken } from "./lib/misura.mjs";

const template = process.argv[2] ?? path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "..", "..");
const riga = (profilo, voce, caratteri, soglia) =>
  `${profilo.padEnd(12)} ${voce.padEnd(10)} ${String(caratteri).padStart(7)} caratteri  ~${String(stimaToken(caratteri)).padStart(6)} token  soglia ${soglia}`;

console.log("Peso delle regole (progetto fullstack con sicurezza estesa; token stimati come caratteri / 4)");
for (const profilo of PROFILI) {
  const m = misura(profilo, template);
  console.log(riga(profilo, "sempre", m.sempre, SOGLIE.sempre[profilo]));
  console.log(riga(profilo, "con paths", m.conPaths, SOGLIE.conPaths));
  console.log(riga(profilo, "CLAUDE.md", m.claude, "nessuna"));
}
