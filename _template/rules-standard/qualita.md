# Regole di qualità e checklist di consegna (versione standard)

> Versione 1.9 — ultima revisione: 2026-12-23.
> Versione breve per il profilo `standard`, estratto di `core.md` §0b e §4. Il testo completo è in `.claude/rules-optional/dettaglio/qualita.md`, da leggere su richiesta. Richiede `core.md`.

## 0b. Checklist di consegna
Prima di dichiarare concluso un compito, verifica (le voci non pertinenti si ignorano):
- [ ] Nessuna decisione presa per assunzione: le scelte dubbie si chiedono.
- [ ] Piano come issue padre per il lavoro non piccolo, aggiornato a ogni passo.
- [ ] `README.md` e `CHANGELOG.md` creati o aggiornati per questo passo.
- [ ] Build senza warning e test passati, con gli errori riportati così come sono. Ogni «passa» o «corretto» si scrive solo dopo aver eseguito il comando nel turno corrente e letto l'output; «dovrebbe funzionare» o il rapporto di un subagent non bastano (`core.md` §6.7).
- [ ] Commenti XML in italiano sui tipi e i membri pubblici; gli altri commenti di codice in italiano, salvo richiesta diversa.
- [ ] Pacchetti senza vulnerabilità note (audit NuGet e npm).
- [ ] Test con input malevoli per ogni modifica che tocca input, autenticazione o dati.
- [ ] Lint e formattazione puliti; nessun `any`, nessuna stringa o colore hardcoded (frontend).
- [ ] Chiavi di traduzione IT/EN fornite.
- [ ] Endpoint protetti, input validati lato server, controlli di proprietà (anti-IDOR).
- [ ] Security review per autenticazione, autorizzazione, upload, URL esterni o dati personali (`security.md`, «Regola operativa»).
- [ ] `/code-review` eseguita per il lavoro non piccolo, o il motivo per cui è saltata (`lavoro.md`).
- [ ] Migrazione EF inclusa, se il modello è cambiato.
- [ ] Per ogni risorsa di un utente, un test che un altro utente non la raggiunge (`backend-app.md` §4.6); con Clean Architecture, test di architettura verdi.
- [ ] Nessuna dipendenza non dichiarata; solo software gratuito con licenza permissiva.
- [ ] Nessun valore reale in `appsettings.json`: solo segnaposto, valori reali da variabili d'ambiente.

## 4. Test e qualità
- **Backend:** xUnit v3 per i progetti nuovi (un progetto esistente su xUnit v2 resta tale), con unit test (logica isolata, senza database né rete) e integration test (endpoint e accesso ai dati) dove hanno senso; se uno dei due non si applica, lo si dichiara. Un test che richiede un database diverso da quello di prova (es. SQLite) si chiede prima; mai EF Core InMemory. Con Clean Architecture un progetto di unit test per livello; con Vertical Slice uno solo (testo completo, §4).
- **Frontend:** unit test con Vitest ed E2E con Playwright; con Blazor, bUnit e Playwright (`blazor.md` §11).
- **Regola:** ogni funzionalità nuova arriva con i suoi test; ogni bug corretto ha un test che lo riproduce, visto fallire per il motivo atteso prima della correzione.
- **Test di contratto:** lo schema OpenAPI generato dalla build è committato (per esempio in `docs/openapi/`). La CI confronta lo schema attuale con quello committato e fallisce su una modifica incompatibile: endpoint o campo rimosso, tipo cambiato, campo obbligatorio aggiunto. La versione dello schema cambia quando la modifica è incompatibile. Lo strumento di confronto si sceglie per progetto e se ne verifica la licenza (`core.md` §3). I test di contratto consumer-driven non sono obbligatori: si propongono solo se l'API ha consumatori indipendenti, rilasciati per conto loro (terzi, app mobile).
- **Analisi statica:** analyzer Roslyn, ESLint, Prettier; build senza warning.
- **Codice non coperto:** prima di un refactoring si scrivono test di caratterizzazione in un commit `test` separato.
- **Test rossi non correlati:** si riportano con l'errore così com'è, senza correggerli né nasconderli.
- **Scorciatoie vietate:** test saltati (`skip`, `Ignore`), attese arbitrarie (`Task.Delay`, `Thread.Sleep`), `NoWarn` nei progetti, `catch` vuoti. Una deroga motivata si dichiara con `kit-allow`.
- **Test instabili:** si corregge la causa (attese, orologio, ordine, dati condivisi); mai con retry o sleep.
- **Copertura ≥ 80%** sul codice nuovo e accessibilità automatica (axe) sono previste dal profilo `strutturato`.
