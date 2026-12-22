---
paths:
  - "**/*.{razor,razor.cs,razor.css}"
---

# Regole Blazor

> Versione 1.1 — ultima revisione: 2026-11-26.
> Richiede `core.md`. Vale per applicazioni e librerie di componenti Blazor. Dice cosa è obbligatorio o vietato; il come sta nelle skill. Le scelte del singolo progetto (hosting, libreria UI, lingue, temi) stanno nel suo `CLAUDE.md`, che prevale. Per le API che cambiano tra versioni si controlla la versione installata (`core.md` §6, punto 13).

## 1. Componenti
- Un componente ha una responsabilità. La logica non banale sta nel code-behind (`.razor.cs`, classe parziale) o in un servizio testabile, non nel markup.
- Un `[Parameter]` appartiene al genitore: il componente **non lo riassegna**. Lo stato modificabile sta in un campo proprio.
- Binding a due vie: terna `Value`, `ValueChanged`, `ValueExpression`. Eventi verso il genitore con `EventCallback`, non con `Action` o `Func`.
- I parametri obbligatori hanno `[EditorRequired]`. **Ogni parametro esposto ha effetto.**
- Negli elenchi che cambiano si usa `@key` con una chiave stabile e univoca.
- Un componente non modifica le collezioni né gli oggetti ricevuti (ordinamento, filtro ed export lavorano su copie o proiezioni).
- `ShouldRender`, `Virtualize` e altre ottimizzazioni si introducono per un problema misurato (PREFER).

## 2. Ciclo di vita e asincronia
- Vietato `async void`; vietati `.Result`, `.Wait()` e `GetAwaiter().GetResult()` (in WebAssembly e nel circuito bloccano l'interfaccia).
- Con il prerendering l'inizializzazione può essere eseguita due volte: non contiene effetti non ripetibili. I dati da non ricaricare si trasferiscono con il meccanismo di stato persistente del framework.
- Il lavoro asincrono annullabile riceve un `CancellationToken`, annullato quando il componente viene eliminato o quando una richiesta più recente lo rende superato. Una risposta superata non sovrascrive quella nuova.
- Chi si iscrive a eventi o crea timer, token o riferimenti JS li rilascia con `IDisposable` o `IAsyncDisposable`.
- Da callback esterni al contesto di sincronizzazione (timer, eventi di servizi) si passa da `InvokeAsync`. `StateHasChanged` si chiama solo quando il render automatico non basta.

## 3. JS interop
- Si usa JavaScript solo se Blazor non basta.
- Il codice sta in **moduli ES isolati**, caricati con `import`: niente funzioni globali, niente `eval`.
- Mai interop durante il prerendering: solo in `OnAfterRenderAsync` o in risposta a un evento dell'utente.
- Moduli e riferimenti (`IJSObjectReference`, `DotNetObjectReference`) si rilasciano. Nel rilascio, `JSDisconnectedException` si gestisce con un `catch` specifico e commentato.
- I metodi `[JSInvokable]` sono punti di ingresso non fidati: validano gli argomenti.
- L'accesso a JS da C# passa da un servizio o da un wrapper sostituibile nei test.

## 4. Modelli di hosting
- Il codice condiviso funziona in tutti i modelli di hosting dichiarati nel `CLAUDE.md`.
- Una libreria **non imposta `@rendermode`**: lo decide l'applicazione.
- I componenti interattivi non usano `HttpContext`.
- Niente stato statico modificabile: sul server è condiviso tra tutti gli utenti. La durata di un servizio `Scoped` cambia tra Server (circuito) e WebAssembly (applicazione): non ci si affida a una delle due.
- I parametri che attraversano il confine tra render statico e interattivo sono serializzabili (un `RenderFragment` non lo è).
- Il codice WebAssembly (anche in Auto) è scaricato dal client: **nessun segreto**, né logica che debba restare riservata.

## 5. Form e validazione
- I form usano `EditForm` ed `EditContext`. I campi personalizzati derivano da `InputBase<T>` (PREFER) o ne rispettano il contratto: notifica all'`EditContext`, stato di validità, messaggi di errore.
- Se il progetto richiede campi usabili fuori da un form, il comportamento senza `EditContext` è gestito e testato.
- La validazione lato client serve all'utente e **non sostituisce quella del server**.
- Il controllo avvolto da un campo non esegue una validazione propria: errori e validità vengono solo dall'`EditContext`.

## 6. Librerie di componenti
- La libreria è una Razor Class Library compatibile con il browser (`SupportedPlatform browser`), senza `FrameworkReference` a `Microsoft.AspNetCore.App` se deve funzionare in WebAssembly.
- La registrazione passa da un unico metodo di estensione su `IServiceCollection`. I servizi usati dalle applicazioni hanno un'interfaccia.
- Le API pubbliche sono documentate con commenti XML; una modifica incompatibile segue SemVer.
- **Se il `CLAUDE.md` dichiara che la libreria astrae una libreria di terze parti:** nessun suo tipo compare nei membri pubblici o protetti (parametri, classi base, firme dei servizi), salvo le eccezioni elencate lì, e un test automatico lo verifica.
- Nei componenti che avvolgono un controllo di terze parti, gli attributi HTML aggiuntivi passano dal canale che il controllo prevede: non possono diventare suoi parametri, e quelli tolti dal chiamante spariscono dall'elemento. Un attributo che il controllo riscrive ha un parametro tipizzato.

## 7. Stile e temi
- Stili in CSS isolato (`.razor.css`) o nel tema. `::deep` solo se non c'è un'alternativa.
- Colori solo dalle variabili del tema: nessun colore scritto nei componenti. Stile inline solo per valori calcolati a runtime.
- Ogni componente è leggibile in tutti i temi dichiarati.
- Ciò che dipende dalla resa (dimensioni, testi tagliati, allineamenti) si verifica in un browser reale, non dai soli parametri.
- Nei temi predefiniti un test controlla il contrasto: testo almeno 4,5:1, confini dei controlli almeno 3:1. I valori predefiniti di una libreria di terze parti non si presumono conformi.

## 8. Testi e cultura
- Nessun testo per l'utente scritto nei componenti, compresi etichette ARIA, tooltip e messaggi di errore: `IStringLocalizer` e `.resx`, con tutte le lingue dichiarate.
- Numeri e date si formattano con la cultura dell'utente; i formati di scambio (file, URL, API) dichiarano una cultura esplicita.
- In una libreria i testi predefiniti sono sostituibili dall'applicazione.

## 9. Accessibilità
- Prima gli elementi HTML nativi; ARIA solo per ciò che non coprono.
- Ogni campo ha un'etichetta collegata; gli id sono univoci anche con più istanze dello stesso componente.
- Aiuto ed errori sono collegati al campo (`aria-describedby`, `aria-invalid`).
- Ogni azione è possibile da tastiera, con focus visibile. Overlay e dialog gestiscono il focus e lo restituiscono alla chiusura.
- Un pulsante con sola icona ha un nome accessibile. Un'informazione non è affidata al solo colore.

## 10. Sicurezza
- `MarkupString` e `AddMarkupContent` solo con contenuto costante o sanificato; **mai** con dati dell'utente o del server non sanificati.
- Gli URL ricevuti come dati si validano prima di usarli in `href`, `src` o nella navigazione: schemi ammessi in elenco (mai `javascript:`) e niente open redirect.
- Nascondere un elemento nell'interfaccia non è un controllo di autorizzazione: il controllo sta sul server.
- File scelti dall'utente: nome, tipo e dimensione dichiarati non sono fidati; `OpenReadStream` con limite di dimensione esplicito e numero di file limitato.
- Nessun segreto né token in `localStorage`; le preferenze lette dal browser sono input non fidato.
- In produzione niente errori dettagliati al client. Con Interactive Server non si alzano i limiti del circuito (per esempio la dimensione dei messaggi) senza motivo e approvazione.
- Niente script inline: il componente resta compatibile con una CSP restrittiva.
- I valori esportati in file apribili da un foglio di calcolo sono protetti dalla formula injection.

## 11. Test
- Ogni componente con comportamento ha test **bUnit**: parametri, eventi, binding, stati (caricamento, vuoto, errore, disabilitato), annullamento.
- Si verifica il comportamento e l'accessibilità (ruoli, nomi, attributi), non il markup interno di librerie di terze parti.
- Gli stati asincroni si attendono con gli strumenti del framework di test (per esempio `WaitForAssertion`), mai con ritardi fissi.
- Ciò che dipende dal browser (focus, tastiera, JS interop, download, upload, tema) ha test **Playwright**, eseguiti nei modelli di hosting dichiarati; si verifica anche l'assenza di errori in console.
- Per i contenuti ostili: test che li vede mostrati come testo, mai interpretati.
