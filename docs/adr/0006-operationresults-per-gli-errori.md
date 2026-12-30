# 0006. `OperationResults` di Marco Minerva per gli errori del backend

**Stato:** superata dall'ADR 0019 (2026-12-30) nei progetti che usano TinyAppEngine. In origine: accettata. Decisione già in vigore nelle regole, registrata a posteriori il 2026-12-11 (issue #217).

## Contesto
I servizi devono restituire errori di business tipizzati, da tradurre in risposte HTTP nelle Minimal API. Le regole prevedevano due varianti della libreria: quella di Marco Minerva e quella di AppEngine. La seconda è stata sospesa perché subirà un refactoring completo (CHANGELOG, «`OperationResults`: solo la libreria di Marco Minerva»), quindi la scelta tra le due non aveva più senso.

**Motivazione ricostruita** (non risulta registrata, da correggere se non è questa):
- una sola libreria rende uguale in ogni progetto il passaggio dall'esito di un servizio alla risposta HTTP;
- i risultati tipizzati evitano di usare le eccezioni per gli errori previsti.

## Decisione
- Per core business e Minimal API si usa `OperationResults` di Marco Minerva (`backend.md` §1). La scelta è fissa e non si chiede.
- La variante di AppEngine è sospesa fino a una nuova modifica delle regole: non si propone né si usa.

## Conseguenze
- Prima di scrivere codice si verificano pacchetto, namespace, firme e licenza sulla versione installata; la versione va nel `CLAUDE.md`.
- Gli esempi delle regole dipendono dalle API della libreria: un suo cambio richiede di aggiornarli.
- Il ritorno della variante di AppEngine richiede un nuovo ADR che superi questo.
