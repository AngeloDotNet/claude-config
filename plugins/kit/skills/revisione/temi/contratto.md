# Contratto tra frontend e backend

Rispondi in italiano. Una sola domanda per messaggio. Sola lettura: non modificare nessun file.

Controlla che backend e frontend rispettino `contratto.md` e si capiscano: si leggono **entrambi i lati**, e un rilievo nasce dal confronto. Se uno dei due manca dal repository, dillo e controlla solo ciò che si può verificare da un lato. Non è una review del codice né della sicurezza.

1. **Ambito.** Trova backend, frontend (Angular o Blazor), file di lingua, schema OpenAPI committato e client generato. Indica cosa non hai trovato.
2. **Chiavi di errore.** Elenca le chiavi emesse dal backend (validatori, errori di business, `ProblemDetails`) e cercale in **ogni** file di lingua del frontend. Con TinyAppEngine cerca anche le chiavi che i pacchetti emettono da soli, senza che compaiano nel codice del progetto: quelle predefinite di `ErrorKeys` (per esempio `ERROR_VALIDATION`, `ERROR_NOT_FOUND`, `ERROR_CONFLICT`) e quelle di `.EFCore`, `.Errors`, `.Permissions` e `.Licensing` se usati (elenco nei loro README). Sono rilievi: una chiave assente in una lingua, un testo localizzato restituito dal backend al posto della chiave, il messaggio di un'eccezione mandato al client.
3. **Codici di errore.** Per 400, 401, 403, 404, 409, 412 e 422: il backend li restituisce in `ProblemDetails`? Il frontend li gestisce (interceptor, gestore comune o nel punto della chiamata)? Segnala i codici che il backend può emettere e il frontend ignora, e gli errori di validazione per campo non mostrati sui campi.
4. **Forma dei dati.** Query `pageNumber` (da 1), `pageSize`, `sortBy`, `sortDirection` e risposta `{ items, totalCount, pageNumber, pageSize }` uguali sui due lati; JSON in `camelCase`; enum come stringhe, e un valore sconosciuto gestito dal client; date in UTC (`DateTimeOffset` o `DateTime` con `Kind` Utc, conversione al fuso solo in visualizzazione).
5. **Schema e client.** Lo schema OpenAPI committato corrisponde agli endpoint del codice (percorsi, metodi, campi, obbligatorietà)? Il client TypeScript è generato da quello schema, senza modifiche a mano? In Blazor, senza client generato, controlla i tipi condivisi o duplicati tra i due progetti. Non rigenerare nulla: se il confronto richiede una build, dillo.
6. **Versione e compatibilità.** Versione nel path, al massimo due attive. Nella stessa versione solo aggiunte: con `git log` o `git diff` sul file dello schema (o sui DTO) cerca campi ed endpoint rimossi, rinominati o resi obbligatori, e tipi cambiati. Senza storia o base di confronto, scrivi «non verificato».
7. **Esito.** Un solo messaggio: rilievi per gravità (`lavoro.md`, «Gravità dei rilievi»), ciascuno con **i due punti** (file e riga nel backend e nel frontend), cosa vede l'utente e la correzione; poi la tabella delle chiavi mancanti per lingua, e ciò che non è stato controllato. Le modifiche si applicano con una richiesta separata.

Riferimenti: `contratto.md` §1; `backend-app.md` §4.1; `frontend.md` e `blazor.md`.
