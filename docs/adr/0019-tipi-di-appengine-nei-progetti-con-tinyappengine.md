# 0019. Tipi di risultato di AppEngine nei progetti con TinyAppEngine

**Stato:** superata in parte dall'ADR 0020 (2026-12-31): resta valido il `422` per la validazione dei campi. In origine: accettata (2026-12-30), decisioni dell'utente (issue #383, passo #385); superava in parte l'ADR 0006.

## Contesto
AppEngine ha sostituito la libreria di Marco Minerva con tipi propri (`TinyAppEngine.Results.Abstractions` e `TinyAppEngine.Results` 2.0, AngeloDotNet/appengine#339). La variante AppEngine, sospesa dall'ADR 0006 in attesa del rifacimento, è di nuovo disponibile.

## Decisione
- Un progetto che referenzia, anche in modo transitivo, `TinyAppEngine.Results.Abstractions` usa i tipi di AppEngine; gli altri usano `OperationResults` di Marco Minerva. La scelta non si chiede.
- Mai le due librerie nello stesso progetto.
- Nei progetti con i tipi di AppEngine gli errori di validazione dei campi rispondono `422` con `errors`, come fanno le librerie, e lo stesso vale ovunque si usi il filtro di `TinyAppEngine.Validations`; negli altri resta `400`.

## Alternative scartate
- Tenere `400` ovunque: richiedeva di rendere configurabile il filtro di `TinyAppEngine.Validations` e un nuovo rilascio.

## Conseguenze
- Il frontend mostra sul form un `400` o un `422` con `errors`, e come regola di business un `422` senza.
- Un progetto su TinyAppEngine 5.x resta su Minerva finché non aggiorna.
- Gli esempi delle regole nominano entrambe le librerie: un cambio di API di una delle due richiede di aggiornarli.
