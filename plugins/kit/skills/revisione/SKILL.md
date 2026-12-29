---
description: Revisione in sola lettura di un tema del progetto (accessi API, EF Core, prestazioni del backend, contratto frontend-backend, GDPR, accessibilità, colori, localizzazione, critica di design, audit del frontend Angular o Blazor, rifinitura, casi limite, tipografia e layout, adattamento, testi dell'interfaccia, test, regole del progetto, sicurezza, o i temi tecnici insieme con fullstack). Propone, non modifica file. Si lancia solo su richiesta, con il tema come argomento.
model: sonnet
argument-hint: <tema> [tutto] [cartella-o-percorso]
disable-model-invocation: true
disallowed-tools: Edit Write NotebookEdit
---

# Revisione per tema

Rispondi in italiano. Una sola domanda per messaggio. Sola lettura: non modificare nessun file.

Temi disponibili (ognuno ha la sua procedura nella cartella `temi/` di questa skill):
- `fullstack`: i temi tecnici insieme, con un elenco unico dei rilievi; con `tutto` li esegue tutti, altrimenti solo quelli che riguardano le modifiche;
- `accessi-api`: autenticazione e autorizzazione di un'API ASP.NET Core;
- `dati-efcore`: Entity Framework Core (letture senza tracking, migrazioni, `DbContext`, query);
- `performance-backend`: cosa rallenta o esaurisce un backend .NET (asincronia, chiamate HTTP, connessioni, cache, payload, job), con i fatti misurati separati dai sospetti;
- `contratto`: coerenza tra backend e frontend (chiavi e codici di errore, paginazione, date, schema OpenAPI, compatibilità);
- `audit-blazor`: audit tecnico di un frontend Blazor con punteggio per dimensione (rendering, elenchi, risorse, JS interop, prerendering, hosting);
- `gdpr-dati`: backend rispetto ai principi GDPR (non è consulenza legale);
- `accessibilita-ui`: accessibilità dell'interfaccia rispetto a WCAG 2.2;
- `colori-tema`: palette per i temi chiaro e scuro, con il contrasto misurato;
- `localizzazione`: layout per testi tradotti più lunghi, RTL, ordine di lettura e zoom;
- `critica-design`: giudizio di design di una pagina o di un flusso (gerarchia, carico cognitivo, euristiche di usabilità, persone);
- `audit-frontend`: audit tecnico del frontend con punteggio per dimensione (accessibilità, prestazioni, token, adattamento, integrità);
- `rifinitura`: ultimo controllo di una funzionalità frontend prima della PR (coerenza con il sistema, stati, percorso completo);
- `casi-limite`: robustezza dell'interfaccia con dati estremi, errori, rete lenta, concorrenza, permessi e gesti interrotti;
- `tipografia-layout`: gerarchia e scala dei caratteri, misura di lettura, ordine di lettura, raggruppamento e ritmo degli spazi;
- `adattamento`: schermi, dispositivi e metodi di input (tocco, mouse, tastiera), punti di rottura e controlli personalizzati;
- `testi-ui`: testi dell'interfaccia poco chiari (etichette, errori, stati vuoti, aiuti) con riscritture per ogni lingua supportata;
- `qualita-test`: test che danno falsa sicurezza, fragili o duplicati, e test xUnit o Vitest proposti;
- `review-regole`: codice contro le regole presenti in `.claude/rules/` del progetto;
- `sicurezza`: voci di sicurezza della consegna (threat model, input ostili, fail closed, log e alert), con `/security-review`.

1. Se manca il tema, elenca i temi con una riga ciascuno e chiedi con una sola domanda quale usare.
2. Leggi `temi/<tema>.md` in questa cartella e segui la procedura che contiene. Se il tema non esiste, dillo e fermati.
3. Ambito: se è passato un percorso, esamina quello; altrimenti il lavoro corrente (`git status`, `git diff`). Se l'ambito non è chiaro, chiedi una sola domanda.
4. Per la build, i test e il lint di una soluzione o di un frontend non si usa questa skill: usa `/kit:verifica`.

## Auto-miglioramento (sempre attivo)
- Se l'utente corregge il tuo output durante questa skill, o un risultato gli piace in modo particolare, **non modificare questo file di tua iniziativa**. Poni una sola domanda, «Vuoi che questo diventi una regola permanente di questa skill?», riassumendo in una riga la correzione o l'esempio.
- Questa skill vieta `Edit` e `Write` (frontmatter `disallowed-tools`): l'aggiornamento, se approvato, si fa con `skill-creator` in una sessione in cui la modifica è consentita, non durante questa esecuzione.
- Solo con un sì esplicito aggiorna il file con lo strumento `anthropic-skills:skill-creator`: inserisci la correzione, la regola o l'esempio nel `SKILL.md` o nel file di riferimento pertinente.
- Senza un sì esplicito non modificare la skill, nemmeno in parte. Una risposta ambigua non vale come sì: chiedi di nuovo, una domanda per volta.
