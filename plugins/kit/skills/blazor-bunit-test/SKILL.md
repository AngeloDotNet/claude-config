---
name: blazor-bunit-test
description: Usala quando aggiungi o modifichi test unitari di componenti Blazor con bUnit, soprattutto con MudBlazor, xUnit v3 e Microsoft Testing Platform. Solo progetti Blazor.
---

# Test bUnit

Cosa va testato lo dicono `.claude/rules/blazor.md` e le regole di qualità; comandi e struttura del progetto stanno nel `CLAUDE.md`, che prevale. Prima di scrivere, leggi un test dello stesso tipo già presente. Esempi verificati con bUnit 2.15.2, xunit.v3 4.0.3 e MudBlazor 9.15.0.

## Struttura
- Il progetto di test usa `Microsoft.NET.Sdk.Razor` con `OutputType` `Exe`.
- Una classe base comune registra i servizi della libreria UI, simula le chiamate JavaScript (`JSRuntimeMode.Loose`) ed elimina il contesto in modo asincrono. Senza l'eliminazione asincrona i servizi di MudBlazor, solo `IAsyncDisposable`, danno errore.

## Cosa interrogare
- **Comportamento e accessibilità sul DOM:** elemento nativo, `for` e `id`, `aria-invalid`, `aria-describedby`, `disabled`.
- **Traduzione dei parametri sul controllo:** `FindComponent<T>().Instance`, per ciò che nel DOM sarebbe solo una classe interna. Non dimostra l'effetto visivo: quello si misura nel browser.
- **Parametri cambiati dopo il primo rendering:** si ridisegna il componente e si controlla che i valori vecchi spariscano, in particolare gli attributi HTML.

## Form
- Si passa un `EditContext` con `AddCascadingValue`.
- Gli errori si simulano con `ValidationMessageStore` dentro `InvokeAsync`, seguiti da `NotifyValidationStateChanged`.
- La notifica di campo modificato si verifica con `OnFieldChanged`.
- Se il campo si usa anche fuori da un form, si prova pure senza.

## Azioni asincrone
Il metodo del gestore resta in attesa su un `TaskCompletionSource` che il test completa: si controlla lo stato durante e dopo, anche quando il metodo fallisce. Gli stati si attendono con `WaitForAssertion`, senza ritardi fissi.

## Contenuti ostili
Si passa una stringa con markup in etichette, aiuti, valori ed errori e si verifica che resti testo: nessun elemento `script` o `img` nel DOM.

## Controlli sull'intera libreria
- Tema: un test crea il tema e calcola i rapporti di contrasto, fondendo i colori trasparenti con lo sfondo.
- API pubbliche: se il progetto dichiara di astrarre una libreria, un test fallisce quando un suo tipo compare in un membro pubblico. Va eseguito a ogni nuovo componente.

## Comandi
```
dotnet test --project <cartella del progetto di test>
```
Per filtrare si usano le opzioni di Microsoft Testing Platform, per esempio `--filter-class` e `--filter-method`. Negli script il codice di uscita si salva subito dopo il comando, prima di filtrare l'output.

## Auto-miglioramento (sempre attivo)
- Se l'utente corregge il tuo output durante questa skill, o un risultato gli piace in modo particolare, **non modificare questo file di tua iniziativa**. Poni una sola domanda, «Vuoi che questo diventi una regola permanente di questa skill?», riassumendo in una riga la correzione o l'esempio.
- Solo con un sì esplicito aggiorna il file con lo strumento `anthropic-skills:skill-creator`: inserisci la correzione, la regola o l'esempio nel `SKILL.md` o nel file di riferimento pertinente.
- Senza un sì esplicito non modificare la skill, nemmeno in parte. Una risposta ambigua non vale come sì: chiedi di nuovo, una domanda per volta.
