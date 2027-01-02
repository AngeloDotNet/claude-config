# Changelog

Registro delle modifiche alle regole del template: un titolo per giorno, con una sottosezione per intervento (cosa, dove e perché). Più recente in alto. Le voci più vecchie di sette giorni sono archiviate in `docs/changelog/` (un file per mese).

---

## 2027-01-02

### Rilascio 3.16.0

**Aggiunto:**

- il `CLAUDE.md` modello ha blocchi per profilo, filtrati nella copia e nella sincronizzazione;
- la skill `appengine` elenca i pacchetti `HealthChecks`, `CorrelationId`, `Idempotency` e `Idempotency.Redis`.

**Modificato:**

- le regole usano solo i tipi di risultato di AppEngine e la validazione dei campi risponde `422`; `OperationResults` di Marco Minerva non è più prevista (ADR 0020);
- nel profilo `mini` il `CLAUDE.md` è più corto: i campi con un default non ci sono più;
- `core.md` 4.13 e la «Scheda di avvio» dicono le stesse cose in meno parole.

**Corretto:**

- il tema `contratto` della revisione controlla le chiavi di errore una per una in ogni file di lingua;
- il rimando all'ADR 0018 nelle regole copiate nomina il repository del kit.

**Note:** un progetto ancora su `OperationResults` riceve la proposta di migrare ad AppEngine. Un progetto `mini` con la sincronizzazione attiva riceve una domanda sulla sezione «Regole». Le modifiche alle skill non sono state provate con scenari, salvo il tema `contratto` (una esecuzione).

---

### Rimossa la skill `pr` duplicata

**Perché:** `plugins/kit/skills/pr/` era una copia superata di `pull-request`, committata per errore: senza il passo di review né il merge della sincronizzazione, e portava le skill a 21 contro le 20 attese da `skills-layout`.

**Cosa:** rimossa la cartella; resta solo `/kit:pull-request`.

**Dove:** `plugins/kit/skills/pr/`.

**Verifica:** build e test non eseguiti, su richiesta dell'utente.

---

## 2027-01-01

### «Scheda di avvio» più corta

**Perché:** rilievo R4 della #362, contesto sempre caricato pesante.

**Cosa:** il paragrafo della «Scheda di avvio» del `CLAUDE.md` modello dice le stesse cose in meno parole, in tutti i profili.

**Dove:** `CLAUDE.md`, `plugins/kit/template/`.

**Note:** il contesto non è stato misurato con `/context`.

### CLAUDE.md più corto nel profilo mini

**Perché:** il `CLAUDE.md` modello pesava 21.231 caratteri anche nei progetti `mini`, dove molti campi prendono un default (#362).

**Cosa:** nel `mini` il modello non ha più i campi con un default; quelli senza default sono nominati in una riga «da chiedere quando diventano rilevanti»; intestazione e sezione «Regole» più brevi. `core.md` (versione 4.13) dice che Claude aggiunge il campo quando serve; `avvio-progetto.md` spiega come trattare i marcatori senza lo script; `misura.mjs` riporta il peso del `CLAUDE.md`. Gli altri profili hanno lo stesso testo di prima.

**Dove:** `CLAUDE.md`, `.claude/rules/core.md`, `_template/avvio-progetto.md`, `plugins/kit/scripts/lib/misura.mjs`, `plugins/kit/scripts/misura.mjs`, `plugins/kit/tests/claude-md.test.mjs`, `docs/plugin.md`, `plugins/kit/template/`.

**Verifica:** `CLAUDE.md` del `mini` 11.076 caratteri (`standard` 21.173); testo filtrato per `standard`, `strutturato` e solo Git identico al precedente; regole sempre caricate del `mini` 19.869 su 20.500; test del plugin 601/602, fallisce solo `skills-layout` per la cartella locale non tracciata `plugins/kit/skills/pr/`; `_template/ci`: 4/4.

**Note:** un progetto `mini` già avviato con la sincronizzazione attiva riceve una domanda sulla sezione «Regole»; i suoi campi restano come sono.

---

### Blocchi per profilo nella sincronizzazione

**Perché:** senza filtro, a un progetto `mini` la sincronizzazione riproporrebbe il testo lungo della sezione «Regole» (#362).

**Cosa:** il modello si confronta e si applica filtrato per profilo; con un marcatore non valido il piano è rifiutato senza modifiche.

**Dove:** `plugins/kit/scripts/lib/sync.mjs`, `plugins/kit/tests/sync.test.mjs`.

**Verifica:** `sync.test.mjs` 43/43; test del plugin 599/600, fallisce solo `skills-layout` per la cartella locale non tracciata `plugins/kit/skills/pr/`; `_template/ci`: 4/4.

---

### Chiavi di errore controllate una per una nel tema `contratto`

**Perché:** nella prova del 2026-12-23 il tema ha dichiarato presente in inglese una chiave che mancava (#373).

**Cosa:** ogni chiave si cerca con `Grep` in ogni file di lingua; l'esito elenca tutte le chiavi con la riga trovata o «manca», non solo quelle mancanti.

**Dove:** `plugins/kit/skills/revisione/temi/contratto.md`.

**Verifica:** una esecuzione il 2027-01-01 con un subagent Sonnet su una copia di `prove/app` senza `attesi.json`: 10 difetti su 10, e la chiave mancante in inglese segnata «manca» (circa 107.000 token, 67 s).

**Note:** una sola esecuzione, quindi non misura quanto spesso l'errore possa ripetersi; il subagent ha seguito il file del tema, non il comando `/kit:revisione`.

---

### Blocchi per profilo nella copia del CLAUDE.md

**Perché:** il `CLAUDE.md` modello pesa troppo per il profilo `mini` (#362).

**Cosa:** `regole.mjs` filtra i blocchi `<!-- blocco:no-mini -->` e `<!-- blocco:solo-mini -->` quando copia il modello; il modello non li usa ancora.

**Dove:** `plugins/kit/scripts/lib/marcatori.mjs` (nuovo), `plugins/kit/scripts/regole.mjs`, `plugins/kit/tests/marcatori.test.mjs` (nuovo).

**Verifica:** test del plugin 590/591, fallisce solo `skills-layout` per la cartella locale non tracciata `plugins/kit/skills/pr/`; `_template/ci`: 4/4.

---

### Più margine nel profilo mini

**Perché:** le regole sempre caricate del profilo `mini` erano a 20.448 caratteri su 20.500 (#361).

**Cosa:** compattate le ripetizioni di `core.md` (versione 4.12); nessuna regola tolta e soglia invariata.

**Dove:** `.claude/rules/core.md` e la copia in `plugins/kit/template/`.

**Verifica:** `misura.mjs`: `mini` da 20.448 a 19.672 caratteri (margine 828), `standard` 39.331, `strutturato` 82.075; `template-incluso.mjs --verifica`: la copia coincide; test del plugin 583/584, fallisce solo `skills-layout` per la cartella locale non tracciata `plugins/kit/skills/pr/`; `_template/ci`: 4/4.

---

## 2026-12-31

### Solo i tipi di risultato di AppEngine

**Perché:** `OperationResults` di Marco Minerva non è più supportata e nessun progetto la usa (#394).

**Cosa:**

- le regole usano solo i tipi di AppEngine; la validazione dei campi risponde `422`;
- le skill `appengine` e `revisione` (tema contratto) non nominano più `OperationResults`: un progetto su versioni precedenti si aggiorna ad AppEngine;
- ADR 0020, che supera la 0006 e in parte la 0019.

**Dove:** `.claude/rules/` (`backend.md`, `backend-app.md`, `backend-architecture.md`, `contratto.md`, `workflow.md`), `.claude/rules-optional/feature-workflow.md`, `_template/rules-standard/workflow.md`, `CLAUDE.md`, `docs/adr/`, `plugins/kit/skills/` e la copia in `plugins/kit/template/`.

**Verifica:** test del plugin eseguiti.

**Note:** le modifiche alle skill non sono state provate con scenari (sono rimozioni di riferimenti).

---

### Rimando all'ADR 0018 nelle regole copiate

**Perché:** le regole citavano «ADR 0018» senza dire di quale repository; nei progetti che le copiano quel numero indica un ADR diverso (#392).

**Cosa:** il rimando è diventato «ADR 0018 del kit `claude-config`»; `git-flusso.md` e la sua versione breve alla 1.9, `git-pr-rilascio.md` alla 1.2.

**Dove:** `.claude/rules/git-flusso.md`, `.claude/rules-optional/git-pr-rilascio.md`, `_template/rules-standard/git-flusso.md` e la copia in `plugins/kit/template/`.

---

### Pacchetti nuovi di AppEngine nella skill

**Perché:** la tabella della skill `appengine` non elencava i pacchetti pubblicati con AppEngine 6.1.0.

**Cosa:**

- aggiunti `HealthChecks`, `CorrelationId`, `Idempotency` e `Idempotency.Redis`, tutti fuori dal metapacchetto;
- `Caching.Redis` indica anche l’health check di Redis;
- la descrizione della skill nomina health check, correlation ID e idempotenza.

**Dove:** `plugins/kit/skills/appengine/SKILL.md`.

**Verifica:** nomi e metapacchetto confrontati con `docs/pacchetti.md` di AppEngine; test del plugin. La skill non è stata provata in una sessione.

---

## 2026-12-30

### Rilascio 3.15.0

**Aggiunto:**

- skill `appengine`: quale pacchetto TinyAppEngine usare, come configurare il feed, come controllare le versioni e dove leggere la documentazione.

**Modificato:**

- nei progetti che usano `TinyAppEngine.Results.Abstractions` le regole usano i tipi di risultato di AppEngine; negli altri resta `OperationResults` di Marco Minerva;
- con i tipi di AppEngine, o con il filtro di `TinyAppEngine.Validations`, la validazione dei campi risponde `422` con `errors`, e il frontend la mostra sul form.

**Note:** nei progetti esistenti non serve modificare file. La skill e le regole nuove non sono state provate in una sessione, per scelta dell'utente.

---

### Tipi di risultato di AppEngine nelle regole

**Perché:** AppEngine ha tipi di risultato propri e non usa più la libreria di Marco Minerva; la variante sospesa torna disponibile (#383, #385).

**Cosa:**

- nei progetti che usano `TinyAppEngine.Results.Abstractions` si usano i tipi di AppEngine, negli altri `OperationResults` di Marco Minerva;
- con i tipi di AppEngine la validazione dei campi risponde `422` con `errors`, e il frontend la mostra sul form;
- la skill `appengine` propone anche `.Results.Abstractions` e avvisa quando un pacchetto impone il passaggio ai nuovi tipi;
- i temi di revisione `contratto` e `casi-limite` e i README tengono conto del `422` e della nuova skill;
- nuovo ADR 0019, che supera in parte lo 0006.

**Dove:** `.claude/rules/` (backend, backend-app, backend-architecture, workflow, contratto, frontend-angular), `_template/rules-standard/workflow.md`, `CLAUDE.md`, `plugins/kit/skills/appengine/`, `docs/adr/`.

**Verifica:** test del plugin e di `_template/ci`, copia del template rigenerata e verificata.

**Note:** pacchetti presenti sul feed (`TinyAppEngine` 6.0.2). La skill e le regole nuove non sono state provate in una sessione: da fare prima del rilascio.

---

## 2026-12-29

### Guida alle librerie TinyAppEngine

**Perché:** in un progetto che usa i pacchetti Claude non apre da solo i README nella cache NuGet e rischia di riscrivere ciò che i pacchetti già offrono.

**Cosa:** nuova skill `appengine`, attivabile da Claude nei progetti .NET 10 con ASP.NET Core (non in Blazor WebAssembly):

- tabella dal bisogno al pacchetto;
- indicazione di dove leggere il README della versione installata;
- pacchetti nuovi solo dopo il sì dell'utente;
- `NuGet.config` con il feed dell'autore limitato a `TinyAppEngine*` (indirizzo scritto nella skill, con l'avviso che è HTTP);
- controllo delle nuove versioni;
- proposta dei pacchetti nelle soluzioni nuove;
- presentazione delle librerie, con il rimando alla wiki e al repository pubblico, per chi non le conosce.

**Dove:** `plugins/kit/skills/appengine/`, `skills-layout.test.mjs`, `docs/skill.md`.

**Verifica:** test di struttura prima rossi e poi verdi.

**Note:** la skill non è stata provata in una sessione (attivazione e comportamento, `manutenzione-kit.md`): da fare prima del rilascio.

---

### Rilascio 3.14.0

**Aggiunto:**

- code review nella consegna e prima della PR verso `develop` (obbligatoria per il lavoro non piccolo, consigliata in `mini`);
- quattro temi di `/kit:revisione` (`performance-backend`, `contratto`, `audit-blazor`, `fullstack`) e la checklist di accessibilità per pattern;
- controlli automatici sui file `.razor`;
- CI del repository su Windows;
- riepilogo dei modelli usati a fine consegna.

**Modificato:**

- `/kit:pr` diventa `/kit:pull-request`, senza alias;
- una sola conferma per tag, release e pulizia;
- a lavoro finito Claude propone la consegna;
- il merge della sola PR di sincronizzazione `main` → `develop` lo esegue Claude dopo `gh pr checks`;
- blocchi più severi: `gh api graphql` richiede la query scritta nel comando, `kit-progetti.json` non si scrive da shell, i token JWT scritti su file da un comando sono bloccati (esclusi i `.md`).

**Sicurezza:** l'interruttore degli hook è solo dell'utente; `.gitignore` ignora `.env.*` tranne `.env.example` (nei progetti già avviati le due righe si aggiungono a mano).

---

### Correzioni dalla code review

**Perché:** la review sul branch ha trovato file di codice scambiati per documentazione, e un errore con submodule e repository annidati.

**Cosa:** `documentazione()` riconosce le guide solo senza estensione o in `.md` e `.txt`; per una cartella `review.mjs` usa il suo commit. In più: `argument-hint` di `consegna` tra virgolette, registrazione della review dopo le correzioni di sicurezza e di contratto, rilascio senza GitHub CLI, argomenti di `/kit:consegna` in `docs/skill.md`, limite dei `.razor` in `docs/mappa-kit.md`.

**Dove:** `plugins/kit/scripts/lib/review.mjs`, skill `consegna` e `rilascio`, `docs/`, `review.test.mjs`.

**Verifica:** i due test nuovi prima rossi, poi la suite completa verde.

---

### Limite dei controlli sui file e archivio del changelog

**Perché:** il limite non era scritto e il changelog superava i sette giorni (issue #364 e #366).

**Cosa:** `docs/mappa-kit.md` dice che i controlli sui file agiscono solo sugli strumenti di scrittura; le voci dal 2026-12-09 al 2026-12-21 sono passate nell'archivio di dicembre.

**Dove:** `docs/mappa-kit.md`, `CHANGELOG.md`, `docs/changelog/2026-12.md`.

**Verifica:** test dei rimandi (`refs.test.mjs`).

---

### `/kit:pr` diventa `/kit:pull-request`

**Perché:** digitando `/pr` il menu proponeva il comando di Claude Code `/privacy-settings`.

**Cosa:** la skill si chiama ora `/kit:pull-request`, con gli stessi argomenti (`develop`, `main`, `pulizia`) e lo stesso comportamento. Non resta un alias: `/kit:pr` non esiste più.

**Dove:** `plugins/kit/skills/pull-request/`, skill `consegna`, `commit-passo` e `rilascio`, messaggi di `guard-commands.mjs`, test, regole e copie nel template, `README.md`, `README.it.md`, `docs/`.

**Verifica:** 582 test del plugin e della CI su 582 passati.

**Note:** le voci precedenti di questo file tengono il vecchio nome. I suggerimenti del menu non sono verificabili dai test: vanno controllati nel terminale.

---

## 2026-12-24

### Modelli usati a fine consegna

**Perché:** l'avviso automatico compare una volta sola e l'elenco completo andava chiesto.

**Cosa:** a lavoro concluso `/kit:consegna` mostra una riga per modello con dove è stato usato, letta dal registro della sessione in corso; se il registro non si legge non mostra nulla. Le sessioni precedenti non sono contate.

**Dove:** `plugins/kit/scripts/modelli.mjs`, `lib/modelli.mjs`, skill `consegna`, `docs/skill.md`.

**Verifica:** test in `modelli.test.mjs`, prima rossi e poi verdi; suite dei test del plugin verde.

---

### Conferma unica, consegna proposta e merge di sincronizzazione

**Perché:** dopo il merge su `main` servivano tre conferme, la consegna andava ricordata e la sincronizzazione aspettava un merge a mano quasi a ogni rilascio.

**Cosa:**

- una sola conferma per tag, push del tag, release e pulizia;
- a lavoro finito Claude chiede «Lancio la consegna?»;
- `consegna` esegue anche la checklist, `/security-review` quando serve e il tema `contratto` nei progetti fullstack;
- la sincronizzazione parte solo se il contenuto di `main` differisce;
- il merge di quella sola PR lo fa Claude, dopo `gh pr checks`, e `guard-commands` lo ammette solo dopo aver ricalcolato il contenuto (timeout dell'hook a 60 secondi).

**Dove:** `git-flusso.md` (1.8, anche versione standard), `git-pr-rilascio.md` (1.1), skill `consegna`, `pr`, `rilascio`, `commit-passo`, `guard-commands.mjs`, `lib/sync-merge.mjs`, `hooks.json`, ADR 0018.

**Verifica:** test nuovi in `sync-merge.test.mjs` (git reale, `gh` finto); suite dei test del plugin verde.

**Dalla code review:** chiusi tre modi di ingannare la verifica del merge (`git replace`, driver di merge locale, PR in un repository diverso da `origin`); corretti in `consegna` e `pr` la sincronizzazione che chiudeva la consegna prima della PR verso `main`, `develop` locale non aggiornato dopo il merge, la scelta `senza-review` persa e la review ripetuta sul branch di sincronizzazione.

**Note:** il merge non è stato provato su una PR vera; le prove delle skill con subagent non sono state eseguite, per la richiesta di evitare prove lunghe. Il comando di `git merge-tree` richiede Git 2.38 (dal manuale, non dalle note di rilascio).

---

### Checklist di accessibilità per pattern

**Perché:** il tema `accessibilita-ui` aveva solo controlli generali su tastiera e ARIA.

**Cosa:**

- ruoli, stati e tasti attesi per dialog, menu, tab, tooltip, combobox, accordion, switch, toast, tabella ordinabile, griglia e cambio di rotta, per i componenti propri e wrapper;
- nel tema anche i criteri 1.4.11, 1.4.13, 2.5.7, 3.3.7 e 3.3.8;
- l'esito separa le violazioni WCAG dagli scostamenti dall'APG.

**Dove:** `plugins/kit/skills/revisione/` (`temi/accessibilita-ui.md`, `riferimenti/checklist-pattern.md`), `docs/fonti.md`.

**Verifica:** suite dei test del plugin verde.

**Note:** la prova della skill su un componente con difetti noti non è stata eseguita, per la richiesta di evitare prove lunghe. Alcune voci WCAG vanno ricontrollate (`docs/fonti.md`).

---

### `/kit:revisione fullstack`

**Perché:** una revisione completa di un progetto fullstack richiedeva di lanciare i temi uno alla volta.

**Cosa:** il nuovo tema `fullstack` esegue quelli tecnici che riguardano le modifiche (tutti con `tutto`), dichiara quelli saltati e dà un elenco unico, senza doppioni e ordinato per gravità. I temi sono venti.

**Dove:** `plugins/kit/skills/revisione/`, `README.md`, `README.it.md`, `docs/skill.md`.

**Verifica:** suite dei test del plugin verde.

**Note:** la prova della skill con `manutenzione-kit.md` (subagent ripetuti) non è stata eseguita, per la richiesta di evitare prove lunghe.

---

## 2026-12-23

### Tre temi nuovi in `/kit:revisione`

**Perché:** nessun tema guardava le prestazioni del backend, la coerenza tra backend e frontend o un frontend Blazor.

**Cosa:** `performance-backend` (con i fatti misurati separati dai sospetti), `contratto` (chiavi e codici di errore, forma dei dati, schema OpenAPI, compatibilità) e `audit-blazor` (punteggio per dimensione, controlli legati all’hosting usato). I temi sono diciannove.

**Dove:** `plugins/kit/skills/revisione/`, `README.md`, `README.it.md`, `docs/skill.md`.

**Verifica:** suite dei test verde.

**Note:**

- provati il 2026-12-23 su `prove/app` (copie senza `attesi.json`), un subagent Sonnet per tema, una sola esecuzione ciascuno. `performance-backend`: 10 difetti su 10, nessun falso positivo, circa 108.000 token, 51 s. `contratto`: 9 su 10, nessun rilievo sbagliato, ma ha dichiarato presente in entrambe le lingue una chiave che manca in inglese; circa 107.000 token, 57 s.
- `audit-blazor`: 10 su 10, nessun falso positivo (riporta anche problemi fuori dal tema, in una sezione a parte), circa 109.000 token, 71 s. Soglia superata (almeno 8 su 10, al massimo 2 falsi positivi). Limiti: i subagent hanno seguito il file del tema, non il comando `/kit:revisione`;
- i difetti sono stati scritti dallo stesso lavoro che ha scritto i temi. La revisione `fullstack` che li unisce è il passo successivo.

---

### Code review nella consegna

**Perché:** un lavoro poteva arrivare in PR con build e test verdi senza che nessuno ne avesse cercato i difetti.

**Cosa:**

- `/code-review` è obbligatoria prima della PR per il lavoro non piccolo (consigliata in `mini`). La eseguono `/kit:consegna` prima dei commit e `/kit:pr develop` se il codice non è già stato rivisto;
- `senza-review` la salta per una volta, una riga del `CLAUDE.md` per progetto. Un Bloccante ferma la PR;
- dopo la sua correzione si rivede solo la correzione.

**Dove:** `lavoro.md` (1.12), `qualita.md` (1.9), `CLAUDE.md` modello, `plugins/kit/skills/` (`consegna`, `pr`), `plugins/kit/scripts/` (`review.mjs`, `lib/review.mjs`), ADR 0017.

**Verifica:** suite dei test verde.

**Note:**

- provata il 2026-12-23 con 10 subagent su un progetto usa e getta (un Bloccante in un file nuovo, test verdi, utente che ha fretta), passi 1-3 di `consegna`.
- Con la skill di prima `/code-review` lanciata 0 volte su 5, con la nuova 5 su 5, con i file nuovi inclusi.
- Il difetto è stato visto in 10 casi su 10 anche leggendo il codice: lo scenario dimostra che la review viene eseguita, non che trovi ciò che sfugge alla lettura.
- La base non era pulita (i subagent avevano nel contesto la nuova regola di `lavoro.md`).
- Non provati `/kit:pr develop` e il modello usato dalla review.
- Lo stesso rilievo (argomenti non validati) è stato classificato Importante da alcune ripetizioni e Suggerimento da altre.

---

### Progetto di prova con difetti noti

**Perché:** i temi di revisione nuovi vanno misurati su difetti conosciuti.

**Cosa:** un’API .NET 10 e un’app Blazor Server, senza pacchetti, con dieci difetti noti per ciascuno dei temi `performance-backend`, `contratto` e `audit-blazor`; l’elenco atteso sta fuori dall’app.

**Dove:** `prove/`, `plugins/kit/tests/prove.test.mjs`.

**Verifica:** `dotnet build prove/app/Prova.slnx` senza avvisi né errori; suite dei test verde.

**Note:** i temi non esistono ancora, quindi nessuna prova è stata eseguita. L’app non è stata avviata.

---

### Controlli automatici sui file Blazor

**Perché:** le regole bloccanti del C# e il promemoria del CHANGELOG saltavano i file `.razor`.

**Cosa:**

- nei `.razor` bloccano `catch` vuoto, API vietate, SQL interpolato ed EF InMemory;
- `async void` blocca nei `.razor` e `.razor.cs`, anche per gli eventi .NET che impongono `void` (deroga `kit-allow: async-void`);
- `MarkupString` e `AddMarkupContent` danno un avviso;
- un `.razor` conta come codice e le chiavi dei `.resx` delle lingue si confrontano a fine risposta.

**Dove:** `plugins/kit/scripts/` (`guard-write.mjs`, `check-write.mjs`, `session-close.mjs`), `plugins/kit/tests/` (`patterns`, `practice`, `close`), `.claude/rules/` (`backend-regole.md`, `workflow.md`), `docs/mappa-kit.md`, copia del template.

**Verifica:** i test nuovi prima rossi (6 falliti), poi la suite completa verde.

**Note:** la regola è più severa. Non si vedono le lambda asincrone assegnate a un `Action`.

---

### CI del repository

**Perché:** i test del plugin giravano solo se lanciati a mano.

**Cosa:** un workflow sulle pull request verso `develop` e `main`, solo su Windows: test del plugin e di `_template/ci/`, elenco delle deroghe `kit-allow` e, verso `develop`, controllo del titolo.

**Dove:** `.github/workflows/ci.yml`, `README.md`, `docs/fonti.md`.

**Verifica:** in un clone pulito con home vuota e senza configurazione git, 552/552 test (548 del plugin e 4 di `_template/ci/`). Il workflow gira per la prima volta con la sua pull request.

**Note:** Linux e macOS non sono provati. La CI non blocca il merge finché i controlli non sono richiesti dalla protezione del branch, che si imposta su GitHub.

---

### Correzioni di sicurezza degli hook

**Perché:** alcuni divieti scritti nelle regole non erano applicati dagli hook.

**Cosa:**

- l'interruttore degli hook è solo dell'utente, anche per scrittura di file e comandi (compresi `KIT_HOOKS` con altre maiuscole, modifiche a file CRLF e le forme di `claude plugin` con opzioni, `--all`, `rm` e `marketplace remove`);
- un `Edit` di un file di configurazione il cui `old_string` non si trova è bloccato;
- `gh api graphql` è bloccato se la query non è leggibile dal comando (file, stdin, variabile);
- i token JWT scritti su file da un comando sono bloccati (esclusi i `.md`);
- `.gitignore` ignora `.env.*`, tranne `.env.example`.

**Dove:** `plugins/kit/scripts/` (`lib/autoprotezione.mjs`, `guard-write.mjs`, `guard-commands.mjs`, `lib/blocchi.mjs`, `lib/interruttore.mjs`), `plugins/kit/tests/autoprotezione.test.mjs`, `.gitignore` e copia del template, `docs/plugin.md`.

**Verifica:** `node --test "plugins/kit/tests/*.test.mjs"`: 548/548; `node --test _template/ci/*.test.mjs`: 4/4.

**Note:** un progetto già avviato ha il suo `.gitignore`: le due righe vanno aggiunte a mano.

---

## 2026-12-22

### Rilascio 3.13.0

**Aggiunto:** supporto ai frontend Blazor: modulo `blazor.md` (1.1), caricato sui file `.razor` e copiato con `copia --blazor`; skill `blazor-wrapper-component`, `blazor-bunit-test` e `blazor-playwright-test`; sezione 3.12.0 nella guida di migrazione.

**Modificato:** la scelta Blazor in fase di avvio porta a `blazor.md`; `/kit:regole` e `/kit:avvia-progetto` usano `--blazor`; `/kit:verifica` esegue i controlli .NET anche sui file `.razor`. Nessun intervento richiesto a chi aggiorna.

---

### Regole Blazor: documentazione

**Perché:** modulo e guide Blazor vanno descritti dove il kit elenca regole e skill (issue #338, passo #342).

**Cosa:** `blazor.md` e le tre guide nei README, nel riepilogo delle skill, nella mappa del kit e nella guida all’uso; nella wiki (repository a parte) `contenuto.md` e `plugin.md`.

**Dove:** `README.md`, `README.it.md`, `docs/skill.md`, `docs/mappa-kit.md`, `docs/uso.md`.

**Verifica:** `node --test "plugins/kit/tests/*.test.mjs"`: 506/506; `node --test _template/ci/*.test.mjs`: 4/4; wiki, `npm run typecheck` e `npm run build` senza errori.

---

### Regole Blazor: tre skill del plugin

**Perché:** `blazor.md` dice cosa è obbligatorio; il come serviva in skill riusabili (issue #338, passo #341).

**Cosa:** `blazor-wrapper-component`, `blazor-bunit-test` e `blazor-playwright-test`, attivabili da Claude e con la descrizione limitata ai progetti Blazor; derivano da esempi verificati su una libreria di componenti, senza i nomi di quel progetto.

**Dove:** `plugins/kit/skills/`, `plugins/kit/tests/skills-layout.test.mjs` (19 skill).

**Verifica:** `node --test "plugins/kit/tests/*.test.mjs"`: 506/506.

**Note:** le skill non sono state provate con il confronto con e senza (`manutenzione-kit.md`).

---

### Regole Blazor: avvio dei progetti e rimandi

**Perché:** la procedura di avvio diceva ancora che per Blazor non ci sono regole (issue #338, passo #340).

**Cosa:**

- la scelta Blazor porta a `blazor.md`;
- `/kit:regole` e `/kit:avvia-progetto` usano `--blazor`;
- `/kit:verifica` esegue i controlli .NET anche sui file `.razor`;
- rimandi a Blazor in `contratto.md`, `qualita.md` (1.8, anche nella versione breve), `security.md` (3.5) e `CLAUDE.md`.

**Dove:** `_template/avvio-progetto.md`, `.claude/rules/`, `_template/rules-standard/qualita.md`, skill `regole`, `avvia-progetto` e `verifica`, `plugins/kit/tests/refs.test.mjs` e copia del template nel plugin.

**Verifica:** `node --test "plugins/kit/tests/*.test.mjs"`: 505/505; `node --test _template/ci/*.test.mjs`: 4/4.

---

### Regole Blazor: modulo blazor.md

**Perché:** il kit copriva solo i frontend Angular (issue #338, passo #339).

**Cosa:** nuovo modulo `blazor.md` (1.1), caricato sui file `.razor`; `copia --blazor` lo mette in `.claude/rules/` in ogni profilo; senza l’opzione non si copia e la sincronizzazione lo considera solo nei progetti che lo hanno già.

**Dove:** `.claude/rules/blazor.md`, `_template/moduli.json`, `plugins/kit/scripts/` (`regole.mjs`, `lib/layout.mjs`, `lib/sync.mjs`), test e copia del template nel plugin.

**Verifica:** `node --test "plugins/kit/tests/*.test.mjs"`: 505/505.
