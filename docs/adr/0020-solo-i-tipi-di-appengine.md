# 0020. Solo i tipi di risultato di AppEngine

**Stato:** accettata (2026-12-31), decisione dell'utente (issue #394, passo #395). Supera l'ADR 0006 e in parte la 0019.

## Contesto

Il kit ammetteva `OperationResults` di Marco Minerva nei progetti senza TinyAppEngine. Nessun progetto la usa e il kit non la supporta più.

## Decisione

- L'unica libreria per risultati ed errori è AppEngine: `TinyAppEngine.Results.Abstractions` e `TinyAppEngine.Results`.
- Un progetto che usa `OperationResults` riceve la proposta di migrazione al primo aggiornamento del kit; il codice non si migra di iniziativa.
- La validazione dei campi risponde `422` con `errors`.

## Conseguenze

- Ogni backend dipende dal feed `nuget.aepserver.it`, raggiunto in HTTP.
- I pacchetti richiedono .NET 10: un progetto precedente va aggiornato prima di migrare.
- La validazione che passa da `400` a `422` cambia il contratto con il frontend.
