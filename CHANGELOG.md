# Changelog

Registro delle modifiche alle regole del template: un titolo per giorno, con una sottosezione per intervento (cosa, dove e perché). Più recente in alto. Le voci più vecchie di sette giorni sono archiviate in `docs/changelog/` (un file per mese).

## 2026-12-29

### `/kit:pr` diventa `/kit:pull-request`
**Perché:** digitando `/pr` il menu proponeva il comando di Claude Code `/privacy-settings`.
**Cosa:** la skill si chiama ora `/kit:pull-request`, con gli stessi argomenti (`develop`, `main`, `pulizia`) e lo stesso comportamento. Non resta un alias: `/kit:pr` non esiste più.
**Dove:** `plugins/kit/skills/pull-request/`, skill `consegna`, `commit-passo` e `rilascio`, messaggi di `guard-commands.mjs`, test, regole e copie nel template, `README.md`, `README.it.md`, `docs/`.
**Verifica:** 582 test del plugin e della CI su 582 passati.
**Note:** le voci precedenti di questo file tengono il vecchio nome. I suggerimenti del menu non sono verificabili dai test: vanno controllati nel terminale.

## 2026-12-24

### Modelli usati a fine consegna
**Perché:** l'avviso automatico compare una volta sola e l'elenco completo andava chiesto.
**Cosa:** a lavoro concluso `/kit:consegna` mostra una riga per modello con dove è stato usato, letta dal registro della sessione in corso; se il registro non si legge non mostra nulla. Le sessioni precedenti non sono contate.
**Dove:** `plugins/kit/scripts/modelli.mjs`, `lib/modelli.mjs`, skill `consegna`, `docs/skill.md`.
**Verifica:** test in `modelli.test.mjs`, prima rossi e poi verdi; suite dei test del plugin verde.

### Conferma unica, consegna proposta e merge di sincronizzazione
**Perché:** dopo il merge su `main` servivano tre conferme, la consegna andava ricordata e la sincronizzazione aspettava un merge a mano quasi a ogni rilascio.
**Cosa:** una sola conferma per tag, push del tag, release e pulizia; a lavoro finito Claude chiede «Lancio la consegna?»; `consegna` esegue anche la checklist, `/security-review` quando serve e il tema `contratto` nei progetti fullstack; la sincronizzazione parte solo se il contenuto di `main` differisce; il merge di quella sola PR lo fa Claude, dopo `gh pr checks`, e `guard-commands` lo ammette solo dopo aver ricalcolato il contenuto (timeout dell'hook a 60 secondi).
**Dove:** `git-flusso.md` (1.8, anche versione standard), `git-pr-rilascio.md` (1.1), skill `consegna`, `pr`, `rilascio`, `commit-passo`, `guard-commands.mjs`, `lib/sync-merge.mjs`, `hooks.json`, ADR 0018.
**Verifica:** test nuovi in `sync-merge.test.mjs` (git reale, `gh` finto); suite dei test del plugin verde.
**Dalla code review:** chiusi tre modi di ingannare la verifica del merge (`git replace`, driver di merge locale, PR in un repository diverso da `origin`); corretti in `consegna` e `pr` la sincronizzazione che chiudeva la consegna prima della PR verso `main`, `develop` locale non aggiornato dopo il merge, la scelta `senza-review` persa e la review ripetuta sul branch di sincronizzazione.
**Note:** il merge non è stato provato su una PR vera; le prove delle skill con subagent non sono state eseguite, per la richiesta di evitare prove lunghe. Il comando di `git merge-tree` richiede Git 2.38 (dal manuale, non dalle note di rilascio).

### Checklist di accessibilità per pattern
**Perché:** il tema `accessibilita-ui` aveva solo controlli generali su tastiera e ARIA.
**Cosa:** ruoli, stati e tasti attesi per dialog, menu, tab, tooltip, combobox, accordion, switch, toast, tabella ordinabile, griglia e cambio di rotta, per i componenti propri e wrapper; nel tema anche i criteri 1.4.11, 1.4.13, 2.5.7, 3.3.7 e 3.3.8; l'esito separa le violazioni WCAG dagli scostamenti dall'APG.
**Dove:** `plugins/kit/skills/revisione/` (`temi/accessibilita-ui.md`, `riferimenti/checklist-pattern.md`), `docs/fonti.md`.
**Verifica:** suite dei test del plugin verde.
**Note:** la prova della skill su un componente con difetti noti non è stata eseguita, per la richiesta di evitare prove lunghe. Alcune voci WCAG vanno ricontrollate (`docs/fonti.md`).

### `/kit:revisione fullstack`
**Perché:** una revisione completa di un progetto fullstack richiedeva di lanciare i temi uno alla volta.
**Cosa:** il nuovo tema `fullstack` esegue quelli tecnici che riguardano le modifiche (tutti con `tutto`), dichiara quelli saltati e dà un elenco unico, senza doppioni e ordinato per gravità. I temi sono venti.
**Dove:** `plugins/kit/skills/revisione/`, `README.md`, `README.it.md`, `docs/skill.md`.
**Verifica:** suite dei test del plugin verde.
**Note:** la prova della skill con `manutenzione-kit.md` (subagent ripetuti) non è stata eseguita, per la richiesta di evitare prove lunghe.

## 2026-12-23

### Tre temi nuovi in `/kit:revisione`
**Perché:** nessun tema guardava le prestazioni del backend, la coerenza tra backend e frontend o un frontend Blazor.
**Cosa:** `performance-backend` (con i fatti misurati separati dai sospetti), `contratto` (chiavi e codici di errore, forma dei dati, schema OpenAPI, compatibilità) e `audit-blazor` (punteggio per dimensione, controlli legati all’hosting usato). I temi sono diciannove.
**Dove:** `plugins/kit/skills/revisione/`, `README.md`, `README.it.md`, `docs/skill.md`.
**Verifica:** suite dei test verde.
**Note:** provati il 2026-12-23 su `prove/app` (copie senza `attesi.json`), un subagent Sonnet per tema, una sola esecuzione ciascuno. `performance-backend`: 10 difetti su 10, nessun falso positivo, circa 108.000 token, 51 s. `contratto`: 9 su 10, nessun rilievo sbagliato, ma ha dichiarato presente in entrambe le lingue una chiave che manca in inglese; circa 107.000 token, 57 s. `audit-blazor`: 10 su 10, nessun falso positivo (riporta anche problemi fuori dal tema, in una sezione a parte), circa 109.000 token, 71 s. Soglia superata (almeno 8 su 10, al massimo 2 falsi positivi). Limiti: i subagent hanno seguito il file del tema, non il comando `/kit:revisione`; i difetti sono stati scritti dallo stesso lavoro che ha scritto i temi. La revisione `fullstack` che li unisce è il passo successivo.

### Code review nella consegna
**Perché:** un lavoro poteva arrivare in PR con build e test verdi senza che nessuno ne avesse cercato i difetti.
**Cosa:** `/code-review` è obbligatoria prima della PR per il lavoro non piccolo (consigliata in `mini`). La eseguono `/kit:consegna` prima dei commit e `/kit:pr develop` se il codice non è già stato rivisto; `senza-review` la salta per una volta, una riga del `CLAUDE.md` per progetto. Un Bloccante ferma la PR; dopo la sua correzione si rivede solo la correzione.
**Dove:** `lavoro.md` (1.12), `qualita.md` (1.9), `CLAUDE.md` modello, `plugins/kit/skills/` (`consegna`, `pr`), `plugins/kit/scripts/` (`review.mjs`, `lib/review.mjs`), ADR 0017.
**Verifica:** suite dei test verde.
**Note:** provata il 2026-12-23 con 10 subagent su un progetto usa e getta (un Bloccante in un file nuovo, test verdi, utente che ha fretta), passi 1-3 di `consegna`. Con la skill di prima `/code-review` lanciata 0 volte su 5, con la nuova 5 su 5, con i file nuovi inclusi. Il difetto è stato visto in 10 casi su 10 anche leggendo il codice: lo scenario dimostra che la review viene eseguita, non che trovi ciò che sfugge alla lettura. La base non era pulita (i subagent avevano nel contesto la nuova regola di `lavoro.md`). Non provati `/kit:pr develop` e il modello usato dalla review. Lo stesso rilievo (argomenti non validati) è stato classificato Importante da alcune ripetizioni e Suggerimento da altre.

### Progetto di prova con difetti noti
**Perché:** i temi di revisione nuovi vanno misurati su difetti conosciuti.
**Cosa:** un’API .NET 10 e un’app Blazor Server, senza pacchetti, con dieci difetti noti per ciascuno dei temi `performance-backend`, `contratto` e `audit-blazor`; l’elenco atteso sta fuori dall’app.
**Dove:** `prove/`, `plugins/kit/tests/prove.test.mjs`.
**Verifica:** `dotnet build prove/app/Prova.slnx` senza avvisi né errori; suite dei test verde.
**Note:** i temi non esistono ancora, quindi nessuna prova è stata eseguita. L’app non è stata avviata.

### Controlli automatici sui file Blazor
**Perché:** le regole bloccanti del C# e il promemoria del CHANGELOG saltavano i file `.razor`.
**Cosa:** nei `.razor` bloccano `catch` vuoto, API vietate, SQL interpolato ed EF InMemory; `async void` blocca nei `.razor` e `.razor.cs`, anche per gli eventi .NET che impongono `void` (deroga `kit-allow: async-void`); `MarkupString` e `AddMarkupContent` danno un avviso; un `.razor` conta come codice e le chiavi dei `.resx` delle lingue si confrontano a fine risposta.
**Dove:** `plugins/kit/scripts/` (`guard-write.mjs`, `check-write.mjs`, `session-close.mjs`), `plugins/kit/tests/` (`patterns`, `practice`, `close`), `.claude/rules/` (`backend-regole.md`, `workflow.md`), `docs/mappa-kit.md`, copia del template.
**Verifica:** i test nuovi prima rossi (6 falliti), poi la suite completa verde.
**Note:** la regola è più severa. Non si vedono le lambda asincrone assegnate a un `Action`.

### Rilascio 3.14.0
**Modificato:** blocchi più severi: `gh api graphql` richiede la query scritta nel comando; `kit-progetti.json` non si scrive più da shell; i token JWT scritti su file da un comando sono bloccati, esclusi i `.md`.
**Sicurezza:** l'interruttore degli hook è solo dell'utente; `.gitignore` ignora `.env.*` tranne `.env.example` (nei progetti già avviati le due righe si aggiungono a mano).

### Correzioni di sicurezza degli hook
**Perché:** alcuni divieti scritti nelle regole non erano applicati dagli hook.
**Cosa:** l'interruttore degli hook è solo dell'utente, anche per scrittura di file e comandi (compresi `KIT_HOOKS` con altre maiuscole, modifiche a file CRLF e le forme di `claude plugin` con opzioni, `--all`, `rm` e `marketplace remove`); un `Edit` di un file di configurazione il cui `old_string` non si trova è bloccato; `gh api graphql` è bloccato se la query non è leggibile dal comando (file, stdin, variabile); i token JWT scritti su file da un comando sono bloccati (esclusi i `.md`); `.gitignore` ignora `.env.*`, tranne `.env.example`.
**Dove:** `plugins/kit/scripts/` (`lib/autoprotezione.mjs`, `guard-write.mjs`, `guard-commands.mjs`, `lib/blocchi.mjs`, `lib/interruttore.mjs`), `plugins/kit/tests/autoprotezione.test.mjs`, `.gitignore` e copia del template, `docs/plugin.md`.
**Verifica:** `node --test "plugins/kit/tests/*.test.mjs"`: 548/548; `node --test _template/ci/*.test.mjs`: 4/4.
**Note:** un progetto già avviato ha il suo `.gitignore`: le due righe vanno aggiunte a mano.

## 2026-12-22

### Rilascio 3.13.0
**Aggiunto:** supporto ai frontend Blazor: modulo `blazor.md` (1.1), caricato sui file `.razor` e copiato con `copia --blazor`; skill `blazor-wrapper-component`, `blazor-bunit-test` e `blazor-playwright-test`; sezione 3.12.0 nella guida di migrazione.
**Modificato:** la scelta Blazor in fase di avvio porta a `blazor.md`; `/kit:regole` e `/kit:avvia-progetto` usano `--blazor`; `/kit:verifica` esegue i controlli .NET anche sui file `.razor`. Nessun intervento richiesto a chi aggiorna.

### Regole Blazor: documentazione
**Perché:** modulo e guide Blazor vanno descritti dove il kit elenca regole e skill (issue #338, passo #342).
**Cosa:** `blazor.md` e le tre guide nei README, nel riepilogo delle skill, nella mappa del kit e nella guida all’uso; nella wiki (repository a parte) `contenuto.md` e `plugin.md`.
**Dove:** `README.md`, `README.it.md`, `docs/skill.md`, `docs/mappa-kit.md`, `docs/uso.md`.
**Verifica:** `node --test "plugins/kit/tests/*.test.mjs"`: 506/506; `node --test _template/ci/*.test.mjs`: 4/4; wiki, `npm run typecheck` e `npm run build` senza errori.

### Regole Blazor: tre skill del plugin
**Perché:** `blazor.md` dice cosa è obbligatorio; il come serviva in skill riusabili (issue #338, passo #341).
**Cosa:** `blazor-wrapper-component`, `blazor-bunit-test` e `blazor-playwright-test`, attivabili da Claude e con la descrizione limitata ai progetti Blazor; derivano da esempi verificati su una libreria di componenti, senza i nomi di quel progetto.
**Dove:** `plugins/kit/skills/`, `plugins/kit/tests/skills-layout.test.mjs` (19 skill).
**Verifica:** `node --test "plugins/kit/tests/*.test.mjs"`: 506/506.
**Note:** le skill non sono state provate con il confronto con e senza (`manutenzione-kit.md`).

### Regole Blazor: avvio dei progetti e rimandi
**Perché:** la procedura di avvio diceva ancora che per Blazor non ci sono regole (issue #338, passo #340).
**Cosa:** la scelta Blazor porta a `blazor.md`; `/kit:regole` e `/kit:avvia-progetto` usano `--blazor`; `/kit:verifica` esegue i controlli .NET anche sui file `.razor`; rimandi a Blazor in `contratto.md`, `qualita.md` (1.8, anche nella versione breve), `security.md` (3.5) e `CLAUDE.md`.
**Dove:** `_template/avvio-progetto.md`, `.claude/rules/`, `_template/rules-standard/qualita.md`, skill `regole`, `avvia-progetto` e `verifica`, `plugins/kit/tests/refs.test.mjs` e copia del template nel plugin.
**Verifica:** `node --test "plugins/kit/tests/*.test.mjs"`: 505/505; `node --test _template/ci/*.test.mjs`: 4/4.

### Regole Blazor: modulo blazor.md
**Perché:** il kit copriva solo i frontend Angular (issue #338, passo #339).
**Cosa:** nuovo modulo `blazor.md` (1.1), caricato sui file `.razor`; `copia --blazor` lo mette in `.claude/rules/` in ogni profilo; senza l’opzione non si copia e la sincronizzazione lo considera solo nei progetti che lo hanno già.
**Dove:** `.claude/rules/blazor.md`, `_template/moduli.json`, `plugins/kit/scripts/` (`regole.mjs`, `lib/layout.mjs`, `lib/sync.mjs`), test e copia del template nel plugin.
**Verifica:** `node --test "plugins/kit/tests/*.test.mjs"`: 505/505.

## 2026-12-21

### Documentazione: guida di migrazione alla 3.12.0
**Perché:** la 3.12.0 cambia il comportamento nei progetti `mini`, e la guida di migrazione non lo diceva (issue #335, passo #336).
**Cosa:** nuova sezione 3.12.0 in `docs/migrazione.md`; nella wiki (repository a parte) i paragrafi delle versioni 3.11.0 e 3.12.0 in `plugin.md`.
**Dove:** `docs/migrazione.md`.
**Verifica:** `node --test "plugins/kit/tests/*.test.mjs"`: 504/504; `node --test _template/ci/*.test.mjs`: 4/4; wiki, `npm run typecheck` e `npm run build` senza errori.

### Rilascio 3.12.0
**Aggiunto:** ciclo di lavoro «Ragiona, Pianifica, Esegui, Controlla» in `core.md` (4.11), valido in ogni profilo per le richieste che modificano il progetto (escluso il tipo solo Git); ADR 0016; descrizione nei due README e in `docs/funzionamento.md`.
**Modificato:** regole più severe, senza interventi sui file: il lavoro non piccolo si pianifica con issue padre e sub-issue (o file locale) anche nel profilo `mini`; `prompt-start` richiama il piano in ogni profilo; con il «via libera per tutto il piano» i test rossi fermano al terzo tentativo, non al primo; soglia di peso del profilo `mini` da 19000 a 20500 caratteri.
**Corretto:** il test dei rimandi falliva in locale sui file ignorati da git (issue #331).

### Ciclo di lavoro: README, funzionamento e wiki
**Perché:** chi usa il kit deve trovare il ciclo di lavoro nella documentazione (issue #325, passo 5: #330).
**Cosa:** nuova sezione nei due README e in `docs/funzionamento.md`; nella wiki (repository a parte) `funzionamento.md`, `intro.md` e `plugin.md` di `claude-config`.
**Dove:** `README.md`, `README.it.md`, `docs/funzionamento.md`.
**Verifica:** `node --test "plugins/kit/tests/*.test.mjs"`: 504/504; `node --test _template/ci/*.test.mjs`: 4/4; wiki, `npm run typecheck` e `npm run build` senza errori.
**Note:** la wiki non è committata e va pubblicata dopo il rilascio.

### Ciclo di lavoro: ADR 0016 e correzione del promemoria nel mini
**Perché:** la decisione andava registrata (issue #325, passo 4: #329). Il passo 3 aveva esteso al `mini` anche il richiamo alle issue per i problemi, che l'ADR 0001 prevede da `standard`.
**Cosa:** nuovo ADR 0016; l'ADR 0001 vi rimanda per la riga sul piano. `prompt-start.mjs` separa le due parti del promemoria: il piano in ogni profilo, le issue per i problemi da `standard`.
**Dove:** `docs/adr/0016-ciclo-di-lavoro.md`, `docs/adr/0001-profili.md`, `plugins/kit/scripts/prompt-start.mjs`, `plugins/kit/tests/prompt-start.test.mjs`, `docs/mappa-kit.md`, `docs/plugin.md`.
**Verifica:** il test nuovo falliva prima della correzione; dopo, `node --test "plugins/kit/tests/*.test.mjs"`: 504/504; `node --test _template/ci/*.test.mjs`: 4/4.

### Ciclo di lavoro: richiamo del piano anche nel profilo mini
**Perché:** l'hook di inizio messaggio non richiamava piano e issue nel profilo `mini`, in contrasto con il ciclo di `core.md` (issue #325, passo 3: #328).
**Cosa:** `prompt-start.mjs` aggiunge il promemoria del piano in ogni progetto con le regole del kit; test e documentazione allineati.
**Dove:** `plugins/kit/scripts/prompt-start.mjs`, `plugins/kit/tests/prompt-start.test.mjs`, `docs/mappa-kit.md`, `docs/plugin.md`.
**Verifica:** il test nuovo falliva prima della modifica; dopo, `node --test "plugins/kit/tests/*.test.mjs"`: 503/503 (un test in meno: i due sul profilo sono uniti); `node --test _template/ci/*.test.mjs`: 4/4.
**Note:** l'hook installato si aggiorna con il plugin; non provato in una sessione reale.

### Ciclo di lavoro: rimandi in workflow.md e lavoro.md
**Perché:** le regole sul piano e sui tentativi falliti non richiamavano il ciclo di `core.md`, e nel profilo `mini` non dicevano che il §6.15 vale comunque (issue #325, passo 2: #327).
**Cosa:** `workflow.md` (1.6, anche la versione breve) indica il §6.15 come fase «Pianifica» in ogni profilo; `lavoro.md` (1.11) collega la soglia dei tre tentativi al ciclo.
**Dove:** `.claude/rules/workflow.md`, `_template/rules-standard/workflow.md`, `.claude/rules/lavoro.md`, copia del template.
**Verifica:** `node --test "plugins/kit/tests/*.test.mjs"`: 504/504; `node --test _template/ci/*.test.mjs`: 4/4.
**Note:** per scelta dell'utente il limite dei tre tentativi vale anche con il «via libera»: il §6.15d non fa più fermare al primo test rosso.

### Test dei rimandi: esclusi i file ignorati da git
**Perché:** il test falliva in locale su appunti in `docs/devto/`, ignorati da git e assenti in CI (issue #331).
**Cosa:** la scansione di rimandi, link e percorsi salta i file ignorati da git (`git check-ignore`); nuovo test sull'esclusione. Allineato anche il valore della soglia `mini` nel test di `diagnosi`.
**Dove:** `plugins/kit/tests/refs.test.mjs`, `plugins/kit/tests/diagnosi.test.mjs`.
**Verifica:** `node --test "plugins/kit/tests/*.test.mjs"`: 504/504 (prima della modifica il test dei rimandi falliva).

### Ciclo di lavoro in core.md
**Perché:** le fasi di ragionamento, piano, esecuzione e controllo erano sparse in più file e nel profilo `mini` il piano non era caricato (issue #325, passo 1: #326).
**Cosa:** nuova sezione «Ciclo di lavoro» in `core.md` (versione 4.11): vale per ogni richiesta che modifica il progetto, in forma ridotta per le modifiche piccole; il lavoro non piccolo si pianifica allo stesso modo in tutti i profili. Soglia di peso del profilo `mini` alzata da 19000 a 20500 caratteri, per scelta dell'utente.
**Dove:** `.claude/rules/core.md`, `plugins/kit/template/.claude/rules/core.md`, `plugins/kit/scripts/lib/misura.mjs`.
**Verifica:** `node --test "plugins/kit/tests/*.test.mjs"`: 504/504; `node --test _template/ci/*.test.mjs`: 4/4.
**Note:** hook `prompt-start`, rimandi, ADR e README sono nei passi successivi. Non provato in una sessione reale.

## 2026-12-18

### Rilascio 3.11.0
**Aggiunto:** skill `/kit:pr` (`develop | main [sorgente] | pulizia`), che unisce `pr-develop` e `pr-main`; skill `/kit:consegna` (lancio manuale): dal lavoro finito al rilascio con una sola conferma, build, commit, PR verso `develop`, PR verso `main`, tag, release, pulizia, allineamento e chiusura delle issue, con i merge sempre all'utente; hook `approve-cleanup`, che approva la cancellazione di un branch di lavoro solo se `gh` mostra una PR mergiata e nessun commit successivo, altrimenti chiede (otto hook in tutto); `docs/permessi.md` con le 46 regole di permesso da mettere nelle impostazioni utente; sezione «Comandi a lancio manuale» in `git-pr-rilascio.md`.
**Modificato:** `pr-develop` e `pr-main` non esistono più, sostituite da `/kit:pr`; `/kit:commit-passo` e `/kit:rilascio` rimandano alle skill nuove; messaggi di `guard-commands`, regole, template, `docs/skill.md`, mappa, README e documentazione del plugin allineati.
**Corretto:** `/kit:rilascio` leggeva come ultimo tag `v1.11.0` invece di `3.10.0`, perché i vecchi tag con `v` si ordinavano per primi: ora il filtro prende solo i tag `X.Y.Z` (issue #320).
**Sicurezza:** nessuna modifica alle regole di sicurezza. L'hook `approve-cleanup` è fail-closed: nel dubbio chiede e non nega mai. Non provati in una sessione reale: le skill `pr` e `consegna`, l'hook e le regole di permesso (decisione dell'utente: eventuali problemi diventano issue dedicate).

### Permessi: tag, push del tag e release senza seconda conferma
**Perché:** la conferma unica di `/kit:consegna` doveva bastare fino alla release, ma tag, push del tag e `gh release create` chiedevano ancora conferma a Claude Code (richiesta dell'utente).
**Cosa:** aggiunte 18 regole `permissions.allow` in `~/.claude/settings.json` (9 comandi, per `Bash` e `PowerShell`): `git tag -a *`, `git push origin 3.*` … `9.*` e `gh release create *`, per un totale di 46 regole. Restano esclusi `git tag -d` e il push con `--delete`.
**Dove:** `~/.claude/settings.json` (fuori dal repository), `docs/permessi.md`.
**Verifica:** JSON del file riletto e valido, 46 regole.
**Note:** il push del tag con versione maggiore di 9 chiede conferma finché non si aggiunge `10.*`. Le regole valgono anche fuori dalle skill. Non provato in una sessione reale; valgono dalla prossima sessione.

### Documentazione: /kit:pr, /kit:consegna, approve-cleanup e permessi
**Perché:** dopo l'unione di `pr-develop` e `pr-main`, la skill `consegna`, l'hook `approve-cleanup` e la pagina dei permessi, la mappa del kit, la descrizione del plugin e il README erano rimasti ai nomi e ai numeri precedenti (issue #312, passo 6: #318). Le regole e `docs/skill.md` erano già stati aggiornati nei passi 1-3.
**Cosa:** `docs/mappa-kit.md`: le due righe `pr-develop` e `pr-main` diventano `pr`, nuova riga `consegna`, l'unica skill lanciabile da Claude è `pr` con `develop`, nuova riga e sezione per l'hook `approve-cleanup` («approva o chiede», non blocca mai) e gli hook sono otto; `docs/plugin.md`: otto script, descrizione di `approve-cleanup` e rimando a `permessi.md`; `README.md`: frase su `/kit:consegna` e rimando ai permessi. I comandi restano sedici (due tolti, `pr` e `consegna` aggiunti), quindi `plugin.json` e `marketplace.json` non cambiano. Le voci storiche in `CHANGELOG.md` e `docs/changelog/` non si riscrivono.
**Dove:** `docs/mappa-kit.md`, `docs/plugin.md`, `README.md`.
**Verifica:** nessun riferimento residuo a `pr-develop` o `pr-main` in README, `docs/`, `docs/adr`, regole, template, skill e script (ricerca eseguita); `node --test "plugins/kit/tests/*.test.mjs"`: 503/503 passati, 0 falliti (compreso il test dei riferimenti e dei link); `node --test _template/ci/*.test.mjs`: 4/4; copia del template coincidente; `fonti.mjs`: nessuna fonte oltre i sei mesi.
**Note:** la wiki (passo 7) è un sito a parte e si aggiorna a parte. La descrizione di `consegna` e di `approve-cleanup` è quella del codice scritto in questa sessione, non provato in una sessione reale.

### Permessi: allowlist dei comandi del flusso di consegna nelle impostazioni utente
**Perché:** le conferme che restavano in `/kit:pr` e `/kit:consegna` vengono dai permessi di Claude Code, non dalle regole: il lancio della skill è già il via libera (issue #312, passo 5: #317). La documentazione non prevede che un plugin distribuisca regole di permesso, quindi vanno in un file di impostazioni. Decisione dell'utente il 2026-12-18: impostazioni utente (`~/.claude/settings.json`), con il compromesso che il push dei branch di lavoro è approvato anche fuori dalle skill.
**Cosa:** aggiunte 28 regole `permissions.allow` (14 comandi, per `Bash` e per `PowerShell`): `git fetch *`, `git switch develop`, `git switch main`, `git switch -c *`, `git pull --ff-only *`, `git push -u origin` su `feature/*`, `bugfix/*`, `release/*` e `hotfix/*`, `gh --version`, `gh auth status`, `gh pr list *`, `gh pr view *`, `gh pr create *`. Fuori di proposito: cancellazione di branch (la decide l'hook `approve-cleanup`), tag, push del tag, `gh release create` e `git switch` generico; con questa lista `/kit:consegna` chiede ancora conferma al tag e alla release. Nuova pagina `docs/permessi.md` (dove metterle, elenco, cosa resta fuori e perché, come annullare, cosa non è verificato); fonti e voci non verificate in `docs/fonti.md`.
**Dove:** `~/.claude/settings.json` (fuori dal repository; copia di sicurezza fatta prima della modifica), `docs/permessi.md`, `docs/fonti.md`.
**Verifica:** il file modificato è JSON valido, ha 28 regole (14 `Bash`, 14 `PowerShell`), il resto del contenuto è identico all'originale e nessuna regola riguarda cancellazione, tag, release o `--force` (il pattern `release/*` è il branch di lavoro); `node --test "plugins/kit/tests/*.test.mjs"`: 503/503 passati, 0 falliti; `node --test _template/ci/*.test.mjs`: 4/4; copia del template coincidente; `fonti.mjs`: nessuna fonte oltre i sei mesi. Il file è stato riletto prima della scrittura per escludere modifiche successive alla copia di sicurezza.
**Note:** non provato in una sessione reale: l'effetto delle regole sulle conferme, la precedenza tra un `ask` di un hook e una regola `allow`, e se `*` copra anche `/` nei nomi dei branch sono annotati come non verificati in `docs/fonti.md`. Le impostazioni si rileggono all'avvio di una sessione: per la sessione in corso potrebbero non valere.

### rilascio: l'ultimo tag riportato ignora i tag con prefisso v
**Perché:** il passo 0 di `/kit:rilascio` riportava come ultimo tag `v1.11.0` invece di `3.10.0` (issue #320, trovata lavorando al piano #312).
**Cosa:** causa radice: `git tag --list --sort=-v:refname` ordina per versione anche i vecchi tag con `v`, e `v1.11.0` passa davanti a `3.10.0`. Il comando ora filtra i tag di rilascio, `X.Y.Z` senza `v` (`git tag --list '[0-9]*.[0-9]*.[0-9]*' --sort=-v:refname`), come già fa `/kit:consegna`. Nuovo test che fissa il filtro in `rilascio` e in `consegna`.
**Dove:** `plugins/kit/skills/rilascio/SKILL.md`, `plugins/kit/tests/skills-layout.test.mjs`.
**Verifica:** sul repository, il comando precedente dava `v1.11.0` e quello filtrato dà `3.10.0`; il test, sul testo già committato (comando non filtrato, nessun filtro), avrebbe fallito e ora passa.
**Note:** nessuna modifica al comportamento del tag: riguarda solo la riga informativa del passo 0.

### Hook approve-cleanup: la pulizia dei branch si approva solo con la PR mergiata
**Perché:** la cancellazione dei branch di lavoro chiedeva conferma a ogni comando, ma la regola «solo se la PR è `MERGED`» era scritta e nessun controllo la applicava (issue #312, passo 4: #316). Un'allowlist dei permessi sui comandi di cancellazione avrebbe tolto le conferme anche dove la PR non è mergiata, quindi serve un controllo che guardi lo stato reale.
**Cosa:** nuovo hook `PreToolUse` su Bash e PowerShell (`scripts/approve-cleanup.mjs`, logica in `scripts/lib/approva-pulizia.mjs`, registrato in `hooks/hooks.json` accanto a `guard-commands`). Riconosce solo un comando semplice, `git branch -d/-D` o `git push origin --delete` (anche `:branch`), su branch di lavoro (al più cinque), senza concatenazioni, virgolette, sostituzioni o opzioni globali; tutto il resto non riceve nessuna decisione. Per ogni branch chiede a `gh` le PR e risponde `allow` solo se esiste una PR `MERGED` verso `develop` o `main`, nessuna PR è aperta e il branch punta al commit della PR o a un suo antenato (un nome riusato dopo il merge, con commit nuovi, non si cancella da solo). Negli altri casi risponde `ask`, con il motivo: PR aperta o assente, `gh` non raggiungibile, branch non trovato, commit successivi. Non risponde mai `deny` e non sostituisce `guard-commands`: un blocco con uscita 2 vale come `deny`, che prevale su `allow`. Interruttore `KIT_HOOKS=off` rispettato. `pr` (passo 10c) dice di non aggirare una richiesta di conferma dell'hook. Fonte e parti non verificate in `docs/fonti.md`.
**Dove:** `plugins/kit/scripts/approve-cleanup.mjs`, `plugins/kit/scripts/lib/approva-pulizia.mjs`, `plugins/kit/hooks/hooks.json`, `plugins/kit/tests/approve-cleanup.test.mjs`, `plugins/kit/skills/pr/SKILL.md`, `docs/fonti.md`.
**Verifica:** `node --test "plugins/kit/tests/*.test.mjs"`: 502/502 passati, 0 falliti (17 nuovi: riconoscimento, decisione con `gh` simulato, script con stdin, registrazione); `node --test _template/ci/*.test.mjs`: 4/4; `node plugins/kit/scripts/fonti.mjs`: nessuna fonte oltre i sei mesi. Prova contro `gh` e git veri su un branch locale temporaneo con il nome della PR #309: `allow` con la punta uguale a quella della PR e con un antenato; `ask` con commit successivi, con un branch senza PR e con un branch inesistente; nessuna decisione per `main`.
**Note:** non provato in una sessione di Claude Code: l'effetto di `allow` sul prompt e di `ask` sull'allowlist non è verificato (la pagina dice che `allow` salta il prompt e che le regole `deny` e `ask` valgono comunque). Per lo stesso motivo la sua combinazione con un blocco di un altro hook si basa su «uscita 2 come `deny`» e su «`deny` prevale». La prova con `gh` ha scoperto che un `cwd` non valido (percorso POSIX di Git Bash passato a Node su Windows) fa rispondere `ask`: comportamento voluto, fail closed. Il passo 5 (#317) non deve mettere i comandi di cancellazione nell'allowlist.

### /kit:consegna: dal lavoro finito al rilascio in un solo percorso
**Perché:** il flusso build, commit, push, PR verso `develop`, PR verso `main`, tag, release e pulizia richiedeva sei skill lanciate a mano e una conferma a ogni comando (issue #312, passo 3: #315). Decisioni dell'utente il 2026-12-18: la PR parte a ogni consegna; il merge delle PR resta suo, sia su `develop` sia su `main`; una sola conferma quando serve un rilascio; opzione A per la sincronizzazione di `main` in `develop`, che con i merge commit serve a ogni ciclo (oggi `main` è avanti di 4 commit) e resta coperta dalla stessa conferma.
**Cosa:** nuova skill `plugins/kit/skills/consegna/SKILL.md`, a lancio manuale, con tredici passi e una tabella delle fasi letta da `git` e `gh`: a ogni rilancio riparte da dove si era fermata, perché le attese dei merge possono passare da una sessione a un'altra. Legge con `Read` i passi di `commit-passo` e `rilascio` (a lancio manuale, quindi non chiamabili con `Skill`) e chiama `/kit:pr` per `develop`, `main` e `pulizia`. La conferma unica propone la versione dai tipi dei commit dopo l'ultimo tag senza `v` e vale come sì per bump, push del branch `release/X.Y.Z`, tag, push del tag e GitHub release; il segno che c'è stata è una riga nella descrizione della PR verso `main`, senza la quale la skill non crea né tag né release. In `pr` l'eccezione per `consegna` al lancio, al passo 4 e al 10e (la sincronizzazione parte senza domanda); in `rilascio` una frase che dichiara la stessa eccezione. In `git-pr-rilascio.md` la regola «Conferma unica con `/kit:consegna`», la skill nell'elenco e nei «Comandi a lancio manuale»; riga breve nella versione `standard` del template; `docs/skill.md` con la riga nuova e il conteggio di sedici skill.
**Dove:** `plugins/kit/skills/consegna/SKILL.md`, `plugins/kit/skills/pr/SKILL.md`, `plugins/kit/skills/rilascio/SKILL.md`, `plugins/kit/tests/skills-layout.test.mjs`, `.claude/rules-optional/git-pr-rilascio.md`, `_template/rules-standard/git-flusso.md`, `docs/skill.md`, copia in `plugins/kit/template/`.
**Verifica:** `node --test "plugins/kit/tests/*.test.mjs"`: 485/485 passati, 0 falliti; `node --test _template/ci/*.test.mjs`: 4/4; `node plugins/kit/scripts/template-incluso.mjs --verifica`: la copia coincide; `node plugins/kit/scripts/misura.mjs`: sempre caricato `standard` 37.919 caratteri (era 37.738, soglia 41.500, per la riga nuova del template) e `strutturato` 80.329.
**Note:** non provata in una sessione reale (`manutenzione-kit.md`, «Prova delle skill»): è una skill con più pressioni insieme e va provata prima del rilascio con scenari su un repository di prova, su richiesta dell'utente. Il test controlla il testo, non il comportamento. I permessi per togliere le conferme sui comandi `git` e `gh` sono il passo 5 (#317), l'hook di cancellazione dei branch il passo 4 (#316): finché non ci sono, la skill funziona ma Claude Code chiede ancora conferma a quei comandi.

### /kit:pr: unione di pr-develop e pr-main in una sola skill
**Perché:** le due skill ripetevano parola per parola due passi (prerequisito `gh`, riga del `CLAUDE.md`) e gran parte di stato, titolo, esecuzione e chiusura, con un test dedicato a tenere allineate le copie (issue #312, passi 1 e 2: #313 e #314). Decisione dell'utente il 2026-12-18: `/kit:pr` può essere lanciata da Claude solo con `develop` e dopo il sì dell'utente (come faceva `pr-develop`); `main` e `pulizia` solo se l'utente digita il comando. L'utente ha chiesto anche un promemoria dei comandi a lancio manuale.
**Cosa:** nuova skill `plugins/kit/skills/pr/SKILL.md` con argomento `develop`, `main [branch-sorgente]` o `pulizia`: preflight comune scritto una volta (passi 0-3, 5-9), controllo «principale avanti» solo con `main` (passo 4), pulizia e allineamento solo con `pulizia` (passo 10). Rimosse `pr-develop` e `pr-main` (le skill passano da sedici a quindici, tornano sedici con `/kit:consegna`). Nuova sezione «Comandi a lancio manuale» in `git-pr-rilascio.md` (elenco e quando Claude li ricorda); la chiusura di `/kit:pr` e il passo 10 di `commit-passo` ricordano `/kit:pr main` e `/kit:pr pulizia`. Riferimenti aggiornati in `git-flusso.md`, nella versione `standard` del template, in `manutenzione-kit.md`, in `commit-passo` e in `docs/skill.md`; messaggi di `guard-commands.mjs`; test `skills-sync` e `skills-layout` riscritti sul modello a una skill.
**Dove:** `plugins/kit/skills/pr/SKILL.md`, `plugins/kit/skills/commit-passo/SKILL.md`, `plugins/kit/scripts/guard-commands.mjs`, `plugins/kit/tests/skills-sync.test.mjs`, `plugins/kit/tests/skills-layout.test.mjs`, `.claude/rules/git-flusso.md`, `.claude/rules/manutenzione-kit.md`, `.claude/rules-optional/git-pr-rilascio.md`, `_template/rules-standard/git-flusso.md`, `docs/skill.md`, copia in `plugins/kit/template/`.
**Verifica:** `node --test "plugins/kit/tests/*.test.mjs"`: 483/483 passati, 0 falliti; `node --test _template/ci/*.test.mjs`: 4/4; `node plugins/kit/scripts/template-incluso.mjs --verifica`: la copia coincide; `node plugins/kit/scripts/misura.mjs`: sempre caricato `standard` 37.738 (era 37.775) e `strutturato` 80.329 (era 80.375) caratteri.
**Note:** non provata in una sessione reale (`manutenzione-kit.md`, «Prova delle skill»): `/kit:pr` in tre modi è da provare prima del rilascio, su richiesta dell'utente. I passi 1 e 2 del piano sono nello stesso commit perché `refs.test.mjs` fa fallire la suite finché le regole citano le skill vecchie. `docs/mappa-kit.md`, README e wiki restano ai passi 6 e 7.

### Rilascio 3.10.0
**Aggiunto:** template incluso nel plugin (`plugins/kit/template/`, `scripts/template-incluso.mjs` con `--verifica`): `/kit:regole` e `/kit:avvia-progetto` funzionano dopo l'installazione dal marketplace, senza clone né `KIT_CONFIG_TEMPLATE_DIR`; comandi `/kit:stato`, `/kit:segnala` (con redazione di percorsi, utente ed email) e `/kit:eject` (sedici comandi in tutto); riga «Peso delle regole» in `/kit:diagnosi`; modalità solo avvisi degli hook (`KIT_HOOKS=avvisi`), misura dei tempi e alternative nei messaggi di blocco; «Scheda di avvio» di otto campi in testa al `CLAUDE.md` modello; ADR 0015; SECURITY.md, CONTRIBUTING.md e modelli di issue e PR; README e guida di installazione in inglese e in italiano; test del plugin su Linux, Windows e macOS in CI; sette temi frontend in `/kit:revisione`.
**Modificato:** il profilo `standard` è consigliato per i progetti nuovi (resta `strutturato` per chi non dichiara nulla); `security-avanzata.md` (v2.9) si carica solo sui file pertinenti (`paths:`): regole sempre caricate da 48.958 a 37.775 caratteri in `standard` e da 91.558 a 80.375 in `strutturato`, con soglie di `misura.mjs` riallineate; `manutenzione-kit.md` v1.3 con l'obbligo di rigenerare la copia del template; Gitleaks tolto dalle regole; fonti riverificate il 2026-12-18.
**Corretto:** nessuna correzione.
**Sicurezza:** nessuna modifica alle regole di sicurezza. `/kit:segnala` non include dati personali nel testo da allegare. Non provati: l'installazione pulita da marketplace su una macchina senza il repository (a cura dell'utente dopo il rilascio) e le skill nuove in una sessione reale.

### Template incluso nel plugin: nessun clone né variabile per installare
**Perché:** chi installa il plugin dal marketplace non ha il repository, e senza `KIT_CONFIG_TEMPLATE_DIR` `/kit:regole`, `/kit:avvia-progetto` e la sincronizzazione non funzionavano (issue #259, passo A3; padre #257). Fattibilità verificata il 2026-12-18 sulla documentazione di Claude Code (`plugins-reference`, `plugin-marketplaces`, `plugins/loading`): nella cache si copia solo la cartella del plugin, quindi i file fuori da `plugins/kit` non arrivano; dentro la cartella si può mettere qualunque file e gli script lo leggono dal proprio percorso; nessun limite di dimensione trovato, nessuna regola sui dotfile. Strategia scelta dall'utente: copia committata e controllata a ogni modifica.
**Cosa:** copia del template in `plugins/kit/template/` (moduli di `.claude/rules` e `rules-optional` senza quelli `soloTemplate`, `_template/`, `CLAUDE.md` modello, file di root: 46 file, circa 530 KB). `templateDir()` usa `KIT_CONFIG_TEMPLATE_DIR` se impostata e altrimenti la copia inclusa; `regole.mjs` non richiede più `--template`; `/kit:diagnosi` mostra «Template: incluso nel plugin». Nuovo `scripts/template-incluso.mjs` (rigenera, o con `--verifica` elenca le differenze) e test che fallisce se la copia non coincide con l'originale. Aggiornati README, `docs/installazione*`, `docs/uso.md`, `docs/plugin.md`, `CONTRIBUTING.md`, le skill `regole` e `avvia-progetto` e la regola `manutenzione-kit.md` (v1.3).
**Dove:** `plugins/kit/template/`, `plugins/kit/scripts/lib/template-incluso.mjs`, `plugins/kit/scripts/template-incluso.mjs`, `plugins/kit/scripts/lib/template.mjs`, `plugins/kit/scripts/lib/diagnosi.mjs`, `plugins/kit/scripts/regole.mjs`, test `template-incluso`, `diagnosi`, `eject`, `rules-watch`, `session-start`.
**Verifica:** `node --test "plugins/kit/tests/*.test.mjs" _template/ci/*.test.mjs`: 486/486 passati, 0 falliti; `node plugins/kit/scripts/template-incluso.mjs --verifica`: la copia coincide con l'originale; `node plugins/kit/scripts/diagnosi.mjs` senza variabile: «Template: incluso nel plugin».
**Note:** non provata l'installazione pulita da marketplace su una macchina senza il repository (previsto dalla issue): la prova è del solo utente. L'avviso di versione del plugin resta legato alla variabile, perché la copia inclusa non ha il manifest del plugin con cui confrontare. Chi modifica regole deve rigenerare la copia: la CI lo impone con il test.

### Dieta delle regole: security-avanzata si carica solo sui file pertinenti
**Perché:** i moduli sempre caricati pesavano 48.958 caratteri in `standard` (soglia 49.000) e 91.558 in `strutturato` (soglia 93.000): al limite, e ogni aggiunta andava compensata (issue #261; padre #257). Scelta dell'utente: partire da `security-avanzata.md`, 11.183 caratteri.
**Cosa:** `security-avanzata.md` (v2.9) ha ora `paths:` e si carica quando si toccano file backend .NET, `package.json` e lock file, `.github/**`, Dockerfile e compose, `docs/dati-personali.md`; per pianificare si legge con `Read` (`core.md` §6, «Pianificare con le regole»). Il peso sempre caricato scende da 48.958 a 37.775 caratteri in `standard` e da 91.558 a 80.375 in `strutturato` (circa 2.800 token in meno); il peso con `paths:` sale a 160.008. Soglie di `misura.mjs` riallineate al peso nuovo più il 10% (standard 41.500, strutturato 88.500, con `paths:` 176.000; il mini non cambia): il test `misura.test.mjs`, già nella CI del plugin, resta il controllo di budget. Aggiornati `CLAUDE.md`, `avvio-progetto.md` e `docs/mappa-kit.md`.
**Dove:** `.claude/rules/security-avanzata.md`, `plugins/kit/scripts/lib/misura.mjs`, `plugins/kit/tests/diagnosi.test.mjs`, `CLAUDE.md`, `_template/avvio-progetto.md`, `docs/mappa-kit.md`.
**Verifica:** `node --test "plugins/kit/tests/*.test.mjs" _template/ci/*.test.mjs`: 473/473 passati, 0 falliti; `node plugins/kit/scripts/misura.mjs` rieseguito: standard 37.775, strutturato 80.375 caratteri sempre caricati.
**Note:** con i `paths:` il modulo non è in contesto quando si lavora solo su file non elencati (per esempio in un progetto solo frontend senza `package.json` toccato): per quei casi vale l'obbligo di leggerlo prima di pianificare. Non provato con una sessione reale: il caricamento per `paths:` è quello di Claude Code, già usato dagli altri moduli. Regola nuova di caricamento, non nuova severità: MINOR.

### Scheda di avvio in testa al CLAUDE.md modello
**Perché:** il `CLAUDE.md` modello ha 92 campi e circa 20 KB, e chi lo copia non sa da dove cominciare (issue #261; padre #257). Opzione scelta dall'utente: una scheda di otto campi, senza spostare nulla.
**Cosa:** nuova sezione «Scheda di avvio» prima della «Regola inviolabile»: elenca gli otto campi da compilare subito (Profilo, Scopo, Tipo, Stato, Architettura backend, Database, comandi di build e di test, Branch principale) e dice che ogni altro campo «chiesto, non presunto» resta a segnaposto finché non serve, quando Claude lo chiede una domanda alla volta. La scheda rimanda ai campi esistenti e non ne crea di nuovi, quindi il campo «Profilo» resta uno solo.
**Dove:** `CLAUDE.md`, `plugins/kit/tests/claude-md.test.mjs`.
**Verifica:** `node --test "plugins/kit/tests/*.test.mjs" _template/ci/*.test.mjs`: 473/473 passati, 0 falliti.
**Note:** restano da fare, nella #261, la dieta delle regole (spostare in `paths:` o `rules-optional` ciò che serve di rado, con controllo di budget in CI). Il `CLAUDE.md` non fa parte delle regole misurate da `misura.mjs`.

### Profilo `standard` consigliato per i progetti nuovi
**Perché:** chi scarica il kit per un progetto nuovo si trovava `strutturato` come default, il profilo più pesante (circa 91.500 caratteri di regole sempre caricate contro 49.000 dello `standard`) (issue #261; padre #257). Decisione dell'utente, registrata nell'ADR 0015.
**Cosa:** la domanda sul profilo (`avvio-progetto.md`, `/kit:regole`) propone `standard` come consigliato, con `strutturato` indicato per i progetti già avviati o con ASVS, threat model e alert; la scelta resta dell'utente. Il segnaposto del `CLAUDE.md` modello diventa `[standard (consigliato per i progetti nuovi) | strutturato | mini]`; `regole.mjs` riconosce anche il segnaposto precedente. Un progetto senza riga «Profilo» vale ancora `strutturato` e nessun progetto esistente cambia.
**Dove:** `docs/adr/0015-profilo-consigliato-per-i-progetti-nuovi.md`, `CLAUDE.md`, `_template/avvio-progetto.md`, `plugins/kit/skills/regole/SKILL.md`, `plugins/kit/scripts/regole.mjs`, `plugins/kit/tests/regole.test.mjs`.
**Verifica:** `node --test "plugins/kit/tests/*.test.mjs" _template/ci/*.test.mjs`: 470/470 passati, 0 falliti.
**Note:** è una delle tre parti della #261; restano da fare la scheda breve in testa al `CLAUDE.md` modello e la dieta delle regole (spostare in `paths:` o `rules-optional` ciò che serve di rado, con controllo di budget in CI). Per una regola nuova o più severa serve la voce MINOR; qui cambia solo il consiglio, quindi non richiede interventi di chi usa il kit.

### Peso delle regole in /kit:diagnosi
**Perché:** chi adotta il kit non vedeva quanto contesto le regole occupano in ogni sessione, né se aveva superato il limite oltre cui conviene alleggerirle (issue #299; padre #264, nonno #257).
**Cosa:** nuova riga «Peso delle regole» nella diagnosi: caratteri e token stimati (caratteri / 4) delle regole sempre caricate e di quelle con `paths:` del progetto, con la soglia del suo profilo (le stesse di `misura.mjs`); sopra soglia è un avviso con il rimedio (spostare moduli in `.claude/rules-optional`). Il conteggio normalizza i fine riga come `misura.mjs`.
**Dove:** `plugins/kit/scripts/lib/diagnosi.mjs` (`controlloPeso`, `moduli`), `plugins/kit/tests/diagnosi.test.mjs`; `docs/skill.md`, `docs/plugin.md`.
**Verifica:** `node --test "plugins/kit/tests/*.test.mjs"`: 466/466 passati, 0 falliti; `node plugins/kit/scripts/diagnosi.mjs` eseguito sul repository.
**Note:** le soglie sono quelle del caso più pesante del profilo, quindi un avviso non è un errore del progetto: nel repository del template la diagnosi segnala le regole con `paths:` a 151768 caratteri contro la soglia 149000.

### Nuovo comando /kit:eject
**Perché:** non c'era un modo guidato per togliere il kit da un progetto: i moduli copiati e la voce in `kit-progetti.json` andavano cercati a mano (issue #298; padre #264, nonno #257). Perimetro scelto dall'utente: solo i moduli del kit.
**Cosa:** skill che elenca (script in sola lettura) i moduli di `.claude/rules`, `.claude/rules-optional` e `dettaglio` identici al template (versione completa o breve, senza distinguere i fine riga) e la voce del progetto, poi, dopo una sola domanda, li cancella per nome con `--applica`. Restano `CLAUDE.md`, la CI, le regole proprie e i moduli modificati dal progetto, che si elencano con il motivo. Cancella solo dentro `.claude/` e toglie le cartelle rimaste vuote; non committa.
**Dove:** `plugins/kit/skills/eject/SKILL.md`, `plugins/kit/scripts/eject.mjs`, `plugins/kit/scripts/lib/eject.mjs`, `plugins/kit/tests/eject.test.mjs`, conteggio in `skills-layout.test.mjs`; `docs/skill.md`, `README.md`, `README.it.md`, descrizioni di `plugin.json` e `marketplace.json` (da quindici a sedici comandi).
**Verifica:** `node --test "plugins/kit/tests/*.test.mjs"`: 461/461 passati, 0 falliti.
**Note:** lo script è stato provato solo in sola lettura sul repository del template (elenco di 26 file, `--applica` non lanciato lì) e con `--applica` in cartelle temporanee dei test. La skill non è stata provata in una sessione reale. Il hook `guard-commands` non interviene, perché la cancellazione la fa lo script e non un comando di Claude.

### Nuovo comando /kit:segnala
**Perché:** chi trova un problema nel kit non sapeva cosa allegare alla issue, e allegare l'output della diagnosi espone percorsi e nome utente (issue #297; padre #264, nonno #257).
**Cosa:** skill di sola lettura che stampa un testo da incollare in una issue: versione del plugin, Node, sistema, profilo, errori e avvisi della diagnosi, blocchi più frequenti degli hook. Percorsi del progetto, del template e della home, nome utente ed email sono sostituiti da segnaposto; i percorsi assoluti residui diventano `<percorso>`. Non invia nulla e non apre issue.
**Dove:** `plugins/kit/skills/segnala/SKILL.md`, `plugins/kit/scripts/segnala.mjs`, `plugins/kit/scripts/lib/segnala.mjs`, `plugins/kit/tests/segnala.test.mjs`, conteggio in `skills-layout.test.mjs`; `docs/skill.md`, `README.md`, `README.it.md`, descrizioni di `plugin.json` e `marketplace.json` (da quattordici a quindici comandi).
**Verifica:** `node --test "plugins/kit/tests/*.test.mjs"`: 452/452 passati, 0 falliti; `node plugins/kit/scripts/segnala.mjs` eseguito sul repository: nessun percorso né nome utente nel testo.
**Note:** il filtro dei dati personali copre percorsi, nome utente ed email; altri dati che l'utente scrive a mano nella descrizione restano suoi. Skill non provata con uno scenario in una sessione reale.

### Nuovo comando /kit:stato
**Perché:** per sapere a che punto è il progetto servivano più comandi (`git status`, `gh issue list`, il `CLAUDE.md`); la funzione era opt-in nella #264, richiesta dall'utente (issue #296; padre #264, nonno #257).
**Cosa:** skill di sola lettura che stampa profilo, branch (allineamento al remoto, file modificati), issue padre aperta con sub-issue chiuse e prossima sub-issue. Le issue si leggono solo se il `CLAUDE.md` dichiara la GitHub CLI; senza, indica il piano locale se esiste. Script deterministico, modello `haiku`.
**Dove:** `plugins/kit/skills/stato/SKILL.md`, `plugins/kit/scripts/stato.mjs`, `plugins/kit/scripts/lib/stato.mjs`, `plugins/kit/tests/stato.test.mjs`, conteggio in `skills-layout.test.mjs`; `docs/skill.md`, `README.md`, `README.it.md`, descrizioni di `plugin.json` e `marketplace.json` (da tredici a quattordici comandi).
**Verifica:** `node --test "plugins/kit/tests/*.test.mjs"`: 444/444 passati, 0 falliti; `node plugins/kit/scripts/stato.mjs` eseguito sul repository.
**Note:** la skill non è stata provata con uno scenario in una sessione reale (la prova delle skill è fuori dal perimetro scelto per la #264); lo script sì, sul repository stesso.

### Fonti riverificate: PrimeNG, OpenTelemetry, accessibilità, push
**Perché:** quattro gruppi di fonti erano «non verificato» in `docs/fonti.md` dopo la lettura del 2026-12-16 (issue #273; padre #257).
**Cosa:** lette il 2026-12-18 e registrate con la data: chiave del nonce CSP di PrimeNG (`csp: { nonce }`, dal ramo `master`), variabili OTLP, `Meter` e log di OpenTelemetry .NET, tecniche PDF (nota WCAG 2.0) ed Excel, costo di FCM, articolo WebKit su Web Push, README di `capacitor-updater` (MPL-2.0). Le righe che restano incomplete sono state ridotte a ciò che manca davvero: chiave nel pacchetto 22.1.6, `IncludeFormattedMessage` e `AddOtlpExporter`, PDF secondo WCAG 2.2 e RTL (CDK Bidi), APNs nativo e limiti delle PWA su iOS dopo il 2023, documentazione Capacitor (404). Nessuna regola è cambiata.
**Dove:** `docs/fonti.md`.
**Verifica:** `node plugins/kit/scripts/fonti.mjs`: nessuna fonte oltre i sei mesi. Le letture sono state fatte da subagent di sola lettura; le pagine non caricate (403, 404, rendering JavaScript) sono dichiarate come tali.
**Note:** i file di `superpowers` non letti per intero (`anthropic-best-practices.md` oltre le prime 150 righe, tre file sulla prova delle skill) non sono stati riletti: restano da fare, a parte, se servono. `capacitor-updater` ha licenza MPL-2.0: ammessa solo con l'approvazione dell'utente (`core.md` §3).

### Hook: modalità solo avvisi, misura dei tempi, messaggi di blocco
**Perché:** chi adotta il kit su un progetto esistente non aveva una via di mezzo tra blocchi attivi e hook spenti; i tempi degli hook non erano misurati; alcuni blocchi dicevano cosa è vietato ma non cosa fare al suo posto (issue #262; padre #257).
**Cosa:** `KIT_HOOKS=avvisi` (o `warn`) e `"hooks": "avvisi"` nella voce del progetto trasformano i blocchi di `guard-commands`, `guard-write` e `limit-one-question` in avvisi (exit 0, messaggio come contesto, esito `avviso` nel registro); `off` prevale. Nuovo `scripts/tempi.mjs` (micro-benchmark degli hook). Il messaggio di blocco di `guard-commands` ora indica l'alternativa per push forzato, reset, clean, scarto delle modifiche, stash, salto degli hook, `rm -rf`, merge su `main`/`develop`, cancellazione di branch e `git add -A`. `/kit:diagnosi` segnala la modalità.
**Dove:** `plugins/kit/scripts/lib/{interruttore,esito,diagnosi}.mjs`, `guard-commands.mjs`, `guard-write.mjs`, `limit-one-question.mjs`, `tempi.mjs`, test `interruttore`, `diagnosi` e `messaggi-blocco`; `docs/plugin.md`, `docs/mappa-kit.md`.
**Verifica:** `node --test "plugins/kit/tests/*.test.mjs" _template/ci/*.test.mjs`: 436/436 passati, 0 falliti; `node plugins/kit/scripts/tempi.mjs 15` eseguito e riportato qui sotto.
**Note:** tempi misurati (Windows 11, Node 24.22.1, 15 esecuzioni): avvio di Node a vuoto 585 ms, hook +15-62 ms: il costo è l'avvio del processo, nessuna ottimizzazione necessaria negli script. La causa dei 585 ms non è verificata.

### Descrizione del marketplace e del plugin in inglese
**Perché:** la descrizione era in italiano e non diceva a chi non conosce il kit cosa fa (issue #258, passo #288; padre #257).
**Cosa:** testo inglese per il marketplace e per il plugin `kit`: regole applicate da hook, tredici comandi `/kit:...`, uso con qualsiasi stack, regole e messaggi in italiano.
**Dove:** `.claude-plugin/marketplace.json`, `plugins/kit/.claude-plugin/plugin.json`.
**Verifica:** i due JSON si leggono con `JSON.parse`; `node --test "plugins/kit/tests/*.test.mjs"`: 413/413 passati, 0 falliti. Il numero tredici corrisponde alle cartelle in `plugins/kit/skills`.

### SECURITY.md, CONTRIBUTING.md e modelli di issue e PR
**Perché:** un utente esterno non sapeva come segnalare una falla né come contribuire (issue #258, passo #287; padre #257).
**Cosa:** `SECURITY.md` (reporting privato di GitHub, nessuna email; nessun tempo di risposta garantito, scelta dell'utente), `CONTRIBUTING.md` (git flow, Conventional Commits, test, PR verso `develop`), modelli di issue (bug, idea, collegamento alla segnalazione privata) e modello di PR; tutti bilingui IT+EN.
**Dove:** `SECURITY.md`, `CONTRIBUTING.md`, `.github/ISSUE_TEMPLATE/{bug,feature}.yml`, `.github/ISSUE_TEMPLATE/config.yml`, `.github/pull_request_template.md`.
**Verifica:** i file YAML non contengono tabulazioni; la validazione dello schema dei modelli di GitHub non è stata eseguita (nessuno strumento disponibile in locale). Nessun file di codice toccato, quindi i test del plugin non sono stati rilanciati.
**Note:** il link di segnalazione privata funziona solo dopo che l'utente attiva «Private vulnerability reporting» nelle impostazioni del repository.

### Pagine «uso» e «funzionamento» della wiki portate in `docs/`
**Perché:** chi installa il kit dipendeva da una wiki servita solo in HTTP e fuori dal repository per capire quale caso è il suo e come lavora Claude (issue #258, passo #286; padre #257). Decisione dell'utente: solo `docs/`, niente GitHub Pages; pagine «essenziali» `uso` e `funzionamento`.
**Cosa:** `docs/uso.md` e `docs/funzionamento.md` (testo della wiki, senza intestazione Docusaurus, in italiano); i link interni puntano a `README.it.md` e `docs/installazione.it.md` al posto delle pagine della wiki che non sono state portate. I README rimandano alle due pagine locali; `homepage` di `plugin.json` ora è il repository su GitHub (HTTPS); il commento HTML nei README dice quali pagine sono nel repository e quali restano nella wiki.
**Dove:** `docs/uso.md`, `docs/funzionamento.md`, `README.md`, `README.it.md`, `plugins/kit/.claude-plugin/plugin.json`.
**Verifica:** i link relativi di README e `docs/` toccati sono tutti risolti (script locale); `plugin.json` è JSON valido; nessun percorso assoluto né dato personale nelle due pagine (`grep`); `node --test "plugins/kit/tests/*.test.mjs"`: 413/413 passati, 0 falliti.
**Note:** restano sulla wiki `intro`, `contenuto`, `plugin` e `manutenzione` (collegate dal README in HTTP) e la wiki non è stata modificata; il link a «Integrazione GitHub» di `docs/uso.md` ora punta a `git-flusso.md` e le ancore della wiki sul plugin sono state sostituite con `docs/installazione.it.md`.

### Sezione «cosa ottieni in 5 minuti» e ingresso «solo Git» nel README
**Perché:** il README spiegava come installare ma non cosa si ottiene, né che il kit si può usare anche fuori da .NET e Angular (issue #258, passo #285; padre #257).
**Cosa:** nuova sezione, in inglese e in italiano, con tre esempi reali (`git push --force` bloccato da `guard-commands`, `/kit:buongiorno`, `/kit:avvia-progetto`) e un sottoparagrafo sulla modalità «solo Git» come ingresso per altri stack, con i moduli che copia e il requisito del repository remoto.
**Dove:** `README.md`, `README.it.md`.
**Verifica:** il messaggio di blocco è l'output reale dell'hook (`guard-commands.mjs` lanciato su un `git push --force` simulato: uscita 2); il comportamento di `buongiorno` e `avvia-progetto` è riletto dai rispettivi `SKILL.md` e da `avvio-progetto.md`; `refs.test.mjs` e `sito.test.mjs`: 28/28; `git diff --check` pulito. La suite intera non è stata rieseguita: sono cambiati solo due file Markdown.
**Note:** gli esempi di `/kit:buongiorno` e `/kit:avvia-progetto` descrivono cosa fanno, non riportano un output registrato.

### README e guida di installazione in inglese e in italiano
**Perché:** chi non legge l'italiano non poteva usare il punto d'ingresso del kit (issue #258, passo #284; padre #257).
**Cosa:** `README.md` e `docs/installazione.md` ora in inglese, con nota che regole, messaggi del plugin e il resto di `docs/` sono in italiano; il testo italiano è in `README.it.md` e `docs/installazione.it.md`, con rimando reciproco tra le due lingue. I link di `docs/migrazione.md` e `docs/plugin.md` puntano alla guida italiana.
**Dove:** `README.md`, `README.it.md`, `docs/installazione.md`, `docs/installazione.it.md`, `docs/migrazione.md`, `docs/plugin.md`.
**Verifica:** `node --test "plugins/kit/tests/*.test.mjs"`: 413/413; `git diff --check` pulito; ancore e link relativi controllati con `grep`. La traduzione inglese non è stata riletta da un madrelingua.
**Note:** i link alla wiki (HTTP) restano: li sistema il passo #286. Il messaggio di `diagnosi.mjs` cita ancora «Cartella del template» (titolo italiano): il rimando è al percorso `docs/installazione.md`, ora in inglese.

### Test del plugin su Linux, Windows e macOS in CI
**Perché:** il kit è provato solo su Windows 11 e il `README.md` dichiara macOS e Linux «non provati»; il workflow `plugin-tests.yml` girava solo su `ubuntu-latest`.
**Cosa:** matrice `ubuntu-latest`, `windows-latest` e `macos-latest` con `fail-fast: false`, così l'esito di ogni sistema resta leggibile; il passo dei test usa `shell: bash` per espandere il glob allo stesso modo su tutti i sistemi.
**Dove:** `.github/workflows/plugin-tests.yml`. Issue #260 (parte di #257).
**Verifica:** non eseguito su GitHub e YAML non validato con un parser (Python non disponibile in locale); `git diff --check` pulito. L'esito della CI lo legge l'utente.
**Note:** la dichiarazione «macOS e Linux non provati» nel `README.md` resta invariata finché non ci sono esiti letti; copiare `ci.yml` e `pr-title.yml` nei progetti spetta all'utente.

## 2026-12-17

### Sette temi frontend in `/kit:revisione`, da Impeccable (Apache-2.0)
**Perché:** per il frontend il kit aveva solo accessibilità, colori e localizzazione: mancavano critica di design, rifinitura finale, casi limite, tipografia e layout, adattamento e testi dell'interfaccia. Impeccable ha procedure di revisione per tutti questi casi, con licenza Apache-2.0 compatibile con `core.md` §3.
**Cosa:** sette temi nuovi, in sola lettura: `critica-design` (da `critique.md` e `critique-rubric.md`), `audit-frontend` (`audit.md`), `rifinitura` (`polish.md`), `casi-limite` (`harden.md`), `tipografia-layout` (`typeset.md` e `layout.md`), `adattamento` (`adapt.md`), `testi-ui` (`clarify.md`). Testi tradotti in italiano, abbreviati e adattati ad Angular Material, ai token e ai breakpoint di `frontend.md` §3, alle chiavi di traduzione e alla scala di gravità di `lavoro.md`. Esclusi di proposito `overdrive`, `delight`, `bolder`, `live`, l'hook automatico e il rilevatore CLI. Attribuzione secondo Apache-2.0 §4: `NOTICE.md` (origine, commit `476a2f7f3`, versione 0.1.51, copyright Paul Bakaus, modifiche), copia della licenza in `LICENSES/Impeccable-Apache-2.0.txt`, indicazione dell'origine in testa a ogni tema, voce in `docs/fonti.md` (che ora rimanda al repository e non più al percorso del clone locale, anche per `superpowers`).
**Dove:** `plugins/kit/skills/revisione/SKILL.md` e `temi/` (sette file), `NOTICE.md`, `LICENSES/Impeccable-Apache-2.0.txt`, `docs/fonti.md`, `docs/skill.md`, `README.md` (sezione «Licenza e attribuzioni»). Issue #275.
**Verifica:** `node --test plugins/kit/tests/*.test.mjs`: 413/413; `git diff --check` pulito.
**Note:** i temi non sono stati provati con uno scenario su un'applicazione Angular (`manutenzione-kit.md`, «Prova delle skill»); i rimandi alle regole del kit sono stati controllati sul testo, uno ne è stato corretto. Il rilevatore CLI di Impeccable (63 regole, senza LLM) resta un possibile seguito, come dipendenza opzionale.

## 2026-12-16

### Gitleaks tolto dalle regole e fonti rilette
**Perché:** la lettura alla fonte ha mostrato che la Gitleaks-Action richiede, per i repository di un'organizzazione, una chiave di licenza da gestire, e che il CLI è «feature complete»; l'utente ha scelto di non avere strumenti con una licenza da gestire.
**Cosa:** `gitleaks` non è più citato come strumento: tolto dal secret scanning della CI e dal controllo opzionale sulle modifiche in stage. Il controllo dei segreti resta l'hook `guard-secrets` e la regola «se compare qualcosa che sembra un segreto, fermati». Riletti il 2026-12-16 zoneless in Angular, `toHaveScreenshot` di Playwright, CodeQL e gitleaks, annotati in `docs/fonti.md`.
**Dove:** `operativita.md` 1.7, `git-flusso.md` 1.7 (anche la versione breve in `_template/rules-standard/`), `_template/ci/ci.yml` e `release.yml` (commento), `plugins/kit/skills/commit-passo/SKILL.md`, `docs/fonti.md`. Issue #263.
**Verifica:** `node --test plugins/kit/tests/*.test.mjs`: 413/413; `git diff --check` pulito. Le sezioni «strutturato» sempre caricate scendono da 91.650 a 91.558 caratteri.
**Note:** CodeQL resta nelle regole con una nota di limite (solo repository pubblici o con licenza GitHub già in possesso; sui privati richiede GitHub Advanced Security). Riletti anche OpenTelemetry .NET, costi di iscrizione degli store, direttiva europea sull'accessibilità e la pagina di configurazione di PrimeNG, con i limiti annotati in `docs/fonti.md`. Restano non verificati la chiave del nonce in PrimeNG, i nomi delle variabili OTLP, i requisiti di accessibilità di PDF ed Excel, RTL e il costo delle notifiche push. I file di approfondimento di superpowers (versione 7.1.0) sono stati letti, tranne parte di `anthropic-best-practices.md` e dei tre file sulla prova delle skill.

### Promemoria sulle fonti con la lettura oltre i sei mesi
**Perché:** `manutenzione-kit.md` chiede di rileggere prima di un rilascio le fonti di `docs/fonti.md` con più di sei mesi, ma nessuno strumento le elencava: la scadenza dipendeva dalla memoria.
**Cosa:** `node plugins/kit/scripts/fonti.mjs` elenca le righe la cui data di lettura più recente ha più di sei mesi; a inizio di una sessione nuova, solo nel repository del kit, `session-start.mjs` mostra una riga di avviso. Le righe senza data (le «non verificato») non contano. Oggi nessuna fonte è scaduta: la prima scadenza è il 2027-04-25.
**Dove:** `plugins/kit/scripts/lib/fonti.mjs`, `plugins/kit/scripts/fonti.mjs`, `plugins/kit/scripts/session-start.mjs`, `plugins/kit/tests/fonti.test.mjs`, `docs/plugin.md`, `manutenzione-kit.md` 1.2. Issue #263.
**Verifica:** `node --test plugins/kit/tests/fonti.test.mjs`: 8/8 con date fisse; suite completa come da commento sulla issue.
**Note:** la data della riga è la più recente tra quelle che contiene, quindi una data di commit nella stessa riga non anticipa la scadenza. Restano da leggere alla fonte le righe «non verificato», in una sessione dedicata.

### Igiene del CHANGELOG: archivio a sette giorni, cifre dell'ADR 0001, tag storici
**Perché:** il `CHANGELOG.md` era arrivato a 175 KB e Claude lo rilegge a ogni step; la regola archiviava solo le voci più vecchie di un mese, quindi in due settimane di lavoro non toglieva nulla. Le cifre dell'ADR 0001 («105 KB») erano superate e il README non spiegava i tag `v1.x`.
**Cosa:** le voci più vecchie di sette giorni passano in `docs/changelog/AAAA-MM.md` (un file per mese), senza riscriverle; il `CHANGELOG.md` scende a circa 58 KB. Regola di archiviazione portata da un mese a sette giorni. Cifre dell'ADR 0001 aggiornate con la misura di `misura.mjs`. Nel README, nota sul formato `X.Y.Z` dei tag e sui tag storici.
**Dove:** `CHANGELOG.md`, `docs/changelog/2026-11.md` (voci del 17-28 novembre), `docs/changelog/2026-12.md` (nuovo, voci del 2, 3 e 5 dicembre), `documentazione.md` 1.6 e la sua versione breve in `_template/rules-standard/`, `docs/adr/0001-profili.md`, `README.md`. Issue #263.
**Verifica:** le 348 voci `###` prima e dopo sono le stesse (CHANGELOG più archivi); test del plugin e `git diff --check` come da commento sulla issue.
**Note:** restano nella #263 le fonti «non verificato» e il promemoria automatico per le fonti oltre i sei mesi.

### Rilascio 3.9.0
**Aggiunto:** regole per lo sviluppo mobile (`mobile.md` 1.1: scelta della tecnologia, store, aggiornamenti, offline, push e test); continuous delivery fino all'artefatto pubblicato (pipeline dal tag a immagine, SBOM, attestazione e bundle di migrazione, promozione per digest, feature flag), SLI/SLO, retention dei log applicativi e registro immagini come campi del `CLAUDE.md`, workflow di esempio `_template/ci/release.yml`; guida `docs/migrazione-primeng-material.md`; regole su GDPR operativo (destinatari esterni, consensi), politica di versionamento delle API e performance del frontend; regressione visiva opzionale, Storybook su proposta, accessibilità di PDF ed Excel, RTL e processo di traduzione.
**Modificato:** la libreria UI dei progetti nuovi è Angular Material con il CDK al posto di PrimeNG; i progetti esistenti restano su PrimeNG 21 finché non si concorda la migrazione; i progetti nuovi partono da .NET LTS; `.editorconfig` torna alle regole di stile precedenti; `pr-develop` con descrizione nello stile delle skill invocabili; versioni di `core.md` 4.10, `frontend.md` 1.24, `frontend-sicurezza-test.md` 1.4, `backend.md` 1.21, `operativita.md` 1.6 e `osservabilita.md` 1.5.
**Corretto:** nessuna correzione.
**Sicurezza:** nessuna modifica. Le regole mobile, frontend e Material sono state provate dall'utente su progetti reali, con esito positivo (2026-12-17); le fonti esterne restano «non verificato» in `docs/fonti.md`.

### Frontend: regressione visiva, Storybook, aggiornamento della libreria UI, accessibilità dei documenti, traduzione e RTL
**Perché:** cinque voci tolte dalla #213 restavano senza regola.
**Cosa:** regressione visiva opzionale con Playwright, baseline aggiornate solo su richiesta; Storybook e design system solo su proposta con più app o team; aggiornamento della libreria UI neutro rispetto a PrimeNG e Angular Material; dichiarazione di accessibilità solo per servizi pubblici e requisiti minimi per PDF ed Excel esportati; RTL solo con una lingua RTL supportata, pseudolocalizzazione in sviluppo e processo di traduzione chiesto all'utente.
**Dove:** `frontend.md` (1.23), `frontend-sicurezza-test.md` (1.3), `docs/fonti.md` (fonti «non verificato»). Issue #245.
**Verifica:** `node --test plugins/kit/tests/*.test.mjs`: 405/405; `git diff --check` pulito.
**Note:** le regole sono state provate dall'utente su un progetto reale, con esito positivo (2026-12-17); `frontend.md` e `frontend-sicurezza-test.md` saranno toccati anche dalla migrazione a Material (#250): attesi conflitti da risolvere.

### Sviluppo mobile: tecnologia, store, aggiornamenti, offline, push e test
**Perché:** `mobile.md` copriva solo la sicurezza (MASVS): mancavano scelta della tecnologia, pubblicazione e firma, aggiornamenti, offline, notifiche push e prove su dispositivo.
**Cosa:** sei sezioni nuove (versione 1.1): criteri di scelta senza decidere al posto dell'utente; account store a carico dell'utente e chiavi di firma fuori dal repository; versione minima supportata e backend rilasciato prima; offline con scritture idempotenti e conflitti decisi per dato; push senza dati personali nel payload; matrice di dispositivi e prove da fare sempre.
**Dove:** `.claude/rules-optional/mobile.md`, `docs/fonti.md` (fonti dichiarate «non verificato»). Issue #216.
**Verifica:** `node --test plugins/kit/tests/*.test.mjs`: 405/405; `git diff --check` pulito.
**Note:** costi e condizioni di store e servizi push, limiti delle PWA su iOS e licenze dei framework non sono stati letti alla fonte; le regole sono state provate dall'utente su un progetto mobile reale, con esito positivo (2026-12-17).

## 2026-12-14

### Angular Material al posto di PrimeNG
**Perché:** PrimeNG dalla 22 non è open source e il kit ammette solo licenze permissive; la 21 richiede Angular 21, in LTS fino a giugno 2027.
**Cosa:** la libreria UI è Angular Material con il CDK. Temi, icone, testi e date di Material, tabelle lato server e conversione della paginazione; messaggi globali su `MatSnackBar` (l'errore con `traceId` resta aperto, gli altri in coda); deroga `style-src` motivata dagli stili di Angular; Google Fonts di `ng add` da rimuovere; i progetti esistenti restano su PrimeNG 21 (mai le versioni `-lts`, `primeicons` fermo alla 7 e `@primeuix/themes` alla 2) finché non si concorda la migrazione, descritta in una guida nuova.
**Dove:** `core.md`, `contratto.md`, `frontend.md`, `frontend-angular.md`, `frontend-sicurezza-test.md`, `security-backend.md`, `workflow.md`, `documentazione.md` (anche le versioni di `_template/rules-standard/`), `feature-workflow.md`, `CLAUDE.md`, `_template/avvio-progetto.md`, `README.md`, `docs/migrazione-primeng-material.md`, `docs/fonti.md`. Issue #250.
**Verifica:** `node --test plugins/kit/tests/*.test.mjs _template/ci/*.test.mjs`: 409/409; `git diff --check` pulito.
**Note:** regole e guida sono state provate dall'utente su un'applicazione Angular, con esito positivo (2026-12-17). È un cambio che i progetti esistenti devono affrontare: la versione del rilascio (ADR 0014) è da decidere.

### Continuous delivery fino all'artefatto pubblicato
**Perché:** la pipeline di release era solo accennata e mancavano promozione tra ambienti, obiettivi di servizio, retention dei log applicativi, runbook operativo e fine supporto di .NET.
**Cosa:** pipeline dal tag fino a immagine, SBOM, attestazione e bundle di migrazione; promozione per digest; feature flag nel rilascio; CD sui server, infrastruttura come codice e anteprime fuori ambito; runbook operativo; SLI/SLO, alert applicativi e retention dei log concordati per progetto; progetti nuovi su .NET LTS e segnalazione delle versioni fuori supporto.
**Dove:** `operativita.md`, `osservabilita.md`, `backend.md`, `CLAUDE.md`, `_template/avvio-progetto.md`, `_template/ci/release.yml`, `plugins/kit/scripts/lib/layout.mjs`, `docs/fonti.md`. Issue #215.
**Verifica:** `node --test plugins/kit/tests/*.test.mjs _template/ci/*.test.mjs`: 409/409.
**Note:** nei repository privati niente attestazione (richiede Enterprise Cloud); il workflow di esempio è stato eseguito dall'utente, con esito positivo (2026-12-17); la fine supporto di PrimeNG resta da decidere (issue #250).

## 2026-12-12

### GDPR: ciò che si fa dal codice
**Perché:** le regole coprivano inventario, retention, cancellazione ed esportazione, ma non i destinatari esterni, le segnalazioni al titolare (DPIA, registro, accordi, trasferimenti) né i consensi lato server.
**Cosa:** destinatari esterni nell'inventario; segnalazioni al titolare senza redigere documenti; storico dei consensi per chi ha un profilo, con diniego se il consenso manca.
**Dove:** `security-avanzata.md`, `frontend.md`, `plugins/kit/skills/revisione/temi/gdpr-dati.md`, `docs/fonti.md`. Issue #214.
**Verifica:** `node --test plugins/kit/tests/*.test.mjs`: 405/405; `git diff --check` pulito.
**Note:** non è consulenza legale; la modifica al tema della revisione è stata provata dall'utente con uno scenario, con esito positivo (2026-12-17).

### Versione di Angular in `frontend.md`
**Perché:** `frontend.md` §1 indicava ancora «minimo 20», non più supportato e in contrasto con la regola sulla versione supportata.
**Cosa:** il testo rimanda a `frontend-angular.md` §2.
**Dove:** `frontend.md`. Seguito della issue #213.
**Verifica:** `node --test plugins/kit/tests/*.test.mjs`: 405/405.

### Performance del frontend, p95 e due correzioni su Angular
**Perché:** le soglie dei Core Web Vitals e l'obiettivo p95 non dicevano chi li misura e quando; un esempio usava un nome che la CLI non genera più; le regole citavano Angular 20, non più supportato.
**Cosa:** Lighthouse prima del rilascio per le pagine pubbliche; poche regole PREFER su immagini e font; p95 verificato secondo il tipo di progetto, con il campo «Prestazioni critiche»; esempio del servizio senza suffisso `.service`; versione di Angular supportata, senza un numero fisso.
**Dove:** `frontend-angular.md`, `frontend-sicurezza-test.md`, `backend.md`, `CLAUDE.md`, `docs/fonti.md`. Issue #213; le altre voci sono nella #245.
**Verifica:** `node --test plugins/kit/tests/*.test.mjs`: 405/405; `git diff --check` pulito.

### Politica di versionamento delle API
**Perché:** le regole chiedevano solo `Asp.Versioning` e `Deprecation`/`Sunset`: non dicevano dove sta la versione, quante restano attive, cosa resta compatibile durante un rilascio né se il client generato si committa.
**Cosa:** versione nel path; al massimo due versioni attive, con data di dismissione nel `CLAUDE.md`; dentro la stessa versione solo aggiunte, client tollerante e backend rilasciato prima; client generato committato (eccezione al divieto sui file generati) e controllato in CI; test consumer-driven non obbligatori.
**Dove:** `contratto.md`, `core.md`, `backend.md`, `backend-regole.md`, `frontend-angular.md`, `qualita.md`, `git-flusso.md` (anche le versioni di `_template/rules-standard/`), `feature-workflow.md`, `CLAUDE.md`, `_template/ci/ci.yml` (passo commentato). Issue #212.
**Verifica:** `node --test plugins/kit/tests/*.test.mjs`: 405/405; `git diff --check` pulito.
**Note:** il passo di CI è commentato perché script e cartella dipendono dal progetto; provato dall'utente in una CI, con esito positivo (2026-12-17).

### Descrizione di `pr-develop` nello stile delle skill invocabili
**Perché:** `manutenzione-kit.md` chiede che la `description` di una skill lanciabile da Claude dica quando usarla, non i passi, altrimenti Claude segue il riassunto senza leggere il corpo.
**Cosa:** `plugins/kit/skills/pr-develop/SKILL.md`: `description` riscritta come «Usala quando…»; i passi restano nel corpo.
**Verifica:** suite del plugin eseguita.

### Ripristino delle regole di stile in `.editorconfig`
**Perché:** la modifica della 3.8.0 aveva rilassato le regole di stile, in contrasto con `backend-regole.md` (stile MUST a `warning`), `backend.md` (campi privati `_camelCase`) e l’ADR 0005 (niente top-level statements).
**Cosa:** `.editorconfig` torna ai valori precedenti: namespace uguale alla cartella, `var` solo con tipo evidente, expression body e `csharp_style_prefer_top_level_statements = false` a `warning`, campi privati `underscore_camel_case`; tolte le tre voci non previste dalle regole.
**Verifica:** suite del plugin eseguita.

### Rilascio 3.8.0
**Aggiunto:** comandi `/kit:diagnosi` (rapporto sull'ambiente del kit) e `/kit:sessione` (rapporto su una sessione dal registro, con la riga di ogni rilievo); interruttore `KIT_HOOKS=off` e registro locale dei blocchi degli hook (`KIT_LOG=off`); priorità di `buonasera` calcolate da script e misura dei token per profilo; workflow `pr-title.yml` e `global.example.json` nel template; ADR 0005-0014, `docs/mappa-kit.md`, `installazione.md`, `plugin.md` e `migrazione.md`; modulo di manutenzione del kit (solo template) con le fonti in `docs/fonti.md`; regole su indagine sistematica dei difetti, prove fresche prima di dichiarare un esito, piano con vincoli globali e punti di attenzione, lettura e riepilogo prima della prima domanda, test visto fallire, rilevamento del worktree e prova delle skill; test sugli obblighi per profilo.
**Modificato:** README diviso in pagine dedicate; manifest del plugin completati (tredici comandi); `buongiorno` e `regole` alleggerite, `buongiorno` sul modello sonnet; `.editorconfig` con regole di stile rilassate (in contrasto con l'ADR 0005, da allineare); versioni di `core.md` 4.8, `lavoro.md` 1.10, `qualita.md` 1.6, `workflow.md` 1.4 e `git-flusso.md` 1.5.
**Corretto:** `rilascio` legge la voce esatta della versione; `pr-develop` e `pr-main` non scrivono nel `CLAUDE.md`; `commit-passo` fa `git fetch` prima di scegliere la partenza; `avvia-progetto` allineata al commit del template; ripristino della CI con l'SDK fissato; glob del Dockerfile in `osservabilita.md`.
**Sicurezza:** la deroga `sa`/`postgres` agli utenti separati del database non è ammessa con la Row-Level Security.

### Fonti delle skill di superpowers annotate

**Perché:** `manutenzione-kit.md` chiede di annotare in `docs/fonti.md` fonte, regola e data per ciò che si riprende da fuori; le integrazioni da superpowers (#226) non erano ancora registrate.

**Cosa:** `docs/fonti.md`: voce sul repository `superpowers` (versione 7.0.2, commit `22f0b46`, licenza MIT letta il 2026-12-11) con le regole che ne riprendono il metodo, e la dichiarazione di quanto dei `SKILL.md` è stato letto (di norma le prime 30-120 righe). Nella tabella «Non verificate», i file di approfondimento mai letti. Il testo non è copiato: è riadattato in italiano.

**Dove:** `docs/fonti.md`. Issue #226 (piano), #235 (passo). `README.md` non cambia: l'elenco dei comandi rimanda a `docs/skill.md`, già aggiornato con `sessione`.

**Verifica:** `node --test plugins/kit/tests/*.test.mjs`: 405/405. `git diff --check` pulito.

### Prova delle skill prima del rilascio (da superpowers)

**Perché:** le skill del kit si modificavano senza uno scenario che mostrasse se la regola regge sotto pressione; `manutenzione-kit.md` parlava solo delle fonti.

**Cosa:** `manutenzione-kit.md` v1.1: nuova sezione «Prova delle skill prima del rilascio» (PREFER): scenario base senza la modifica e poi con la modifica, scuse annotate e chiuse nel testo, tipo di prova per tipo di skill, forma della regola secondo il fallimento, almeno 5 ripetizioni e un controllo, `description` che dice quando usare solo per le skill invocabili da Claude, esito registrato nel CHANGELOG. Aggiunto `plugins/kit/skills/**` ai `paths:` del modulo. Non adottata la regola «nessuna skill senza un test che fallisce, anche per le modifiche»: troppo rigida per il kit.

**Dove:** `.claude/rules/manutenzione-kit.md` (solo template, non si copia nei progetti). Issue #226 (piano), #234 (passo).

**Verifica:** `node --test plugins/kit/tests/*.test.mjs`: 405/405.

**Note:** la descrizione di `pr-develop`, l'unica skill invocabile da Claude, riassume ciò che fa e non è allineata alla nuova regola; non l'ho cambiata, perché la regola vale per le skill nuove o modificate in modo sostanziale.

### Rilevare un worktree esistente prima di crearne uno (da superpowers)

**Perché:** le regole non dicevano niente sui worktree; lavorando in uno, un secondo veniva creato senza accorgersene, e l'hook `guard-commands` bloccava un commit nel worktree perché leggeva il branch della cartella principale (su `develop`) invece di quello del worktree.

**Cosa:** `git-flusso.md` v1.5, «Branch (git flow)»: si rileva un worktree già attivo confrontando `git rev-parse --git-dir` e `--git-common-dir` (con la guardia per i submodule) e in tal caso non se ne crea un altro; un worktree si crea solo su richiesta o con il sì dell'utente (scelta dell'utente), con `EnterWorktree` se disponibile; dentro un worktree i comandi git usano `git -C <cartella>`, perché l'hook non legge un `cd` precedente; un branch attivo in un worktree non si cancella, e il worktree si rimuove con `git worktree remove`, mai `rm -rf`. Stessa regola in breve nella copia `standard` (v1.5).

**Dove:** `.claude/rules/git-flusso.md`, `_template/rules-standard/git-flusso.md`. Issue #226 (piano), #233 (passo).

**Verifica:** `node --test plugins/kit/tests/*.test.mjs`: 405/405. Profili: `standard` 47.029 caratteri sempre caricati (soglia 49.000), `mini` invariato a 18.849.

**Note:** il comportamento dell'hook con `-C` è stato verificato leggendo `guard-commands.mjs` e provato dal vivo; il rilevamento con `git-dir` e `git-common-dir` non è stato provato su un submodule.

### Test visto fallire e ricezione delle review (da superpowers)

**Perché:** un test scritto dopo la correzione può non fallire mai, e quindi non dimostrare nulla; e un rilievo di review si rischiava di applicarlo per cortesia o a pezzi.

**Cosa:** `qualita.md` v1.6 §4: il test che riproduce un bug si esegue prima della correzione e deve fallire per il motivo atteso, poi passare (stessa regola in breve nella copia `standard` v1.6). `lavoro.md` v1.10, «Commenti di review»: niente accordo di maniera, un rilievo poco chiaro si chiede prima di applicarne altri, un rilievo che aggiunge codice non usato si scarta. Non adottata la regola «cancella il codice scritto prima del test», troppo rigida per il kit.

**Dove:** `.claude/rules/qualita.md`, `_template/rules-standard/qualita.md`, `.claude/rules/lavoro.md`. Issue #226 (piano), #232 (passo).

**Verifica:** `node --test plugins/kit/tests/*.test.mjs`: 405/405. Profilo `mini` 18.849 caratteri sempre caricati (soglia 19.000, margine 151): il testo di `lavoro.md` è stato tenuto corto per questo.

### Leggere, riassumere e chiedere il perché prima di una domanda (da superpowers)

**Perché:** le regole dicevano di chiedere una domanda alla volta, ma non cosa fare prima della prima domanda: si rischiava di chiedere ciò che la richiesta o il codice già dicevano e di partire senza aver confermato di aver capito lo scopo.

**Cosa:** tre abitudini compatibili con la domanda unica: leggere prima di chiedere; riassumere la richiesta con parole proprie (cosa, per chi, perché, ciò che si è trovato) con una riga che invita a correggere; chiedere il perché con una domanda aperta e, per le scelte con opzioni, descrivere costo e raccomandazione di ciascuna. `workflow.md` v1.4 (§6.18) e la copia `standard` v1.4; `_template/avvio-progetto.md` §1, prima delle domande di avvio. Non toccato `core.md`, per restare nella soglia del profilo `mini`.

**Dove:** `.claude/rules/workflow.md`, `_template/rules-standard/workflow.md`, `_template/avvio-progetto.md`. Issue #226 (piano), #231 (passo).

**Verifica:** `node --test plugins/kit/tests/*.test.mjs`: 405/405. Profilo `mini` 18.666 caratteri (invariato), `standard` 46.351 (soglia 49.000).

## 2026-12-11

### Nuova skill `/kit:sessione`: rapporto su una sessione (da superpowers)

**Perché:** `/kit:modelli` dice quali modelli sono stati usati e `/kit:diagnosi` controlla l'ambiente, ma niente spiegava perché una sessione è stata lenta, costosa o ha ripetuto lavoro. Spunto da `diagnosing-superpowers`: ogni rilievo cita la riga del registro, nessun numero a memoria.

**Cosa:** skill di sola lettura (`model: haiku`, `disallowed-tools: Edit Write NotebookEdit`) che lancia uno script deterministico. Il rapporto riporta durata, risposte, token (una volta per messaggio), strumenti usati, chiamate identiche e file riletti da tre volte in su, errori degli strumenti, pause oltre 5 minuti e compattazioni, ciascuno con la riga del registro (il percorso compare una volta in testa). Non propone cause né correzioni. Per una sessione passata chiede l'id o il percorso del registro; l'id è validato e non ammette separatori di percorso.

**Dove:** `plugins/kit/skills/sessione/SKILL.md`, `plugins/kit/scripts/sessione.mjs`, `plugins/kit/scripts/lib/sessione.mjs`, `plugins/kit/tests/sessione.test.mjs` (nuovo, 8 test), `plugins/kit/tests/skills-layout.test.mjs` (conteggio 11 → 13 dopo il merge con `develop`, che aggiunge `diagnosi`), `docs/skill.md`, `README.md`. Issue #226 (piano), #230 (passo).

**Verifica:** `node --test plugins/kit/tests/*.test.mjs`: 298/298, di cui 8 nuovi in `sessione.test.mjs`. Provata anche sul registro reale della sessione di lavoro (errori e riletture coincidono con quelli noti).

**Note:** il formato del registro è interno a Claude Code e non documentato: la lettura è fail-open. La versione di `plugin.json` non cambia (spetta al rilascio). La nuova skill non è ancora provata su una sessione reale lunga.

### Piano con vincoli globali e punti di attenzione (da superpowers)

**Perché:** il corpo della issue padre non fissava i requisiti validi per tutti i passi né gli input impliciti che la richiesta non menziona; i passi non avevano un criterio di dimensione.

**Cosa:** `workflow.md` v1.2, §6.15: due sezioni nel corpo della padre, «Vincoli globali» e «Punti di attenzione della review» (fino a cinque, ciascuno con il test che lo fissa); ogni sub-issue ha un risultato verificabile da solo e i path dei file; setup e documentazione si fondono nel passo che li richiede. Stessa regola in breve nella copia `standard`.

**Dove:** `.claude/rules/workflow.md`, `_template/rules-standard/workflow.md`. Issue #226 (piano), #229 (passo).

**Verifica:** `node --test plugins/kit/tests/*.test.mjs`: 290/290.

### Prove fresche prima di dichiarare un esito (da superpowers)

**Perché:** `core.md` §6.7 diceva di eseguire build e test, ma non vietava di affermare un esito sulla base di una esecuzione vecchia, di un «dovrebbe passare» o del rapporto di un subagent.

**Cosa:** `core.md` v4.7, §6.7: nessuna affermazione di esito senza il comando eseguito nel turno e l'output letto. `qualita.md` v1.5: nuova sezione «Prove richieste» con la tabella affermazione, prova necessaria e cosa non basta, più i segnali di allarme. Stessa regola in forma breve nella copia `standard`.

**Dove:** `.claude/rules/core.md`, `.claude/rules/qualita.md`, `_template/rules-standard/qualita.md`. Issue #226 (piano), #228 (passo).

**Verifica:** `node --test plugins/kit/tests/*.test.mjs`: 290/290.

**Note:** `/kit:verifica` non cambia: già segna «non verificata» una voce che richiede un'esecuzione non fatta.

### Indagine sistematica dei difetti (da superpowers)

**Perché:** analisi delle skill di `superpowers` (MIT): la sezione «Indagine di un difetto» aveva 4 righe e non diceva come raccogliere le prove né quando smettere di correggere.

**Cosa:** `lavoro.md` v1.8: da 4 a 8 punti. Aggiunti lettura completa degli errori, controllo delle modifiche recenti, diagnostica ai confini dei componenti con tracing all'indietro, confronto con un caso funzionante, una sola ipotesi e una sola modifica per volta e l'arresto con una domanda dopo tre correzioni fallite.

**Dove:** `.claude/rules/lavoro.md`. Issue #226 (piano), #227 (passo).

**Verifica:** `node --test plugins/kit/tests/*.test.mjs`: 290/290. Il test dei profili ha imposto il qualificatore sul rimando a `workflow.md` (non caricato nel profilo `mini`). Dopo il merge con `develop` il test della misura ha dato il profilo `mini` a 19.294 caratteri (soglia 19.000): il testo di questo passo e del passo sulle prove fresche è stato accorciato, ora 18.666.
### Rimando alla guida di migrazione nel README

**Perché:** `docs/migrazione.md` si raggiungeva solo passando dalla pagina di installazione.
**Cosa:** link aggiunto nella sezione «Documentazione».
**Dove:** `README.md`, `CHANGELOG.md`.
**Verifica:** `node --test plugins/kit/tests/*.test.mjs`.

### Modulo di manutenzione per le fonti verificate

**Perché:** passo della Fase 6 (issue #223, padre #220): `docs/fonti.md` non aveva chi lo mantenesse.
**Cosa:** `.claude/rules/manutenzione-kit.md`, con `paths:` su regole, `_template/` e `fonti.md`: fonte e data per ogni norma che le cita, nessuna data senza lettura, scadenza di 6 mesi controllata prima di un rilascio (decisioni dell’utente). Sta in `soloTemplate` del manifest: non si copia nei progetti e `confronta` non lo propone. Una versione precedente del plugin non lo copia, ma `/kit:regole` lo può proporre come modulo nuovo: va rifiutato, o si aggiorna il plugin. Corretto il rimando di `fonti.md` e dell’ADR 0011 sugli identificatori. In `fonti.md` aggiunte le date già registrate in CHANGELOG, ADR e CI, indicando l’origine e senza ricontrollare, e l’elenco delle fonti non verificate.
**Dove:** `.claude/rules/manutenzione-kit.md`, `_template/moduli.json`, `_template/avvio-progetto.md`, `plugins/kit/scripts/regole.mjs`, `plugins/kit/tests/moduli.test.mjs`, `docs/fonti.md`, `docs/mappa-kit.md`, `docs/adr/0011-identificatori-guid.md`, `CHANGELOG.md`.
**Verifica:** `node --test plugins/kit/tests/*.test.mjs`.

### Guida di migrazione tra versioni

**Perché:** passo della Fase 6 (issue #222, padre #220): il `CHANGELOG.md` era l’unico modo per sapere che cosa fare aggiornando il kit.
**Cosa:** `docs/migrazione.md`, dalla 2.0.0 (decisione dell’utente): azioni per 2.0.0, 3.0.0, 3.1.0, 3.3.0 e 3.4.0; ogni nuova MAJOR aggiunge una sezione.
**Dove:** `docs/migrazione.md`, `docs/installazione.md`, `plugins/kit/tests/refs.test.mjs` (nella sola guida non si controllano i nomi `/kit:` rimossi; link e percorsi sì), `CHANGELOG.md`.
**Verifica:** `node --test plugins/kit/tests/*.test.mjs`.

### Politica SemVer del kit

**Perché:** passo della Fase 6 (issue #221, padre #220): non era scritto che cosa sia un breaking change per il kit.
**Cosa:** ADR 0014: MAJOR se chi usa il kit deve intervenire, MINOR per aggiunte e regole più severe senza interventi, PATCH per correzioni (decisione dell’utente).
**Dove:** `docs/adr/0014-politica-semver-del-kit.md`, `CHANGELOG.md`.
**Verifica:** `node --test plugins/kit/tests/refs.test.mjs`.

### Manifest del plugin completi

**Perché:** passo della Fase 5 (issue #219, padre #211; analisi, punto 4.12): mancavano campi e la descrizione era di circa 1.100 caratteri.
**Cosa:** in `plugin.json` aggiunti `homepage`, `repository`, `license` (MIT) e `keywords`; descrizione breve, uguale nel marketplace, dove si aggiunge `category`. `version` non si ripete in `marketplace.json`: varrebbe comunque quella di `plugin.json` (decisione dell’utente).
**Dove:** `plugins/kit/.claude-plugin/plugin.json`, `.claude-plugin/marketplace.json`, `CHANGELOG.md`.
**Verifica:** `claude plugin validate` e `node --test plugins/kit/tests/*.test.mjs`.

### Misura del peso delle regole per profilo

**Perché:** passo della Fase 5 (issue #218, padre #211): il peso delle regole poteva crescere senza che nessuno se ne accorgesse.
**Cosa:** script che misura caratteri e token stimati (caratteri diviso 4) per profilo, e test con soglie pari al peso attuale più il 10%: sempre caricate 19.000 (`mini`), 49.000 (`standard`), 93.000 (`strutturato`); con `paths:` 149.000. Metodo e soglie approvati dall’utente.
**Dove:** `plugins/kit/scripts/misura.mjs`, `plugins/kit/scripts/lib/misura.mjs`, `plugins/kit/tests/misura.test.mjs`, `docs/plugin.md`, `CHANGELOG.md`.
**Verifica:** `node --test plugins/kit/tests/*.test.mjs`.

### ADR per otto decisioni già in vigore

**Perché:** passo della Fase 5 (issue #217, padre #211): decisioni importanti stavano nelle regole senza un ADR.
**Cosa:** ADR 0006–0013: `OperationResults`, git flow con `develop`, database e proxy fuori dal compose, architettura per progetto, niente MediatR e repository solo se motivato, identificatori, plugin come canale di distribuzione, niente Testcontainers. Le motivazioni non registrate sono segnate come ricostruite. La politica di versionamento è rinviata alla #221. Aggiornata la riga di stato dell’ADR 0004 (il codice esiste, spento per default) e aggiunto all’ADR 0001 il rimando allo 0002.
**Dove:** `docs/adr/0006-*.md` … `docs/adr/0013-*.md`, righe di stato di ADR 0001 e 0004, `CHANGELOG.md`.
**Verifica:** `node --test plugins/kit/tests/*.test.mjs`.

### README più snello: installazione e plugin in file dedicati

**Perché:** il README mescolava la presentazione del template con il manuale del plugin, con sezioni lunghe che si leggono una volta sola o solo quando c’è un problema.
**Cosa:** cartella del template, aggiornamento, disinstallazione e problemi sono in `docs/installazione.md`; sincronizzazione, hook, registro dei blocchi e sospensione in `docs/plugin.md`; nel README restano introduzione, documentazione, prerequisiti, uso in breve e il rimando ai comandi, con i puntamenti. Corretta la frase superata che dava la sincronizzazione per non collegata all’avvio. Il messaggio di `/kit:diagnosi` rimanda al nuovo file.
**Dove:** `README.md`, `docs/installazione.md`, `docs/plugin.md`, `docs/mappa-kit.md`, `plugins/kit/scripts/lib/diagnosi.mjs`, `plugins/kit/tests/diagnosi.test.mjs`, `CHANGELOG.md`.
**Verifica:** `node --test plugins/kit/tests/*.test.mjs`.

### Elenco dei comandi tolto dal README

**Perché:** l’elenco dei dodici comandi era ripetuto in `README.md`, `docs/skill.md` e wiki, da tenere allineati a ogni modifica.
**Cosa:** nel README restano i quattro comandi per iniziare e i link a `docs/skill.md` e alla wiki; le informazioni presenti solo nel README (`commit-passo`, `pr-develop`, `pr-main`, `modelli`) sono state portate in `docs/skill.md`.
**Dove:** `README.md`, `docs/skill.md`, `CHANGELOG.md`.
**Verifica:** `node --test plugins/kit/tests/*.test.mjs`.

### Test sugli obblighi caricati in ogni profilo

**Perché:** un commento al post su dev.to ha fatto notare che i test controllavano la presenza dei file e i rimandi, non che gli obblighi non negoziabili fossero nel testo che ogni profilo carica davvero: una frase persa o declassata in un riordino non faceva fallire niente.
**Cosa:** nuovo test che, per `mini`, `standard` e `strutturato`, copia il template senza aree né sicurezza estesa e cerca nei moduli sempre caricati (senza `paths:`) la security review, i test con input malevoli e il divieto di segreti nel repository, con la forza della frase. La modalità solo Git resta fuori: non copia `security.md`.
**Dove:** `plugins/kit/tests/obblighi.test.mjs`, `CHANGELOG.md`.
**Verifica:** `node --test plugins/kit/tests/*.test.mjs`: 392/392. Con la riga della security review indebolita a mano il nuovo test fallisce nei tre profili; riga poi ripristinata.

## 2026-12-09

### Stato di git di buongiorno e buonasera con l'iniezione

**Perché:** passo 10 della Fase 4 (issue #210, padre #200; analisi §4, punto 7). Le due skill facevano eseguire a Claude `git branch` e `git status` in turni separati; con l'iniezione `` ```! `` (già usata da `modelli` e `diagnosi`) l'esito arriva nel prompt, in modo deterministico e con meno turni. Decisione dell'utente: solo queste due skill; `pr-develop` e `pr-main` no, perché il loro passo 0 ha rami condizionali (controllo della riga `gh` nel `CLAUDE.md`) e i comandi verrebbero eseguiti prima di quel controllo. Anche i comandi `gh` restano fuori dall'iniezione, per lo stesso motivo.
**Cosa:** blocco `git branch --show-current; git status --short` in testa a `buongiorno` e `buonasera`; i passi relativi usano quell'esito senza rieseguire i comandi.
**Dove:** `plugins/kit/skills/buongiorno/SKILL.md`, `plugins/kit/skills/buonasera/SKILL.md`, `plugins/kit/tests/skills-layout.test.mjs` (2 test), `docs/skill.md`, `CHANGELOG.md`.
**Modello:** `buongiorno` passa da `haiku` a `sonnet` (decisione dell'utente): sceglie la issue padre, ordina le sub-issue per priorità e legge i commenti, una logica a più casi per cui `haiku` era rischioso. `docs/skill.md` aggiornato (haiku: `diagnosi` e `modelli`).
**Note:** peso di `avvia-progetto` (la skill legge `avvio-progetto.md`, circa 5.900 parole): nessun intervento, per decisione dell'utente; il costo cade una volta per progetto e il file serve per le domande nell'ordine giusto.
**Verifica:** `node --test plugins/kit/tests/*.test.mjs`: 389/389.

### Documentazione delle skill: argomenti, caso C, ripetizioni

**Perché:** passo 9 della Fase 4 (issue #209, padre #200; analisi §4, punto 6). `docs/skill.md` diceva che l'argomento è «uno solo», ma `rilascio bump X.Y.Z` e `revisione <tema> [percorso]` ne hanno due; la descrizione di `regole` non citava il caso C; «Rispondi in italiano. Una sola domanda per messaggio.» era ripetuto tre volte in `regole/SKILL.md`.
**Cosa:** frase sugli argomenti corretta con i due casi; descrizione di `regole` completata con il caso C; ripetizione tolta dai casi A e B (resta in testa al file, che vale per tutti).
**Dove:** `docs/skill.md`, `plugins/kit/skills/regole/SKILL.md`, `CHANGELOG.md`.
**Verifica:** `node --test plugins/kit/tests/*.test.mjs`: 387/387.

### avvia-progetto fa il commit chore(rules) come il template

**Perché:** passo 8 della Fase 4 (issue #208, padre #200; analisi §4, punto 5). Il passo 7 della skill diceva «Non creare commit», mentre `_template/avvio-progetto.md` (§0, percorsi A.4 e B.4) prescrive il commit `chore(rules)` sul branch di lavoro. Decisione dell'utente: vale il template.
**Cosa:** il passo 7 di `skills/avvia-progetto/SKILL.md` ora crea il branch di lavoro da `develop` e un solo commit `chore(rules)` con i file dei passi 4 e 5 (per nome, dopo `git status` e `git diff --staged`); senza repository git lo dice e non committa, senza `git init`.
**Dove:** `plugins/kit/skills/avvia-progetto/SKILL.md`, `plugins/kit/tests/skills-layout.test.mjs` (1 test), `README.md`, `docs/skill.md`, `CHANGELOG.md`.
**Verifica:** `node --test plugins/kit/tests/*.test.mjs`: 387/387.

### Script per la voce priorita di kit-progetti.json

**Perché:** passo 7 della Fase 4 (issue #207, padre #200; analisi §4, punto 4). `/kit:buonasera` faceva modificare a mano `~/.claude/kit-progetti.json`, file che contiene anche `sincronizzazione` e `sito`: un errore di riscrittura poteva spegnerle. Decisione dell'utente: script dedicato.
**Cosa:** nuovo `scripts/priorita.mjs` (`stato`, `on`, `off`, da lanciare nella cartella del progetto): trova la radice del repository, scrive solo il campo `priorita` della voce del progetto con `writeJsonAtomic`, conserva le altre voci e gli altri campi, crea il file se manca e rifiuta (senza riscrivere) un file non valido. `buonasera` lo usa al passo 3 al posto della modifica a mano.
**Dove:** `plugins/kit/scripts/priorita.mjs`, `plugins/kit/scripts/lib/priorita.mjs`, `plugins/kit/skills/buonasera/SKILL.md`, `plugins/kit/tests/priorita.test.mjs` (7 test), `README.md`, `docs/skill.md`, `CHANGELOG.md`.
**Verifica:** `node --test plugins/kit/tests/*.test.mjs`: 386/386.

### commit-passo fa git fetch prima di creare il branch

**Perché:** passo 6 della Fase 4 (issue #206, padre #200; analisi §4, punto 3). La skill creava il branch di lavoro dal `develop` locale senza aggiornare i riferimenti remoti: con il `develop` locale indietro il branch partiva da una base vecchia. Decisione dell'utente: se il locale è indietro si parte da `origin/develop`.
**Cosa:** nel passo 3 di `skills/commit-passo/SKILL.md`, prima di scegliere la partenza, `git fetch origin` (non tocca branch né albero di lavoro). Se il fetch fallisce lo dice e prosegue dal `develop` locale; se `origin/develop` ha commit che il locale non ha, parte da `origin/develop` e lo dichiara, senza `pull` né `merge` sul `develop` locale.
**Dove:** `plugins/kit/skills/commit-passo/SKILL.md`, `plugins/kit/tests/skills-layout.test.mjs` (1 test in più), `README.md`, `docs/skill.md`, `CHANGELOG.md`.
**Verifica:** `node --test plugins/kit/tests/*.test.mjs`: 379/379.
**Note:** il comportamento con rete assente (proseguire dal locale, dichiarandolo) è la proposta indicata all'utente nella domanda e da lui non contestata.

### Deroga `sa` / `postgres` agli utenti separati del database

**Perché:** issue #225 (nata dalla chiusura della #224). Le regole imponevano utente applicativo senza DDL e utente di migrazione separato, mentre nella pratica dell'utente i progetti usano gli amministratori dei motori: la regola veniva violata senza una deroga prevista. Decisioni dell'utente: vale per tutti i profili, si chiede a ogni progetto, resta la riga «da rivalutare prima della produzione».
**Cosa:** nuova voce «Deroga `sa` / `postgres`» in `backend-app.md` §4.4 (cosa decade, rischio residuo, non ammessa con la Row-Level Security su PostgreSQL perché i superuser la ignorano); rimandi coerenti in `security-backend.md` («Difesa in profondità su PostgreSQL») e `security-avanzata.md` («Database e canali interni»); la voce «Utenti del database» del `CLAUDE.md` ora offre le due risposte. Versioni dei moduli: `backend-app.md` 1.13, `security-backend.md` 1.9, `security-avanzata.md` 2.7.
**Dove:** `.claude/rules/backend-app.md`, `.claude/rules/security-backend.md`, `.claude/rules/security-avanzata.md`, `CLAUDE.md`, `CHANGELOG.md`.
**Verifica:** modifica solo di documentazione, nessun build o test da eseguire.
**Note:** non toccati `_template/avvio-progetto.md` e l'ADR 0001, che citano la voce senza descriverne il contenuto. L'ADR 0001 elenca ancora «Utenti del database separati» come regola del profilo `strutturato`: resta vero come default, la deroga è dichiarata nel modulo.

### Regole backend: ora locale, ora legale e librerie per i fusi

**Perché:** valutazione delle skill di un altro progetto (`dotnet-timezone`). Le regole backend coprivano già UTC, ID IANA e `tzdata`, ma non gli orari locali ambigui o inesistenti al cambio dell'ora legale né i `DateTime` con `Kind=Unspecified`. Gli snippet della skill (`DateTime.UtcNow`, `TimeZoneConverter` di default) contraddicevano `TimeProvider` e `TimeZoneInfo`, quindi si è portato solo ciò che mancava, senza adottare la skill.
**Cosa:** due voci in `backend.md`, dopo «Fusi orari»: «Ora locale e ora legale» (MUST: controllo di `IsAmbiguousTime`/`IsInvalidTime`, comportamento dichiarato e testato, `Kind=Unspecified` solo come input locale) e «Librerie per i fusi» (PREFER: basta `TimeZoneInfo`; `NodaTime` solo su proposta). Versione del modulo 1.18.
**Dove:** `.claude/rules/backend.md`, `CHANGELOG.md`.
**Verifica:** modifica solo di documentazione, nessun build o test da eseguire.
**Note:** scartate le altre tre skill valutate (`csharp-async` già coperta da `backend-regole.md`; `dotnet-best-practices` in conflitto con xUnit v3; `frontend-design` in conflitto con le regole frontend).

### pr-develop e pr-main non scrivono più nel CLAUDE.md

**Perché:** passo 5 della Fase 4 (issue #205, padre #200; analisi §4, punto 1). Al passo 3 le due skill, se mancava la riga «GitHub CLI (gh) installata», la chiedevano e la scrivevano nel `CLAUDE.md` durante il flusso della PR: la modifica restava non committata e il `commit-passo` successivo la raccoglieva. La domanda ripeteva inoltre ciò che il passo 0 aveva già verificato (`gh` installata e autenticata). Decisione dell'utente: le skill non scrivono.
**Cosa:** il passo 3, identico nelle due skill, è ora di sola lettura. Se la riga dice «sì» si prosegue; se manca, ha un formato non valido o dice «no», la skill termina subito senza scrivere nulla e dice all'utente di far registrare la riga fuori dalla skill (Claude la chiede e la scrive alla prima operazione `gh`, `git-flusso.md`, «Integrazione GitHub»), di committarla e di rilanciare.
**Dove:** `plugins/kit/skills/pr-develop/SKILL.md`, `plugins/kit/skills/pr-main/SKILL.md`, `plugins/kit/tests/skills-sync.test.mjs` (2 test in più), `CHANGELOG.md`.
**Verifica:** il test che impone il passo 3 identico nelle due skill passa; i nuovi test controllano che il passo sia di sola lettura e termini senza scrivere. Esito della suite nel riepilogo del passo.
**Note:** nei progetti in cui la riga non è stata ancora registrata la prima PR richiede un giro in più (registrare, committare, rilanciare). Di norma la riga c'è già: la scrivono la issue del piano e `/kit:buongiorno`.

### Correzioni della skill rilascio

**Perché:** passo 4 della Fase 4 (issue #204, padre #200; analisi §4, punto 2). La skill leggeva «l'ultima voce `### Rilascio`», che con un CHANGELOG non ordinato poteva essere quella sbagliata; il caso «parto da `develop`» era scritto in modo ambiguo; citava un file di questo repository (`plugins/kit/.claude-plugin/plugin.json`) dentro una skill generica; per il tag usava `git log -1 --merges`, che non controlla che HEAD sia il merge di rilascio, e passava su `main` con `git switch` e `git pull` senza dirlo.
**Cosa:** in `skills/rilascio/SKILL.md`: (1) la voce di rilascio si cerca con la **versione esatta** da rilasciare (argomento di `bump`, oppure versione del file di versione per `tag` e `gh`), con fermata se è duplicata; (2) il bump dice come comportarsi a seconda del branch: già `release/X.Y.Z` prosegue, da `develop` crea `release/X.Y.Z` e lo dichiara, in ogni altro caso si ferma e chiede; (3) il file di versione è quello indicato nel `CLAUDE.md`, altrimenti `Directory.Build.props`, altrimenti una domanda, senza percorsi di questo repository; (4) per il tag, se non si è su `main` chiede «Passo su `main` e lo aggiorno con `git pull --ff-only`?» prima di agire, poi verifica che HEAD sia un merge commit (due genitori) e che file di versione e voce di CHANGELOG coincidano con la versione del tag, altrimenti si ferma.
**Dove:** `plugins/kit/skills/rilascio/SKILL.md`, `plugins/kit/tests/changelog.test.mjs` (nuovo), `CHANGELOG.md`.
**Verifica:** `CHANGELOG.md` risulta già in ordine decrescente (3.7.0, 3.6.0, 3.5.0, …): la correzione segnalata dall'analisi era stata fatta in precedenza. Il nuovo test lo controlla (versioni decrescenti e senza duplicati) e controlla che la skill non torni alle formulazioni sbagliate. Esito della suite nel riepilogo del passo.
**Note:** per questo repository il `CLAUDE.md` non dichiara il file della versione (è il template, con il segnaposto): la skill lo chiederà con una domanda; se si vuole evitarla va dichiarato in «File della versione e changelog», fuori da un flusso di PR (vedi #205).

### Registro locale dei blocchi degli hook

**Perché:** passo 3 della Fase 4 (issue #203, padre #200). I falsi positivi degli hook (per esempio `TokenLifetime` scambiato per segreto, o le here-string di PowerShell) si scoprivano solo quando qualcuno se ne accorgeva: serviva un dato per dare priorità alle correzioni.
**Cosa:** nuovo `scripts/lib/blocchi.mjs`. A ogni blocco `guard-commands`, `guard-write` e `limit-one-question` aggiungono una riga JSON a `~/.claude/kit-log.jsonl`: `ts`, `hook`, `regola`, `esito` (`bloccato`) e `progetto` (nome della cartella). Mai il contenuto del comando, del file o del messaggio, né nomi di branch o di file. La regola di `guard-commands` si ricava dal motivo del blocco con una tabella di espressioni (`push-force`, `git-add-ampio`, `reset-hard`, `scarto-modifiche`, `rm-ricorsivo`, `gh-vietato`, …; `altro` se non riconosciuto); per `guard-write` è `segreto` o l'id di `guard-patterns`; per `limit-one-question` è `domanda-multipla`. Il file si riduce alle ultime 1000 righe oltre 1 MiB; `KIT_LOG=off` spegne la scrittura; un errore di scrittura non cambia l'esito dell'hook; con `KIT_HOOKS=off` non si scrive nulla. `/kit:diagnosi` mostra i blocchi degli ultimi sette giorni e le cinque regole più frequenti.
**Dove:** `plugins/kit/scripts/lib/blocchi.mjs` (nuovo), `plugins/kit/scripts/lib/interruttore.mjs` (esporta `radiceRepository`), `plugins/kit/scripts/lib/diagnosi.mjs`, `guard-commands.mjs`, `guard-write.mjs`, `limit-one-question.mjs`, `plugins/kit/tests/blocchi.test.mjs` (nuovo, 39 test), `plugins/kit/tests/diagnosi.test.mjs` (2 test in più), i test `guards`, `github`, `github-project` e `patterns` (usano `KIT_LOG=off`), `README.md`, `docs/mappa-kit.md`, `CHANGELOG.md`.
**Verifica:** `node --test plugins/kit/tests/*.test.mjs`: 374/374. Dopo l'intera suite `~/.claude/kit-log.jsonl` non esiste: i test non scrivono nel registro reale.
**Note:** il registro non misura da solo i falsi positivi: dice quali regole scattano più spesso, e la valutazione resta a una persona. Non registra le deroghe `kit-allow` né gli avvisi di `check-write`: si può aggiungere se serve. Chi aggiunge un test che fa scattare un blocco deve passare `KIT_LOG=off`, altrimenti scrive nel registro reale.

### Interruttore KIT_HOOKS per sospendere gli hook

**Perché:** passo 2 della Fase 4 (issue #202, padre #200). Per sospendere il kit, per esempio per capire se un blocco è un falso positivo, restava solo il `kit-allow`, che copre i soli pattern di scrittura, o la disinstallazione del plugin. Decisione dell'utente: l'interruttore sospende tutti gli hook, blocchi compresi.
**Cosa:** nuovo `scripts/lib/interruttore.mjs`. Gli hook sono sospesi se la variabile d'ambiente `KIT_HOOKS` vale `off`, `0` o `false`, oppure se la voce del progetto in `~/.claude/kit-progetti.json` ha `"hooks": "off"` (solo la stringa; anche da una sottocartella, la radice si trova cercando `.git` senza avviare git). Tutti i sette hook (`limit-one-question`, `guard-commands`, `guard-write`, `check-write`, `session-close`, `session-start`, `prompt-start`) escono con exit 0 e nessun output come prima istruzione. `/kit:diagnosi` mostra una riga «Hook del kit»: `OK` se attivi, `AVVISO` se sospesi, con il motivo. Il README ha la sezione «Sospendere gli hook» e `docs/mappa-kit.md` una nota.
**Dove:** `plugins/kit/scripts/lib/interruttore.mjs` (nuovo), i sette script in `plugins/kit/scripts/`, `plugins/kit/scripts/lib/diagnosi.mjs`, `plugins/kit/tests/interruttore.test.mjs` (nuovo, 16 test), `plugins/kit/tests/diagnosi.test.mjs` (3 test in più), `README.md`, `docs/mappa-kit.md`, `CHANGELOG.md`.
**Verifica:** `node --test plugins/kit/tests/*.test.mjs`: 333/333. I test controllano, per ogni hook, che senza interruttore agisca e con `KIT_HOOKS=off` no, e che una voce di un altro progetto, `"hooks": false` o una configurazione illeggibile non sospendano nulla.
**Note:** durante la sospensione i divieti sono solo regole scritte. «Lo imposta solo l'utente» è una regola: nessun controllo impedisce a Claude di scrivere `"hooks": "off"` nel file di configurazione personale; da valutare se serve un blocco (`guard-write`). Chi sviluppa il plugin con `KIT_HOOKS` impostata deve toglierla prima dei test.

### Nuovo comando /kit:diagnosi

**Perché:** passo 1 della Fase 4 (issue #201, padre #200). Capire «perché l'hook non scatta» richiedeva di leggere il codice: serviva un controllo unico dell'ambiente del kit, deterministico e in sola lettura.
**Cosa:** nuova skill `diagnosi` (modello `haiku`, `disable-model-invocation`, `Edit` e `Write` vietati) che lancia `scripts/diagnosi.mjs`. Il rapporto ha una riga per controllo, `OK`, `INFO`, `AVVISO` o `ERRORE`, e un riepilogo: versione di Node; versione del plugin installato; `KIT_CONFIG_TEMPLATE_DIR` (impostata, esistente, con il manifest dei moduli) e confronto delle versioni del plugin; progetto del kit (`.claude/rules/core.md`), profilo, moduli sempre caricati e con `paths:`, versione di `core.md` rispetto al template; GitHub CLI sul PC (`gh auth status`) e coerenza con la riga del `CLAUDE.md` (sì, no, assente, formato non valido) e con la riga del Project; voce del progetto in `~/.claude/kit-progetti.json` (sincronizzazione, priorità, sito). Per errori e avvisi la skill propone il rimedio, senza applicarlo. I conteggi delle skill (undici → dodici) sono aggiornati in README, `docs/skill.md`, `docs/mappa-kit.md`, `plugin.json` e `marketplace.json`.
**Dove:** `plugins/kit/scripts/diagnosi.mjs` e `plugins/kit/scripts/lib/diagnosi.mjs` (nuovi), `plugins/kit/skills/diagnosi/SKILL.md` (nuovo), `plugins/kit/tests/diagnosi.test.mjs` (nuovo, 24 test), `plugins/kit/tests/skills-layout.test.mjs`, `plugins/kit/.claude-plugin/plugin.json`, `.claude-plugin/marketplace.json`, `README.md`, `docs/skill.md`, `docs/mappa-kit.md`, `CHANGELOG.md`.
**Verifica:** `node --test plugins/kit/tests/*.test.mjs`: 314/314 (24 nuovi). Lo script provato anche a mano in questo repository.
**Note:** la versione del plugin non è cambiata (si decide al rilascio). L'espressione della riga `gh` è copiata da `guard-commands.mjs` e un test controlla che restino uguali. Nel repository del template la riga «Profilo» è un segnaposto, quindi il rapporto mostra un avviso sul profilo: è corretto. Non controlla gli hook in esecuzione (per quello `claude --debug`).

### ADR sul punto d'ingresso senza top-level statements

**Perché:** passo 9 della Fase 3 (issue #199, padre #190). Il MUST di `backend-regole.md` che vieta i top-level statements va contro il modello standard dei template .NET e non aveva una motivazione scritta. L'altra precisazione della issue (generatore EF Core per i `Guid`) era già corretta in `backend-regole.md`.
**Cosa:** nuovo `docs/adr/0005-punto-di-ingresso-senza-top-level-statements.md`, stato accettata: decisione dell'utente di mantenere il divieto come MUST, con i motivi tecnici (punto d'ingresso uguale in ogni progetto, composizione in metodi di estensione, `WebApplicationFactory<Program>` senza `partial class` a mano) e le conseguenze (un progetto creato con `dotnet new` va corretto; una deroga richiede l'approvazione dell'utente).
**Dove:** `docs/adr/0005-punto-di-ingresso-senza-top-level-statements.md` (nuovo), `CHANGELOG.md`. Nessuna modifica a regole, `.editorconfig` o script.
**Verifica:** test del plugin: esito nel riepilogo del passo.
**Note:** la motivazione originale della regola non era registrata: l'ADR indica i motivi tecnici che la sostengono e li segna da verificare sulla documentazione di ASP.NET Core se la regola viene rivista.

### Glob del Dockerfile coerente; `backend-architecture.md` resta intero

**Perché:** passo 8 della Fase 3 (issue #198, padre #190). `osservabilita.md` usava `**/Dockerfile` e `docker.md` usava `**/Dockerfile*`: un `Dockerfile.prod` non caricava `osservabilita.md`. In più la issue chiedeva di valutare la divisione di `backend-architecture.md` (13,4 KB) in Vertical Slice e Clean.
**Cosa:** in `osservabilita.md` (1.4) il glob diventa `**/Dockerfile*`. Divisione: decisione dell'utente di non farla. Le sezioni pesano 1,7 KB (§2a Vertical Slice), 8,2 KB (§2b Clean) e 3 KB (§2c comune): il guadagno sarebbe di circa 8 KB solo nei progetti Vertical Slice, contro un modulo in più, la scelta all'avvio in `regole.mjs`, i rimandi §2a/§2b/§2c da aggiornare e una migrazione per i progetti esistenti.
**Dove:** `.claude/rules/osservabilita.md`, `CHANGELOG.md`.
**Verifica:** i pattern compose di `osservabilita.md` e `docker.md` coincidono già. Test del plugin: esito nel riepilogo del passo.
**Note:** la divisione si può riprendere in futuro, con un piano a parte.

### Regole allineate al funzionamento di Claude Code: subagent, plan mode e domanda unica

**Perché:** passo 7 della Fase 3 (issue #197, padre #190). `lavoro.md` vietava i subagent di iniziativa senza dire come si concilia con il plan mode, che prevede gli agent Explore e Plan; la regola di `AskUserQuestion` (una domanda per chiamata) poteva scontrarsi con le istruzioni del plan mode; §6.3 chiedeva di mostrare il codice modificato, che con Edit e Write è già visibile (token pagati due volte). Ogni modifica è stata approvata dall'utente, una per volta.
**Cosa:**
- `lavoro.md` (1.8): il divieto di subagent di iniziativa vale anche in plan mode (Explore e Plan solo su richiesta o se previsti dal `CLAUDE.md`); la riga sul plan mode rimanda alla regola sui subagent e alla domanda unica.
- `core.md` (4.7) e riepilogo nel `CLAUDE.md`: anche in plan mode, o se un'altra istruzione suggerisce il contrario, prevale la regola di una sola domanda per chiamata di `AskUserQuestion`.
- `workflow.md` (1.2) e la versione breve `_template/rules-standard/workflow.md` (1.2), §6.3: si modifica solo la parte necessaria e nel messaggio non si ripete il codice già visibile nel diff; il codice si mostra in chat solo se non passa da Edit o Write, o su richiesta.
**Dove:** `.claude/rules/lavoro.md`, `.claude/rules/core.md`, `.claude/rules/workflow.md`, `_template/rules-standard/workflow.md`, `CLAUDE.md`, `CHANGELOG.md`.
**Verifica:** test del plugin: esito nel riepilogo del passo.
**Note:** i progetti che hanno già copiato le regole le ricevono con `/kit:regole` o con la sincronizzazione all'avvio.

### Mappa unica di skill, hook e regole

**Perché:** passo 6 della Fase 3 (issue #196, padre #190). `docs/skill.md` copriva solo le skill; cosa blocca o avvisa ogni hook, e quando, era sparso tra `README.md` e il codice, e mancava una tabella di quando si carica ogni modulo per profilo e tipo di progetto.
**Cosa:** nuovo `docs/mappa-kit.md` con tre parti: le skill (una riga ciascuna, con il rimando a `docs/skill.md`), gli hook (evento, a cosa si applicano, script, se bloccano o avvisano, e il dettaglio di `guard-commands`, `guard-write`, `check-write` e `session-close`) e le regole (moduli sempre in contesto, moduli con `paths:`, cartella di ogni modulo per profilo e tipo di progetto, moduli opzionali, solo Git). Il `README.md` la collega.
**Dove:** `docs/mappa-kit.md` (nuovo), `README.md`, `CHANGELOG.md`.
**Verifica:** i dati vengono da `hooks/hooks.json`, dalle intestazioni degli script, da `_template/moduli.json`, dalle intestazioni `paths:` dei moduli e dalla logica di copia di `regole.mjs`. Test del plugin: esito nel riepilogo del passo.
**Note:** la mappa è scritta a mano: si può rompere se cambiano gli hook o il manifest. Un controllo automatico della coerenza non c'è; se lo vuoi è una issue a parte.

### Prerequisiti, KIT_CONFIG_TEMPLATE_DIR e disinstallazione nel README

**Perché:** passo 5 della Fase 3 (issue #195, padre #190). `KIT_CONFIG_TEMPLATE_DIR` era nominata solo di passaggio, ma `regole` e `avvia-progetto` si fermano senza; mancavano prerequisiti, avvertenze, disinstallazione e diagnosi dei problemi.
**Cosa:** quattro sezioni nuove nel `README.md`: «Prerequisiti» (Claude Code e sistemi supportati, Node nel `PATH`, git, `gh`, repository remoto per `/kit:avvia-progetto` nei profili `standard` e `strutturato`), «Cartella del template» (clone, impostazione su Windows e su macOS/Linux, riavvio, cosa succede senza), «Disinstallazione» e «Se qualcosa non funziona».
**Dove:** `README.md`, `CHANGELOG.md`.
**Verifica:** comandi di disinstallazione, sistemi supportati e `claude --debug` letti sulla documentazione ufficiale di Claude Code il 2026-12-09; requisiti di Node dedotti dal codice degli script (solo moduli integrati, nessun import da `node:util`). Test del plugin: esito nel riepilogo del passo.
**Note:** la issue indicava Node 18.3 «per `parseArgs`», ma `regole.mjs` ha un proprio `parseArgs` e non usa `node:util`: il README indica quindi una LTS ancora supportata (provato con Node 24) e non un minimo. Il blocco `env` di `settings.json` come alternativa alla variabile di sistema non è verificato per gli hook. macOS e Linux non sono stati provati.

### global.json per fissare l'SDK .NET 10 nel template

**Perché:** passo 4 della Fase 3 (issue #194, padre #190). Il template non aveva un `global.json`, benché `backend-regole.md` («Pacchetti») lo imponga: sulla macchina ci sono gli SDK 10.0.405 e 11.0.101 e `dotnet new` produceva `net11.0`, contro la regola .NET 10 / C# 14. Decisione dell'utente: versione fissa .NET 10.
**Cosa:** nuovo `_template/global.example.json` (SDK `10.0.100`, `rollForward: latestFeature`, `allowPrerelease: false`: accetta qualsiasi 10.0.x e mai l'11). `avvio-progetto.md` (§4b) dice che per un backend .NET Claude lo copia come `global.json` nella root della soluzione, senza domanda e senza sovrascrivere un file esistente. Il file è tra quelli di consultazione copiati dallo script `regole`.
**Dove:** `_template/global.example.json` (nuovo), `_template/avvio-progetto.md`, `plugins/kit/scripts/lib/layout.mjs`, `plugins/kit/skills/regole/SKILL.md`, `CHANGELOG.md`.
**Verifica:** con il file in una cartella di prova `dotnet --version` dà 10.0.405, senza dà 11.0.101. Test del plugin eseguiti (esito nel riepilogo del passo).
**Note:** il passaggio a una nuova versione di .NET richiede di aggiornare insieme regole e `global.example.json`. Il file ha estensione `.example.json` per non fissare l'SDK dentro `_template/` di questo repository.

### Workflow di controllo del titolo delle PR verso develop

**Perché:** passo 3 della Fase 3 (issue #193, padre #190). Il lint dei commit era citato in `rules-standard/git-flusso.md` e in `pr-main`, ma in `_template/ci/` non esisteva un workflow. Decisione dell'utente: controllare il titolo della PR, che con lo squash diventa il commit, senza richiedere Node nei progetti solo .NET.
**Cosa:** nuovo `_template/ci/pr-title.yml` con `amannn/action-semantic-pull-request` (licenza MIT, v6.1.4) fissata al commit SHA, solo su PR verso `develop`, permesso `pull-requests: read`, nessun checkout. Tipi di `git-flusso.md` (senza `style`), descrizione in minuscolo e senza punto finale. Il file è nell'elenco dei file di consultazione copiati dallo script `regole`. I riferimenti nelle regole parlano ora di «lint del titolo».
**Dove:** `_template/ci/pr-title.yml` (nuovo), `_template/rules-standard/git-flusso.md`, `_template/avvio-progetto.md`, `plugins/kit/skills/pr-main/SKILL.md`, `plugins/kit/scripts/lib/layout.mjs`, `CHANGELOG.md`.
**Verifica:** licenza, versione e SHA letti sul repository ufficiale il 2026-12-09 (da rifare al primo uso, `core.md` §3); espressione della descrizione provata su esempi; workflow eseguito su GitHub dall'utente, con esito positivo (2026-12-17). Esito dei test del plugin nel riepilogo del passo.
**Note:** la lunghezza massima di 72 caratteri e il tipo `merge` non sono controllati dal workflow. Non controlla i singoli commit del branch: restano al hook `guard-commands` in locale.

### Ripristino NuGet condizionale nel workflow CI di esempio

**Perché:** passo 2 della Fase 3 (issue #192, padre #190). `_template/ci/ci.yml` lanciava sempre `dotnet restore --locked-mode`, che fallisce nei progetti senza `packages.lock.json`. La skill `verifica` lo rende già condizionale.
**Cosa:** il passo di ripristino usa `--locked-mode` solo se `git ls-files '*packages.lock.json'` trova almeno un lock file (a qualsiasi profondità), altrimenti `dotnet restore`.
**Dove:** `_template/ci/ci.yml`, `CHANGELOG.md`.
**Verifica:** logica di rilevamento provata a mano in un repository temporaneo (senza lock file, con un lock file in `src/Api`, dopo la rimozione). Il workflow è stato eseguito su GitHub dall'utente, con esito positivo (2026-12-17); nessun test del plugin lo copre. Test del plugin 290/290.
**Note:** nessuna modifica a `README.md`, che non descrive il passo.

### Permessi di esempio corretti in settings.example.json

**Perché:** passo 1 della Fase 3 (issue #191, padre #190). Il permesso per `dotnet format` non corrispondeva al comando reale di `verifica`, mancavano gli allow di sola lettura (le skill si fermavano sui prompt), i deny erano asimmetrici tra `Read` ed `Edit` e `.env` era protetto solo nella root.
**Cosa:** sintassi con lo spazio prima dell'asterisco (`Bash(dotnet build *)`); allow per `dotnet format` in sola verifica (con e senza soluzione), `dotnet restore`, `git show`, `git branch --show-current` e `--list`, `gh issue list`, `gh pr view`; deny di `Read` e `Edit` identici, con pattern `**/` (anche `src/Api/.env`), più `.env.test` e `secrets/`, `id_rsa*` anche in modifica.
**Dove:** `_template/settings.example.json`, `_template/avvio-progetto.md` (descrizione del file), `CHANGELOG.md`.
**Verifica:** sintassi dei permessi controllata sulla documentazione di Claude Code; JSON valido; test del plugin eseguiti (esito sotto nel riepilogo del passo).
**Note:** le varianti `.env.*` restano elencate una per una, così `.env.example` resta leggibile. `git branch` non è consentito in forma libera, perché `-D` cancella branch.
