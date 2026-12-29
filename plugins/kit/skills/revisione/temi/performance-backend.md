# Prestazioni del backend

Rispondi in italiano. Una sola domanda per messaggio. Sola lettura: non modificare nessun file e non avviare l'applicazione, test di carico o query.

Audit del codice di un backend .NET: cosa lo rallenta o lo esaurisce sotto carico. Le query EF Core (tracking, N+1, indici, paginazione a chiave, query splitting) sono di `dati-efcore`: se ne riporta solo il rimando. Si controlla **solo ciò che il progetto usa**: un elemento assente (cache, job, `HttpClient`) non è un rilievo, salvo che una regola lo richieda.

1. **Ambito e misure.** Individua endpoint, servizi e job da esaminare. Cerca le misure già presenti nel repository (report di carico, metriche esportate, piani di esecuzione, benchmark) e annota data e condizioni di ciascuna. Se non ce ne sono, dillo subito.
2. **Asincronia e thread pool.** `.Result`, `.Wait()`, `GetAwaiter().GetResult()`, `Thread.Sleep`, I/O sincrono nel percorso di una richiesta, `Task.Run` per coprire una chiamata sincrona, `async void`, task avviati e non attesi. `CancellationToken` accettato e propagato fino a database, HTTP e file (`backend-regole.md` §2, con la sua eccezione).
3. **Chiamate HTTP in uscita.** `HttpClient` creato a mano per richiesta invece di `IHttpClientFactory`; timeout assente o infinito; risposte grandi lette tutte in memoria; chiamate in sequenza che si potrebbero fare insieme. Resilienza (ritentativi, circuit breaker): se manca si segnala il rischio, e una libreria nuova si propone solo (`workflow.md` §6.18); un ritentativo su operazioni non idempotenti è un rilievo.
4. **Connessioni.** Connessioni, transazioni o `DbContext` tenuti aperti durante I/O lento (HTTP, file, email); oggetti monouso non rilasciati; dimensione del pool e `CommandTimeout`.
5. **Cache.** Cosa è in cache, con quale chiave, scadenza e invalidazione dopo le scritture; chiave senza utente o tenant su dati personali (questo è un problema di sicurezza: gravità bloccante); output caching su risposte autenticate; ricostruzione contemporanea di una voce costosa. Una cache nuova si propone e si decide con l'utente.
6. **Payload e pagine.** Elenchi senza paginazione o senza tetto a `pageSize` (`security-backend.md`, «Abuso di risorse»); entità intere restituite dove bastano poche colonne; file ed export caricati in memoria invece che in streaming.
7. **Compressione.** Prima di proporla controlla il rischio BREACH: una risposta HTTPS compressa che contiene insieme un segreto (token, anti-forgery) e input dell'utente. Senza questo controllo non proporre la compressione.
8. **Lavoro in background.** Operazioni lente dentro la richiesta (email, report, chiamate esterne) che potrebbero andare in un job; job senza `CancellationToken`, senza scope proprio o che si sovrappongono a sé stessi.
9. **Allocazioni nei percorsi frequenti.** Solo nel codice eseguito a ogni richiesta o in cicli grandi: concatenazioni di stringhe in ciclo, materializzazioni ripetute, `Regex` o `JsonSerializerOptions` ricreati ogni volta, log che formatta stringhe anche con il livello spento. Senza una misura è un suggerimento, non di più.
10. **Limiti e avvio.** Rate limiting e limiti sul body dove un endpoint è costoso; lavoro pesante all'avvio che ritarda le istanze (precaricamenti, chiamate di rete sincrone).
11. **Esito.** Un solo messaggio, in quest'ordine:
    - **Misure:** cosa è misurato, con fonte e data. L'obiettivo p95 di `backend.md` §8 si dichiara rispettato o no **solo** con una misura; altrimenti «non misurato».
    - **Rilievi** per gravità (`lavoro.md`, «Gravità dei rilievi»), con file, riga, effetto sotto carico e correzione. Ogni rilievo è marcato **verificato** (si vede nel codice o in una misura) o **sospetto** (dipende da volumi o carico che non conosci).
    - **Come misurare** i sospetti che contano: metrica, piano di esecuzione o scenario di carico. Uno strumento nuovo si propone dopo averne verificato la licenza (`core.md` §3).
    - **Non controllato:** cartelle e punti saltati, con il motivo.

Le modifiche si applicano con una richiesta separata.

Riferimenti: `backend-regole.md` §2; `backend.md` §8; `security-backend.md` («Abuso di risorse»); `backend-infra.md` (cache e job); `osservabilita.md`; tema `dati-efcore`.
