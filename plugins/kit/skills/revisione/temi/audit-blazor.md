# Audit tecnico del frontend Blazor

Rispondi in italiano. Una sola domanda per messaggio. Sola lettura: non modificare nessun file e non avviare l'applicazione.

Controllo tecnico di prestazioni e risorse di un'applicazione o libreria Blazor, con un punteggio per dimensione. Accessibilità, colori, testi e design hanno i loro temi; le regole generali sono in `blazor.md`. Per un frontend Angular si usa `audit-frontend`.

1. **Ambito e hosting.** Individua i componenti da esaminare e il modello di hosting usato (Server, WebAssembly, Auto, con o senza prerendering) da `CLAUDE.md`, `Program.cs` e `@rendermode`. Dichiaralo: i punti 7 e 8 valgono solo per l'hosting presente.
2. **Rendering (0-4).** `StateHasChanged` chiamato dove il render automatico basta, o dentro cicli e timer frequenti; `@key` mancante o instabile (indice, `Guid` nuovo a ogni render) negli elenchi che cambiano; calcoli, query o filtri ripetuti nel markup; parametri di tipo oggetto o lambda che fanno ridisegnare i figli senza cambiamenti. `ShouldRender` si propone solo per un problema misurato.
3. **Elenchi lunghi (0-4).** Elenchi o tabelle che disegnano tutti gli elementi senza paginazione né `Virtualize`; dati caricati tutti e filtrati nel client. Senza conoscere il numero di righe è un sospetto.
4. **Risorse (0-4).** Iscrizioni a eventi, timer, `CancellationTokenSource`, `DotNetObjectReference` e moduli JS senza `IDisposable` o `IAsyncDisposable`; callback esterni senza `InvokeAsync`; lavoro asincrono non annullato quando il componente sparisce; `async void`.
5. **JS interop (0-4).** Chiamate ripetute in ciclo o a ogni render (manca `firstRender`); tante chiamate piccole che si potrebbero unire; moduli importati a ogni uso; interop durante il prerendering.
6. **Prerendering e stato (0-4).** Dati caricati due volte senza `PersistentComponentState`; effetti non ripetibili nell'inizializzazione; contenuto che lampeggia passando all'interattività. Se il prerendering è spento, la dimensione è «non applicabile».
7. **Solo Server.** Oggetti grandi tenuti nello stato del circuito, servizi `Scoped` che accumulano dati per tutta la sessione, stato statico modificabile condiviso tra utenti (sicurezza: bloccante), limiti del circuito alzati senza motivo. La memoria per utente non si stima senza una misura.
8. **Solo WebAssembly.** Peso del download (dipendenze grandi o non usate), caricamento ritardato degli assembly, trimming e suoi avvisi, compressione dei file statici. La compressione di risposte dinamiche si propone solo dopo aver escluso il rischio BREACH (segreto e input dell'utente nella stessa risposta HTTPS).
9. **Punteggio.** 0 = problemi gravi ovunque, 1 = gravi, 2 = parziale, 3 = buono con margini, 4 = eccellente. Una dimensione non applicabile non entra nel totale: dichiara il massimo usato.
10. **Esito.** Un solo messaggio, nell'ordine:
    - **Punteggi:** tabella con dimensione, punteggio e rilievo principale, poi il totale sul massimo applicabile.
    - **Sintesi:** numero di rilievi per gravità, i tre-cinque più importanti, i passi consigliati.
    - **Rilievi per gravità** (`lavoro.md`, «Gravità dei rilievi»): componente, file, riga, effetto sull'utente o sul server, regola violata e correzione concreta, marcati **verificato** o **sospetto**.
    - **Problemi sistemici** e **aspetti positivi**.
    - **Non controllato:** cosa richiede un browser o una misura.

Le correzioni si chiedono a parte; per build e test usa `/kit:verifica`.

Riferimenti: `blazor.md` §1-§4 e §11; temi `performance-backend`, `accessibilita-ui`, `colori-tema`, `localizzazione`.
