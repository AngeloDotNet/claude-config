// Testo di segnalazione per /kit:segnala: raccoglie in un blocco da incollare in una issue ciò che serve a
// capire un problema del kit (versioni, piattaforma, esito della diagnosi, blocchi più frequenti) senza dati personali.
// Sola lettura: non invia nulla. Percorsi, nome utente, indirizzi email e nome del progetto sono sostituiti da segnaposto.

import os from "node:os";
import path from "node:path";
import { AVVISO, ERRORE, diagnosi } from "./diagnosi.mjs";
import { riassuntoBlocchi } from "./blocchi.mjs";
import { pluginRoot, pluginVersion } from "./plugin-version.mjs";
import { templateDir } from "./template.mjs";
import { kitRoot, projectProfile } from "./text.mjs";

const escapeRegex = (testo) => testo.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** Variante del percorso con barre dritte e rovesciate: nei messaggi compaiono in entrambe le forme. */
function varianti(percorso) {
  const p = path.resolve(percorso);
  return [...new Set([p, p.replace(/\\/g, "/"), p.replace(/\//g, "\\")])];
}

/**
 * Sostituisce nel `testo` i dati personali: i percorsi indicati (dal più lungo, così «progetto» prima di «home»),
 * il nome utente, gli indirizzi email e qualunque altro percorso assoluto residuo.
 * `sostituzioni` è un elenco di [percorso, segnaposto].
 */
export function redigi(testo, { sostituzioni = [], utente = "" } = {}) {
  let out = String(testo);
  const coppie = sostituzioni.filter(([p]) => p).flatMap(([p, segnaposto]) => varianti(p).map((v) => [v, segnaposto]));
  coppie.sort((a, b) => b[0].length - a[0].length);
  for (const [percorso, segnaposto] of coppie) out = out.replace(new RegExp(escapeRegex(percorso), "gi"), segnaposto);
  out = out.replace(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g, "<email>");
  if (utente && utente.length >= 3) out = out.replace(new RegExp(`\\b${escapeRegex(utente)}\\b`, "gi"), "<utente>");
  out = out.replace(/\b[A-Za-z]:[\\/][^\s"'`,;)]*/g, "<percorso>");
  return out;
}

/** Testo della segnalazione. `righe` (esito della diagnosi) e `utente` si sostituiscono nei test. */
export function segnala({ cwd = process.cwd(), righe = null, utente = null, home = os.homedir() } = {}) {
  const root = kitRoot(cwd);
  const template = templateDir();
  const elenco = righe ?? diagnosi({ cwd });
  let versione = null;
  try {
    versione = pluginVersion(pluginRoot());
  } catch {
    versione = null;
  }
  let nome = utente;
  if (nome === null) {
    try {
      nome = os.userInfo().username;
    } catch {
      nome = "";
    }
  }
  const problemi = elenco.filter((r) => r.stato === ERRORE || r.stato === AVVISO);
  const blocchi = riassuntoBlocchi({ giorni: 7 });
  const topBlocchi = blocchi.perRegola.slice(0, 5).map(([chiave, n]) => `${chiave} ×${n}`).join(", ") || "nessuno";
  const testo = [
    "## Segnalazione del kit",
    "",
    "**Descrivi qui cosa ti aspettavi e cosa è successo** (passi per riprodurre, messaggio di errore).",
    "",
    "### Ambiente",
    `- Plugin kit: ${versione ?? "non rilevata"}`,
    `- Node.js: ${process.version}`,
    `- Sistema: ${process.platform} ${os.release()}`,
    `- Profilo del progetto: ${root ? projectProfile(root) : "il progetto non usa le regole del kit"}`,
    "",
    "### Diagnosi (solo errori e avvisi)",
    ...(problemi.length ? problemi.map((r) => `- [${r.stato}] ${r.voce}: ${r.testo}`) : ["- nessun errore né avviso"]),
    "",
    "### Blocchi degli hook negli ultimi 7 giorni",
    `- ${blocchi.totale} (più frequenti: ${topBlocchi}); il registro non contiene il testo di comandi o file`,
    "",
    "_Generato da `/kit:segnala`. Nulla è stato inviato: controlla il testo prima di incollarlo._",
  ].join("\n");
  return redigi(testo, {
    sostituzioni: [
      [root, "<progetto>"],
      [template, "<template>"],
      [home, "<home>"],
    ],
    utente: nome,
  });
}
