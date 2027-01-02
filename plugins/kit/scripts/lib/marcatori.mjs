// Blocchi marcati del CLAUDE.md modello, per avere un solo modello con testi diversi per profilo (issue #362).
// `<!-- blocco:no-mini -->` … `<!-- /blocco:no-mini -->`: testo tolto nel profilo `mini`.
// `<!-- blocco:solo-mini -->` … `<!-- /blocco:solo-mini -->`: testo tenuto solo nel profilo `mini`.
// Ogni marcatore sta da solo sulla sua riga; i blocchi non si annidano. I marcatori non restano mai nel risultato.

const MARCATORE = /^[ \t]*<!--[ \t]*(\/?)blocco:([a-z-]+)[ \t]*-->[ \t]*\r?\n?$/;
const TRACCIA = /<!--[ \t]*\/?blocco:/;
const BLOCCHI = new Set(["no-mini", "solo-mini"]);

/** Testo del modello per il profilo (`null` per solo Git). Un marcatore non valido è un errore. */
export function filtraPerProfilo(testo, profilo) {
  const righe = testo.split(/(?<=\n)/);
  const uscita = [];
  let aperto = null;
  for (const [indice, riga] of righe.entries()) {
    const errore = (motivo) => {
      throw new Error(`marcatore non valido alla riga ${indice + 1}: ${motivo}`);
    };
    const m = MARCATORE.exec(riga);
    if (!m) {
      if (TRACCIA.test(riga)) errore("deve stare da solo sulla riga");
      if (aperto === null || (aperto === "solo-mini") === (profilo === "mini")) uscita.push(riga);
      continue;
    }
    const [, chiusura, nome] = m;
    if (!BLOCCHI.has(nome)) errore(`nome sconosciuto «${nome}»`);
    if (chiusura) {
      if (aperto !== nome) errore(`chiusura di «${nome}» senza apertura`);
      aperto = null;
    } else {
      if (aperto !== null) errore("i blocchi non si annidano");
      aperto = nome;
    }
  }
  if (aperto !== null) throw new Error(`marcatore non chiuso: «${aperto}»`);
  return uscita.join("");
}
