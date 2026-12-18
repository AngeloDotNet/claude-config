# 0015. Profilo consigliato per i progetti nuovi

**Stato:** accettata (2026-12-18), decisione dell'utente (issue #261, passo di #257). Integra l'ADR 0001 senza cambiarne le regole.

## Contesto
Chi scarica il kit da GitHub arriva con un progetto nuovo e, davanti a «`strutturato` (default)», sceglie il profilo con il carico più alto: circa 91.500 caratteri di regole sempre caricate, contro circa 49.000 dello `standard` e circa 19.000 del `mini` (misurati il 2026-12-18 con `plugins/kit/scripts/misura.mjs`). Il peso va a scapito del contesto che resta al lavoro, e ASVS, threat model e log di sicurezza con alert servono a una parte dei progetti.

## Decisione
1. Per un progetto **nuovo** la domanda sul profilo (domanda 0 di `avvio-progetto.md`, `/kit:regole`) propone `standard` come **consigliato**, con una riga di pro e contro per profilo. La scelta resta dell'utente e si fa a ogni avvio.
2. `strutturato` resta disponibile ed è indicato per i progetti già avviati e per quelli che richiedono ASVS, threat model e log di sicurezza con alert.
3. **Compatibilità invariata** (ADR 0001, regola 5): un progetto già avviato resta sul profilo dichiarato, e uno senza riga «Profilo» vale `strutturato`. Nessun file di progetto esistente cambia.
4. Il segnaposto del `CLAUDE.md` modello diventa `[standard (consigliato per i progetti nuovi) | strutturato | mini]`; `regole.mjs` riconosce anche il segnaposto precedente, così i modelli copiati prima restano sostituibili.

## Conseguenze
- Un progetto nuovo parte, se l'utente segue il consiglio, con meno regole sempre caricate; chi ha bisogno dell'ASVS lo sceglie con la domanda.
- Nessuna regola cambia di profilo minimo: la mappa obbligo → profilo dell'ADR 0001 vale ancora.
