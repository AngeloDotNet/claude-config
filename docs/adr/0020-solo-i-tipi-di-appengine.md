# 0020. Solo i tipi di risultato di AppEngine

**Stato:** accettata (2026-12-31), decisione dell'utente (issue #394, passo #395). Supera l'ADR 0006 e in parte la 0019.

## Contesto

Il kit ammetteva `OperationResults` di Marco Minerva nei progetti senza TinyAppEngine. Il kit è usato solo dal suo autore e nessun progetto la usa: non è più supportata.

## Decisione

- L'unica libreria per risultati ed errori è AppEngine: `TinyAppEngine.Results.Abstractions` e `TinyAppEngine.Results`.
- Non ci sono regole di migrazione dedicate: un progetto su versioni precedenti si aggiorna ad AppEngine.
- Regole e skill non nominano più la libreria precedente.
- La validazione dei campi risponde `422` con `errors`.

## Conseguenze

- Ogni backend dipende dal feed `nuget.aepserver.it`, raggiunto in HTTP.
- I pacchetti richiedono .NET 10.
- La validazione dei campi è `422` in ogni progetto: il frontend la gestisce come da `contratto.md`.
