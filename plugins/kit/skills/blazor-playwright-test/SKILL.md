---
name: blazor-playwright-test
description: Usala per test Playwright per .NET di un'applicazione o di una libreria di componenti Blazor: tastiera, focus, tema, aspetto o errori in console, in Interactive Server e WebAssembly. Solo progetti Blazor.
---

# Test nel browser

Quando eseguire la suite, i modelli di hosting e i browser li dice il `CLAUDE.md`, che prevale. Prima di scrivere, leggi un test nel browser già presente. Esempi verificati con Playwright 1.65.1 e xunit.v3 4.0.3.

## Struttura
- Una fixture avvia l'applicazione di prova una volta per modalità di rendering, su una porta libera, e la chiude alla fine. Se usa la build già fatta (`--no-build`), dopo un cambio di versione di un pacchetto si esegue prima `dotnet clean`: la build incrementale può lasciare la versione precedente nel client WebAssembly.
- Una classe base comune:
  - apre ogni pagina in un contesto nuovo, con modalità di rendering, lingua e schema di colori scelti dal test;
  - raccoglie errori e avvisi di console, errori di pagina e risposte HTTP fallite: ogni test finisce verificando che l'elenco sia vuoto.

## Attendere l'interattività
Durante il prerendering la pagina è visibile ma non risponde. La pagina di prova tiene i controlli disabilitati finché `RendererInfo.IsInteractive` è falso, e la navigazione attende che un controllo sia abilitato. Al primo avvio in WebAssembly serve un'attesa più lunga.

## Selettori e attese
- Si cercano gli elementi per ruolo e nome accessibile; `data-testid` per i valori mostrati dalla pagina di prova.
- Si usano le asserzioni `Expect`, che ritentano. Nessun ritardo fisso.
- Prima di ricaricare o di aprire un'altra pagina si attende l'effetto che deve restare, per esempio la scrittura in `localStorage`.
- Per un'altra preferenza del dispositivo dopo un salvataggio: pagina nuova nello stesso contesto, con `EmulateMediaAsync` prima della navigazione.

## Aspetto
- Si misura nella pagina con `EvaluateAsync`: altezze, dimensione del testo, posizione delle etichette. Le soglie lasciano margine alle differenze tra motori, e il messaggio di errore riporta le misure.
- Testo tagliato: `scrollHeight` maggiore di `clientHeight`. Si controlla anche quanti elementi sono stati trovati, o il test passa a vuoto.
- Stile calcolato: `ToHaveCSSAsync`.
- Un test su un difetto visivo si vede fallire prima della correzione.

## Azioni ripetute
Il secondo clic su un pulsante disabilitato si simula con `DispatchEventAsync("click")`; poi si conta quante volte è partita l'azione.

## Comandi
```
dotnet build
pwsh <progetto di test>/bin/Debug/<framework>/playwright.ps1 install chromium firefox webkit
dotnet test --project <progetto di test>
```
Il motore si sceglie con la configurazione del progetto (per esempio la variabile d'ambiente `BROWSER`). Se un test fallisce solo in un motore, si raccoglie la causa (traccia, log del server) prima di toccare il test.

## Auto-miglioramento (sempre attivo)
- Se l'utente corregge il tuo output durante questa skill, o un risultato gli piace in modo particolare, **non modificare questo file di tua iniziativa**. Poni una sola domanda, «Vuoi che questo diventi una regola permanente di questa skill?», riassumendo in una riga la correzione o l'esempio.
- Solo con un sì esplicito aggiorna il file con lo strumento `anthropic-skills:skill-creator`: inserisci la correzione, la regola o l'esempio nel `SKILL.md` o nel file di riferimento pertinente.
- Senza un sì esplicito non modificare la skill, nemmeno in parte. Una risposta ambigua non vale come sì: chiedi di nuovo, una domanda per volta.
