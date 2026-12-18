// Esito di un hook che ha trovato una violazione: blocco (default) oppure solo avviso.
// Con la modalità «solo avvisi» (lib/interruttore.mjs) il comando o la scrittura passano e Claude riceve
// lo stesso messaggio come contesto, senza blocco. Fail-open come il resto degli hook.

import { soloAvvisiDa } from "./interruttore.mjs";

/** Nome dell'evento passato a Claude Code nel JSON di avviso. */
const EVENTO = "PreToolUse";

/**
 * Chiude l'hook con l'esito per `messaggio`: con «solo avvisi» scrive il messaggio come contesto aggiuntivo
 * ed esce con 0; altrimenti lo scrive su stderr ed esce con 2 (blocco). Restituisce l'esito scelto, per il registro.
 * `esci` è iniettabile per i test.
 */
export function concludi(messaggio, raw, { esci = (codice) => process.exit(codice) } = {}) {
  if (soloAvvisiDa(raw)) {
    const testo = `Avviso del kit (modalità solo avvisi, nulla è stato bloccato): ${messaggio}`;
    process.stdout.write(JSON.stringify({ hookSpecificOutput: { hookEventName: EVENTO, additionalContext: testo } }) + "\n");
    esci(0);
    return "avviso";
  }
  process.stderr.write(messaggio + "\n");
  esci(2);
  return "bloccato";
}

/** Esito che l'hook registrerà per una violazione, senza ancora emetterlo (serve a registrare prima di uscire). */
export function esitoPrevisto(raw) {
  return soloAvvisiDa(raw) ? "avviso" : "bloccato";
}
