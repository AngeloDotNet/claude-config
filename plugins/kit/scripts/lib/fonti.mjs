// Fonti da rileggere: elenca le righe di docs/fonti.md la cui data di lettura più recente ha più di sei mesi.
// Usata da scripts/fonti.mjs (a mano) e da session-start.mjs (un avviso a inizio sessione, solo nel repository del kit).
import fs from "node:fs";
import path from "node:path";

const DATA = /\b(\d{4})-(\d{2})-(\d{2})\b/g;

/** Aggiunge `mesi` mesi a una data ISO (AAAA-MM-GG) e restituisce la data ISO risultante. */
export function aggiungiMesi(iso, mesi) {
  const [a, m, g] = iso.split("-").map(Number);
  const d = new Date(Date.UTC(a, m - 1 + mesi, g));
  return d.toISOString().slice(0, 10);
}

/**
 * Righe con una data di lettura scaduta. La data della riga è la più recente tra quelle che contiene (una riga
 * può citare anche la data di un commit, mai più recente della lettura). Le righe senza data si ignorano.
 */
export function fontiScadute(testo, oggi, mesi = 6) {
  const scadute = [];
  for (const riga of testo.split(/\r?\n/)) {
    if (!/^\s*(-|\|)/.test(riga)) continue;
    const date = [...riga.matchAll(DATA)].map((m) => m[0]);
    if (date.length === 0) continue;
    const letta = date.reduce((a, b) => (a > b ? a : b));
    const scadenza = aggiungiMesi(letta, mesi);
    if (scadenza < oggi) {
      const cella = riga.trim().startsWith("|") ? riga.trim().slice(1).split("|")[0] : riga.replace(/^\s*-\s*/, "");
      const titolo = cella.replace(/\*\*/g, "").split(/:\s|\s\(/)[0].slice(0, 70).trim();
      scadute.push({ titolo, letta, scadenza });
    }
  }
  return scadute;
}

/** Legge `docs/fonti.md` sotto `radice`; null se il file non c'è (progetto diverso dal repository del kit). */
export function fontiScaduteIn(radice, oggi, mesi = 6) {
  const file = path.join(radice, "docs", "fonti.md");
  if (!fs.existsSync(file)) return null;
  return fontiScadute(fs.readFileSync(file, "utf8"), oggi, mesi);
}

/** Testo dell'avviso, o null se non ci sono fonti scadute. */
export function avvisoFonti(scadute) {
  if (!scadute || scadute.length === 0) return null;
  const prime = scadute.slice(0, 3).map((s) => `«${s.titolo}» (letta il ${s.letta})`).join("; ");
  const altre = scadute.length > 3 ? ` e altre ${scadute.length - 3}` : "";
  return `[Promemoria fonti] ${scadute.length} fonti di docs/fonti.md hanno la lettura oltre i sei mesi: ${prime}${altre}. Si rileggono alla fonte prima del prossimo rilascio (manutenzione-kit.md); \`node plugins/kit/scripts/fonti.mjs\` le elenca.`;
}
