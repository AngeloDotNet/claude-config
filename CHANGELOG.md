# Changelog

Registro delle modifiche alle regole del template: un titolo per giorno, con una sottosezione per intervento (cosa, dove e perché). Più recente in alto. Le voci fino al 15 novembre 2026 sono archiviate in `docs/changelog/` (un file per mese).

## 2026-12-16

### Rilascio 3.9.0
**Aggiunto:** regole per lo sviluppo mobile (`mobile.md` 1.1: scelta della tecnologia, store, aggiornamenti, offline, push e test); continuous delivery fino all'artefatto pubblicato (pipeline dal tag a immagine, SBOM, attestazione e bundle di migrazione, promozione per digest, feature flag), SLI/SLO, retention dei log applicativi e registro immagini come campi del `CLAUDE.md`, workflow di esempio `_template/ci/release.yml`; guida `docs/migrazione-primeng-material.md`; regole su GDPR operativo (destinatari esterni, consensi), politica di versionamento delle API e performance del frontend; regressione visiva opzionale, Storybook su proposta, accessibilità di PDF ed Excel, RTL e processo di traduzione.
**Modificato:** la libreria UI dei progetti nuovi è Angular Material con il CDK al posto di PrimeNG; i progetti esistenti restano su PrimeNG 21 finché non si concorda la migrazione; i progetti nuovi partono da .NET LTS; `.editorconfig` torna alle regole di stile precedenti; `pr-develop` con descrizione nello stile delle skill invocabili; versioni di `core.md` 4.10, `frontend.md` 1.24, `frontend-sicurezza-test.md` 1.4, `backend.md` 1.21, `operativita.md` 1.6 e `osservabilita.md` 1.5.
**Corretto:** nessuna correzione.
**Sicurezza:** nessuna modifica. Le regole mobile, frontend e Material non sono state provate su un progetto reale e le fonti esterne sono «non verificato» in `docs/fonti.md`.

### Frontend: regressione visiva, Storybook, aggiornamento della libreria UI, accessibilità dei documenti, traduzione e RTL
**Perché:** cinque voci tolte dalla #213 restavano senza regola.
**Cosa:** regressione visiva opzionale con Playwright, baseline aggiornate solo su richiesta; Storybook e design system solo su proposta con più app o team; aggiornamento della libreria UI neutro rispetto a PrimeNG e Angular Material; dichiarazione di accessibilità solo per servizi pubblici e requisiti minimi per PDF ed Excel esportati; RTL solo con una lingua RTL supportata, pseudolocalizzazione in sviluppo e processo di traduzione chiesto all'utente.
**Dove:** `frontend.md` (1.23), `frontend-sicurezza-test.md` (1.3), `docs/fonti.md` (fonti «non verificato»). Issue #245.
**Verifica:** `node --test plugins/kit/tests/*.test.mjs`: 405/405; `git diff --check` pulito.
**Note:** le regole non sono state provate su un progetto reale; `frontend.md` e `frontend-sicurezza-test.md` saranno toccati anche dalla migrazione a Material (#250): attesi conflitti da risolvere.

### Sviluppo mobile: tecnologia, store, aggiornamenti, offline, push e test
**Perché:** `mobile.md` copriva solo la sicurezza (MASVS): mancavano scelta della tecnologia, pubblicazione e firma, aggiornamenti, offline, notifiche push e prove su dispositivo.
**Cosa:** sei sezioni nuove (versione 1.1): criteri di scelta senza decidere al posto dell'utente; account store a carico dell'utente e chiavi di firma fuori dal repository; versione minima supportata e backend rilasciato prima; offline con scritture idempotenti e conflitti decisi per dato; push senza dati personali nel payload; matrice di dispositivi e prove da fare sempre.
**Dove:** `.claude/rules-optional/mobile.md`, `docs/fonti.md` (fonti dichiarate «non verificato»). Issue #216.
**Verifica:** `node --test plugins/kit/tests/*.test.mjs`: 405/405; `git diff --check` pulito.
**Note:** costi e condizioni di store e servizi push, limiti delle PWA su iOS e licenze dei framework non sono stati letti alla fonte; le regole non sono state provate su un progetto mobile reale.

## 2026-12-14

### Angular Material al posto di PrimeNG
**Perché:** PrimeNG dalla 22 non è open source e il kit ammette solo licenze permissive; la 21 richiede Angular 21, in LTS fino a giugno 2027.
**Cosa:** la libreria UI è Angular Material con il CDK. Temi, icone, testi e date di Material, tabelle lato server e conversione della paginazione; messaggi globali su `MatSnackBar` (l'errore con `traceId` resta aperto, gli altri in coda); deroga `style-src` motivata dagli stili di Angular; Google Fonts di `ng add` da rimuovere; i progetti esistenti restano su PrimeNG 21 (mai le versioni `-lts`, `primeicons` fermo alla 7 e `@primeuix/themes` alla 2) finché non si concorda la migrazione, descritta in una guida nuova.
**Dove:** `core.md`, `contratto.md`, `frontend.md`, `frontend-angular.md`, `frontend-sicurezza-test.md`, `security-backend.md`, `workflow.md`, `documentazione.md` (anche le versioni di `_template/rules-standard/`), `feature-workflow.md`, `CLAUDE.md`, `_template/avvio-progetto.md`, `README.md`, `docs/migrazione-primeng-material.md`, `docs/fonti.md`. Issue #250.
**Verifica:** `node --test plugins/kit/tests/*.test.mjs _template/ci/*.test.mjs`: 409/409; `git diff --check` pulito.
**Note:** regole e guida non sono state provate su un'applicazione Angular. È un cambio che i progetti esistenti devono affrontare: la versione del rilascio (ADR 0014) è da decidere.

### Continuous delivery fino all'artefatto pubblicato
**Perché:** la pipeline di release era solo accennata e mancavano promozione tra ambienti, obiettivi di servizio, retention dei log applicativi, runbook operativo e fine supporto di .NET.
**Cosa:** pipeline dal tag fino a immagine, SBOM, attestazione e bundle di migrazione; promozione per digest; feature flag nel rilascio; CD sui server, infrastruttura come codice e anteprime fuori ambito; runbook operativo; SLI/SLO, alert applicativi e retention dei log concordati per progetto; progetti nuovi su .NET LTS e segnalazione delle versioni fuori supporto.
**Dove:** `operativita.md`, `osservabilita.md`, `backend.md`, `CLAUDE.md`, `_template/avvio-progetto.md`, `_template/ci/release.yml`, `plugins/kit/scripts/lib/layout.mjs`, `docs/fonti.md`. Issue #215.
**Verifica:** `node --test plugins/kit/tests/*.test.mjs _template/ci/*.test.mjs`: 409/409.
**Note:** nei repository privati niente attestazione (richiede Enterprise Cloud); il workflow di esempio non è stato eseguito su GitHub; la fine supporto di PrimeNG resta da decidere (issue #250).

## 2026-12-12

### GDPR: ciò che si fa dal codice
**Perché:** le regole coprivano inventario, retention, cancellazione ed esportazione, ma non i destinatari esterni, le segnalazioni al titolare (DPIA, registro, accordi, trasferimenti) né i consensi lato server.
**Cosa:** destinatari esterni nell'inventario; segnalazioni al titolare senza redigere documenti; storico dei consensi per chi ha un profilo, con diniego se il consenso manca.
**Dove:** `security-avanzata.md`, `frontend.md`, `plugins/kit/skills/revisione/temi/gdpr-dati.md`, `docs/fonti.md`. Issue #214.
**Verifica:** `node --test plugins/kit/tests/*.test.mjs`: 405/405; `git diff --check` pulito.
**Note:** non è consulenza legale; la modifica al tema della revisione non è stata provata con uno scenario.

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
**Note:** il passo di CI è commentato perché script e cartella dipendono dal progetto; non è stato eseguito in una CI.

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
**Verifica:** licenza, versione e SHA letti sul repository ufficiale il 2026-12-09 (da rifare al primo uso, `core.md` §3); espressione della descrizione provata su esempi; workflow non eseguito su GitHub. Esito dei test del plugin nel riepilogo del passo.
**Note:** la lunghezza massima di 72 caratteri e il tipo `merge` non sono controllati dal workflow. Non controlla i singoli commit del branch: restano al hook `guard-commands` in locale.

### Ripristino NuGet condizionale nel workflow CI di esempio

**Perché:** passo 2 della Fase 3 (issue #192, padre #190). `_template/ci/ci.yml` lanciava sempre `dotnet restore --locked-mode`, che fallisce nei progetti senza `packages.lock.json`. La skill `verifica` lo rende già condizionale.
**Cosa:** il passo di ripristino usa `--locked-mode` solo se `git ls-files '*packages.lock.json'` trova almeno un lock file (a qualsiasi profondità), altrimenti `dotnet restore`.
**Dove:** `_template/ci/ci.yml`, `CHANGELOG.md`.
**Verifica:** logica di rilevamento provata a mano in un repository temporaneo (senza lock file, con un lock file in `src/Api`, dopo la rimozione). Il workflow non è stato eseguito su GitHub: non c'è un test del plugin che lo copra. Test del plugin 290/290.
**Note:** nessuna modifica a `README.md`, che non descrive il passo.

### Permessi di esempio corretti in settings.example.json

**Perché:** passo 1 della Fase 3 (issue #191, padre #190). Il permesso per `dotnet format` non corrispondeva al comando reale di `verifica`, mancavano gli allow di sola lettura (le skill si fermavano sui prompt), i deny erano asimmetrici tra `Read` ed `Edit` e `.env` era protetto solo nella root.
**Cosa:** sintassi con lo spazio prima dell'asterisco (`Bash(dotnet build *)`); allow per `dotnet format` in sola verifica (con e senza soluzione), `dotnet restore`, `git show`, `git branch --show-current` e `--list`, `gh issue list`, `gh pr view`; deny di `Read` e `Edit` identici, con pattern `**/` (anche `src/Api/.env`), più `.env.test` e `secrets/`, `id_rsa*` anche in modifica.
**Dove:** `_template/settings.example.json`, `_template/avvio-progetto.md` (descrizione del file), `CHANGELOG.md`.
**Verifica:** sintassi dei permessi controllata sulla documentazione di Claude Code; JSON valido; test del plugin eseguiti (esito sotto nel riepilogo del passo).
**Note:** le varianti `.env.*` restano elencate una per una, così `.env.example` resta leggibile. `git branch` non è consentito in forma libera, perché `-D` cancella branch.

## 2026-12-05

### Rilascio 3.7.0
**Aggiunto:** helper condivisi del plugin `kit` (`lib/io.mjs` per lettura e scrittura JSON atomica con BOM e retry su Windows, `lib/secrets.mjs` per i pattern dei segreti); gestione dei piani come issue padre con il gate della riga `gh`; regola di auto-miglioramento in ogni skill.
**Modificato:** `git-flusso.md` diviso, con PR, rilascio e skill in `git-pr-rilascio.md` (non caricato da solo); regole e moduli con versione in ogni file; hook e script del plugin adeguati ai nuovi helper.
**Corretto:** hook più robusti (BOM, stato condiviso, lock, sincronizzazione), aggiramenti dell'hook dei comandi chiusi (virgolette, wrapper, branch, push), falsi positivi dei pattern vietati, messaggi di commit in tutte le forme, scarto delle modifiche sull'intero albero bloccato.
**Sicurezza:** segreti: token noti (GitHub, Slack, Stripe, npm), file sensibili e scritture da comando; `gh api` e comandi `gh` non ammessi bloccati.

## 2026-12-03

### Project del repository per il piano, con il gate della riga gh

**Perché:** richiesta dell'utente. Il piano di lavoro (issue padre e sub-issue) deve restare sulla stessa traccia anche nella vista di pianificazione di GitHub. Serviva una regola che permettesse a Claude di collegarvi le issue, senza estendere a tutto il repository il divieto di gestione.

**Cosa:**
- `git-flusso.md`: eccezione in «Integrazione GitHub». Claude crea e collega a un Project del repository solo la issue padre e le sub-issue del piano, e ne aggiorna lo stato. Il Project si crea una sola volta per repository, dopo il via dell'utente, con la riga fissa `GitHub Project del repository: sì/no` nel `CLAUDE.md`. Impostazioni e accessi restano vietati.
- `workflow.md` §6, punto 15a: la padre e le sub-issue si aggiungono al Project appena create; senza riga autorizzata il piano resta solo su GitHub.
- `guard-commands.mjs`: i comandi `gh project` di scrittura (create, edit, close, link, unlink, item-*) passano dal gate della riga «GitHub CLI». La lettura è libera. `gh project delete` è sempre bloccato, come `gh issue delete`.
- Il template `_template/rules-standard/git-flusso.md` ha la stessa eccezione in forma breve.

**Dove:** `.claude/rules/git-flusso.md`, `_template/rules-standard/git-flusso.md`, `.claude/rules/workflow.md`, `plugins/kit/scripts/guard-commands.mjs`, `plugins/kit/tests/github-project.test.mjs` (nuovo), `README.md`, `CHANGELOG.md`. Piano: issue #173, con le sub-issue #174-#178.

**Verifica:** `node --test plugins/kit/tests/*.test.mjs`: 290/290, di cui 4 nuovi sul gate dei Project. Le modifiche non sono committate.

**Note:** il Project di questo repository non è ancora creato: è il passo 5 (#178), da discutere con l'utente. Il token `gh` ha lo scope `project` dal 2026-12-03.

### Assegnatario, etichette e documentazione del Project

**Perché:** richiesta dell'utente. Ogni issue deve tornare al suo account, le etichette devono essere controllate, e la documentazione (wiki compresa) deve descrivere il Project prima del passo 5.

**Cosa:**
- `git-flusso.md`: ogni issue che Claude apre o aggiorna è assegnata all'account dell'utente, senza eccezioni. Le etichette sono quelle esistenti; una nuova si propone e si crea solo dopo il sì dell'utente, ogni volta.
- `git-flusso.md`: il nome del Project è fisso, `<nome repository> - Backlog`.
- Il hook blocca `gh project delete` e `gh issue delete` sempre; le scritture su Project passano dal gate della riga `GitHub CLI`.
- Il template `_template/rules-standard/git-flusso.md` e `_template/rules-standard/workflow.md` (punto 15) riportano le stesse regole in forma breve.
- Wiki (`wiki/docs/claude-config/`, repository separato, non committata): `plugin.md` (guard-commands, Integrazione GitHub: Project, assegnatario, etichette), `funzionamento.md` (Fa da solo), `manutenzione.md` (automazioni).

**Dove:** `.claude/rules/git-flusso.md`, `_template/rules-standard/git-flusso.md`, `_template/rules-standard/workflow.md`, `README.md`, `CHANGELOG.md`; wiki come sopra. Piano: issue #173.

**Verifica:** testo delle regole e della wiki; nessun codice nuovo in questo passo. Suite di test: 290/290 già verificata con il passo 3.

**Note:** il Project di questo repository non è ancora creato (passo 5, #178). Le etichette `P1`-`P3` non esistono ancora nel repository.

### Regola di auto-miglioramento in ogni skill del plugin `kit`

**Perché:** richiesta dell'utente. Una correzione o un risultato apprezzato durante una skill andavano persi a fine sessione. Ora Claude chiede se diventano una regola permanente della skill, e la skill cambia solo dopo un sì esplicito.

**Cosa:**
- Ogni `SKILL.md` chiude con la sezione «Auto-miglioramento (sempre attivo)»: se l'utente corregge l'output o apprezza un risultato, Claude non modifica la skill da sé e pone una sola domanda («Vuoi che questo diventi una regola permanente di questa skill?»).
- Solo con un sì esplicito aggiorna il `SKILL.md` (o il file di riferimento pertinente) con `anthropic-skills:skill-creator`, includendo la correzione, la regola o l'esempio. Una risposta ambigua non vale come sì.
- Le quattro skill con `disallowed-tools: Edit Write NotebookEdit` (`buongiorno`, `modelli`, `revisione`, `verifica`) hanno una riga in più: l'aggiornamento approvato si fa con `skill-creator` fuori da quell'esecuzione, in una sessione in cui la modifica è consentita.
- La regola vale solo per le 11 skill di questo repository: le skill esterne non si toccano.

**Dove:** `plugins/kit/skills/*/SKILL.md` (11 file), `docs/skill.md`, `CHANGELOG.md`; wiki: `docs/claude-config/plugin.md`.

**Verifica:** `node --test plugins/kit/tests/*.test.mjs`: 286/286. La regola non è stata ancora provata in una sessione reale.

**Note:** i file hanno fine riga CRLF come prima. Le modifiche non sono committate; sei skill (`avvia-progetto`, `buonasera`, `commit-passo`, `pr-develop`, `pr-main`, `rilascio`) avevano già modifiche in corso non committate.

## 2026-12-02

### Voci «chiesto, non presunto» chiuse per tipo di progetto

**Perché:** punto 18 di `ANALISI-MIGLIORAMENTI.md`. Il `CLAUDE.md` ha 27 voci da chiedere o concordare, e solo il profilo `mini` aveva dei default. In un progetto solo frontend restavano a segnaposto, in attesa di domanda, anche tutte le voci backend, e viceversa. Decisione dell'utente: chiusura per tipo, senza default nuovi.

**Cosa:**
- All'avvio le voci che non riguardano il «Tipo» si compilano con `non applicabile (tipo)`, senza domanda: le voci backend in un progetto solo frontend, quelle frontend in uno solo API, entrambe in solo Git.
- «Sviluppo mobile» resta da chiedere anche in un progetto solo API.
- Se il tipo cambia, le voci tornano a segnaposto.
- `/kit:avvia-progetto` applica la chiusura al passo 5, e il campo «Tipo» del `CLAUDE.md` la ricorda.

**Dove:** `_template/avvio-progetto.md` (§1b), `plugins/kit/skills/avvia-progetto/SKILL.md`, `CLAUDE.md`, `CHANGELOG.md`.

**Verifica:** `node --test plugins/kit/tests/*.test.mjs`: 286/286.

### `git-flusso.md` diviso: PR, rilascio e skill in un modulo non caricato

**Perché:** punto 17 di `ANALISI-MIGLIORAMENTI.md`. Nel profilo `strutturato` si caricavano sempre circa 105 KB di regole. `git-flusso.md` (27 KB) conteneva anche pull request, rilascio e skill, che servono solo in quei momenti. `core.md` §6.5 e `workflow.md` 15a erano righe da 1.600 e 2.500 caratteri. Decisione dell'utente: dividere `git-flusso.md` e spezzare le righe lunghe.

**Cosa:**
- «Pull Request», «Rilascio», «Skill del plugin `kit` per commit e PR» ed «Esempio di riferimento» passano nel nuovo `git-pr-rilascio.md`. Il modulo sta in `.claude/rules-optional/` in ogni profilo e nella modalità solo Git (manifest: opzionale, `copiaSempre`, `soloGit`) e non si carica da solo.
- Le skill `/kit:pr-develop`, `/kit:pr-main` e `/kit:rilascio` lo leggono con `Read` come primo passo; fuori dalle skill Claude lo legge prima di una PR, di un tag o di un rilascio.
- `git-flusso.md` (1.4) passa da 27 a 19 KB e tiene un rimando. I rimandi a «Rilascio» e «Pull Request» in regole, skill, `guard-commands` e documentazione puntano al file nuovo.
- `regole.mjs`, nella modalità solo Git, mette in `rules-optional/` i moduli che il template tiene lì.
- `core.md` §6.5 e `workflow.md` 15a diventano un elenco, con lo stesso contenuto.

**Dove:** `.claude/rules/git-flusso.md` (1.4), `.claude/rules-optional/git-pr-rilascio.md` (nuovo, 1.0), `_template/rules-standard/git-flusso.md` (1.4), `_template/moduli.json`, `plugins/kit/scripts/regole.mjs`, `plugins/kit/scripts/guard-commands.mjs` (solo testi), `plugins/kit/skills/pr-develop/SKILL.md`, `pr-main/SKILL.md`, `rilascio/SKILL.md`, `buonasera/documentazione.md`, `plugins/kit/tests/regole.test.mjs`, `.claude/rules/core.md` (4.6), `.claude/rules/workflow.md` (1.1), `CLAUDE.md`, `_template/avvio-progetto.md`, `README.md`, `docs/skill.md`, `CHANGELOG.md`.

**Verifica:** `node --test plugins/kit/tests/*.test.mjs`: 286/286.

**Note:** nei progetti con la sincronizzazione attiva il modulo nuovo arriva come modulo aggiunto dal template. Il file `dettaglio/git-flusso.md` dello `standard` non contiene più PR e rilascio, che stanno in `git-pr-rilascio.md`.

### Duplicazioni consolidate con un solo proprietario

**Perché:** punto 14 di `ANALISI-MIGLIORAMENTI.md`. Le stesse regole stavano in più file e rischiavano di divergere. Una differenza c'era già: `rm -rf` era vietato in `git-flusso.md` ma non nel riassunto di `core.md` §5c. Decisione dell'utente: i quattro consolidamenti proposti.

**Cosa:**
- «Dati e Segreti»: il proprietario è `security.md`. `security-strutturato.md` toglie le tre voci ripetute e tiene un rimando e il solo dettaglio del profilo.
- Input malevoli: la riga base resta in `security.md` e rimanda all'elenco di `security-avanzata.md`, «Test di sicurezza di base». La checklist di `qualita.md` punta lì.
- `no-store`: il proprietario è `security-backend.md`, già citato da `backend-regole.md`; nessuna modifica.
- Git minimo: `core.md` §5c aggiunge `rm -rf` (e `Remove-Item -Recurse -Force`) ai Vietati, come `git-flusso.md` e l'hook.

**Dove:** `.claude/rules/security.md` (3.4), `.claude/rules/security-strutturato.md` (1.7), `.claude/rules/qualita.md` (1.4), `.claude/rules/core.md` (4.6), `CHANGELOG.md`.

**Verifica:** `node --test plugins/kit/tests/*.test.mjs`: 286/286.

### Rimandi nel profilo mini e test dei rimandi esteso

**Perché:** punti 9 e 16 di `ANALISI-MIGLIORAMENTI.md`.
- Nel profilo `mini`, moduli sempre caricati (`lavoro.md`, `security.md`, i moduli backend) rimandano a punti del §6 che stanno in `workflow.md`, spostato in `rules-optional/`. Il test dei rimandi controllava solo il template completo.
- Il test non copriva i link markdown relativi né i percorsi del repository citati, e saltava `docs/devto`, una cartella che non esiste.

Decisione dell'utente: una regola generale, senza riscrivere i rimandi.

**Cosa:**
- Nella «Mappa» di `core.md`: i moduli spostati restano in `.claude/rules-optional/` (e in `dettaglio/` per lo `standard`), e un rimando a loro si legge da lì con `Read`.
- Nuovo test per ciascun profilo: copia il template con tutte le opzioni e verifica che ogni modulo citato dai moduli caricati sia presente in `rules/` o `rules-optional/`, tranne gli opzionali su richiesta. I rimandi a `core.md` §6 richiedono `workflow.md`.
- Il test controlla anche i link markdown relativi e i percorsi `_template/…` e `plugins/kit/…` citati. Gli altri percorsi sono spesso file del progetto di destinazione e restano fuori.
- Tolta l'esclusione di `docs/devto`.

**Dove:** `.claude/rules/core.md` (4.6), `plugins/kit/tests/refs.test.mjs`, `CHANGELOG.md`.

**Verifica:** `node --test plugins/kit/tests/*.test.mjs`: 286/286.

### Versione in ogni modulo, versioni brevi allineate

**Perché:** punto 15 di `ANALISI-MIGLIORAMENTI.md`. `workflow.md`, `feature-workflow.md`, `backend-email.md` e `backend-infra.md` non avevano versione, quindi il confronto con il template non poteva dire se erano superati. Le versioni brevi dello `standard` non coincidevano con il testo completo: `documentazione` 1.2 contro 1.4, `qualita` 1.3 contro 1.4, `workflow` 1.0 senza controparte.

**Cosa:**
- Riga di versione aggiunta ai quattro moduli: `workflow.md` 1.1, gli opzionali 1.0.
- Le versioni brevi hanno la stessa versione del testo completo.
- Due test nuovi in `moduli.test.mjs`: ogni modulo del manifest dichiara versione e data, e ogni versione breve ha la versione del suo testo completo.

**Dove:** `.claude/rules/workflow.md` (1.1), `.claude/rules-optional/feature-workflow.md`, `backend-email.md`, `backend-infra.md` (1.0), `_template/rules-standard/documentazione.md` (1.4), `qualita.md` (1.4), `workflow.md` (1.1), `plugins/kit/tests/moduli.test.mjs`, `CHANGELOG.md`.

**Verifica:** `node --test plugins/kit/tests/*.test.mjs`: 281/281.

### Piano di lavoro senza `gh` in un file locale escluso da git

**Perché:** punto 12 di `ANALISI-MIGLIORAMENTI.md`. §6.15a imponeva il piano come issue padre, ma senza la GitHub CLI Claude non può aprire issue. Il ripiego esisteva solo per le serie di commit. Decisioni dell'utente: un file non tracciato, escluso con `.git/info/exclude`.

**Cosa:**
- Senza `gh` il piano, nello stesso formato, va in `.claude/piano-locale.md`, con i passi numerati e il loro stato.
- Prima di crearlo Claude aggiunge da sé la riga a `.git/info/exclude`: è locale e non tocca file tracciati.
- Il file si aggiorna a ogni passo, si rilegge a inizio sessione (§6.16) e si cancella senza conferma a piano concluso. §6.11 indica questa come l'unica eccezione al divieto di cancellare dati; il vecchio rimando ai «piani `.md`» era superato.
- «Commit multipli» (c) annota gli hash nel file locale, se esiste.
- Verificato che `guard-commands` e `guard-write` consentono la scrittura in `.git/info/exclude` e la cancellazione del file.

**Dove:** `.claude/rules/workflow.md`, `.claude/rules/core.md` (4.6), `.claude/rules/git-flusso.md` (1.3), `_template/rules-standard/workflow.md`, `CHANGELOG.md`.

**Verifica:** `node --test plugins/kit/tests/*.test.mjs`: 279/279.

### Mappa del §6, ASVS solo nel profilo strutturato, endpoint di salute

**Perché:** punti 10, 11 e 13 di `ANALISI-MIGLIORAMENTI.md`.
- La mappa di `core.md` diceva che `workflow.md` contiene i punti 15, 16, 19, 21 e 22 del §6, ma li contiene quasi tutti.
- La mappa ASVS era attribuita a `security-avanzata.md`, ma sta solo in `security-strutturato.md`. Il `CLAUDE.md` chiedeva il livello ASVS anche ai profili `standard` e `mini`, che non caricano quel file.
- `security-backend.md` parlava di `/health` e diceva che `docker.md` non prevede healthcheck, mentre `backend-regole.md` prevede `/health/live` e `/health/ready` per un monitor esterno.

Decisione dell'utente: livello ASVS solo nel profilo `strutturato`.

**Cosa:**
- La mappa di `core.md` elenca i punti del §6 di ciascun file.
- Le intestazioni di `security.md` e `security-backend.md` attribuiscono ASVS a `security-strutturato.md`.
- Il campo «Livello ASVS» si chiede solo nel profilo `strutturato`; negli altri vale «non applicato» ed esce dalle voci del `mini` che restano da chiedere.
- Gli endpoint operativi usano `/health/live` e `/health/ready`, creati solo con un monitor esterno e mai per un `HEALTHCHECK` nel container.

**Dove:** `.claude/rules/core.md` (4.6), `.claude/rules/security.md` (3.4), `.claude/rules/security-backend.md` (1.8), `CLAUDE.md`, `_template/avvio-progetto.md`, `CHANGELOG.md`.

**Verifica:** `node --test plugins/kit/tests/*.test.mjs`: 279/279.

### Campi del `CLAUDE.md` per le scelte che le regole fanno annotare

**Perché:** rilievo N17 di `ANALISI-MIGLIORAMENTI-2.md`. Alcune scelte che le regole fanno annotare nel `CLAUDE.md` non avevano un campo nel template, quindi finivano in punti diversi («Note per Claude», righe libere) o si perdevano. Decisione dell'utente: aggiungere tutti i campi proposti.

**Cosa:**
- Nuovi campi: «Forma di handler/servizio» e «Struttura degli unit test» (Scelte architetturali); Row-Level Security dentro «Multi-tenancy»; «Retention dei dati personali per categoria»; «Monitor esterno e health check» (Operatività); riga «Controllo licenze» nella tabella Comandi.
- Le regole rimandano al campo per nome, e `docker.md` non manda più l'health check in «Note per Claude».
- La tabella dei campi di `avvio-progetto.md` ha le righe nuove.
- Il budget del bundle aveva già un campo («Soglie di performance diverse dal default») e resta lì.

**Dove:** `CLAUDE.md`, `_template/avvio-progetto.md`, `.claude/rules/backend-architecture.md` (1.4), `backend-regole.md` (1.1), `qualita.md` (1.4), `security-avanzata.md` (2.6), `security-backend.md` (1.8), `.claude/rules-optional/docker.md` (1.9), `CHANGELOG.md`.

**Verifica:** `node --test plugins/kit/tests/*.test.mjs`: 279/279.

### CSP: `style-src` con PrimeNG

**Perché:** rilievo N15 di `ANALISI-MIGLIORAMENTI-2.md`. `security-backend.md` vietava `unsafe-inline` in tutta la CSP, ma PrimeNG in modalità styled inserisce `<style>` a runtime. Con la SPA statica e `autoCsp`, il default delle regole, l'hash copre solo gli script: con lo stack di default la regola non si poteva rispettare. Inoltre la scelta finiva in «Note per Claude» invece che nel campo «CSP della SPA statica». Decisione dell'utente: una deroga solo per gli stili.

**Cosa:**
- Con la SPA statica, `style-src 'self' 'unsafe-inline'` è ammesso come deroga motivata e registrata nel `CLAUDE.md`, mentre `script-src` resta rigido e Trusted Types resta attivo.
- Con `index.html` dinamico, il nonce vale anche per gli stili e si passa a PrimeNG con la sua opzione CSP. L'opzione è documentata per la v22 su primeng.dev (configurazione, «CSP › Nonce», letta il 2026-12-02). Il nome esatto della chiave si verifica sulla versione installata.
- Il campo «CSP della SPA statica» del `CLAUDE.md` ha la voce per `style-src`, e la scelta si registra lì.

**Dove:** `.claude/rules/security-backend.md` (1.8), `.claude/rules/frontend-sicurezza-test.md` (1.1), `CLAUDE.md`, `CHANGELOG.md`.

**Verifica:** `node --test plugins/kit/tests/*.test.mjs`: 279/279.

### Regole che davano Docker per scontato rese condizionali

**Perché:** rilievo N2 di `ANALISI-MIGLIORAMENTI-2.md`. Docker è opzionale (`docker.md` si attiva solo su richiesta), ma alcune regole lo presumevano. Una era un MUST di `frontend-angular.md` («l'app gira in container», «una sola immagine»), che senza Docker non si poteva rispettare. Decisione dell'utente: tenere il principio e legare la parte Docker a `docker.md` attivo.

**Cosa:**
- `frontend-angular.md`: la stessa build vale per tutti gli ambienti, con `config.json` a runtime; con Docker ne segue una sola immagine. La versione di Node coincide nella CI e, se c'è, nel Dockerfile.
- `osservabilita.md`: lo stack sta nel compose solo con Docker, altrimenti dove gira si concorda; i log vanno su stdout, con la rotazione di Docker solo con Docker.
- `operativita.md`: Trivy solo se il progetto produce immagini.
- `CLAUDE.md` del template: il comando di avvio dell'ambiente locale diventa un campo da scegliere.

**Dove:** `.claude/rules/frontend-angular.md` (1.1), `.claude/rules/osservabilita.md` (1.3), `.claude/rules/operativita.md` (1.5), `CLAUDE.md`, `CHANGELOG.md`.

**Verifica:** `node --test plugins/kit/tests/*.test.mjs`: 279/279.

### Moduli backend e frontend non più caricati dai file dell'altro lato

**Perché:** rilievo N11 di `ANALISI-MIGLIORAMENTI-2.md`. `**/.editorconfig` caricava tutti i moduli backend anche in un progetto solo frontend, dove `ng new` crea un `.editorconfig`. `**/package.json` caricava i moduli frontend anche in un progetto solo backend con husky. Ogni volta finivano nel contesto circa 90 KB di regole inutili. Decisione dell'utente: togliere entrambi.

**Cosa:** `**/.editorconfig` esce dai `paths:` dei moduli backend e `**/package.json` da quelli frontend. Restano in `contratto.md` e `feature-workflow.md`, che coprono i due lati. Le regole sugli analyzer nell'`.editorconfig` stanno in `security-avanzata.md`, sempre caricato nei profili `standard` e `strutturato`; dipendenze e licenze in `core.md` §3.

**Dove:** `.claude/rules/backend.md` (1.17), `backend-app.md` (1.12), `backend-architecture.md` (1.4), `backend-regole.md` (1.1), `security-backend.md` (1.8), `osservabilita.md` (1.3), `frontend.md` (1.20), `frontend-angular.md` (1.1), `frontend-sicurezza-test.md` (1.1), `.claude/rules-optional/backend-email.md`, `backend-infra.md`, `CHANGELOG.md`.

**Verifica:** `node --test plugins/kit/tests/*.test.mjs`: 279/279.

### Domanda sulla wiki una volta per sessione, mai nel profilo mini

**Perché:** rilievo N7 di `ANALISI-MIGLIORAMENTI-2.md`. Finché mancava la risposta, `prompt-start` iniettava la domanda sulla wiki a ogni prompt, anche in mezzo ad altre domande e anche nel profilo `mini`, dove `documentazione.md` non è caricato. Decisione dell'utente: una volta per sessione.

**Cosa:** `siteQuestion` tace nel profilo `mini` e, con il marcatore `<progetto>#sito` nello stato della sessione, si ripresenta solo al primo prompt di ogni sessione. Senza risposta torna alla sessione successiva. Il testo chiede di porla solo dopo le altre domande in sospeso. Allineati `documentazione.md` (1.4) e `README.md`.

**Dove:** `plugins/kit/scripts/lib/sito.mjs`, `plugins/kit/scripts/prompt-start.mjs`, `plugins/kit/tests/sito.test.mjs`, `.claude/rules/documentazione.md`, `README.md`, `CHANGELOG.md`.

**Verifica:** `node --test plugins/kit/tests/*.test.mjs`: 279/279 (tre test nuovi).

### Domanda sulla GitHub CLI alla prima operazione `gh`

**Perché:** rilievo N9 di `ANALISI-MIGLIORAMENTI-2.md`. Le regole facevano porre la domanda su `gh` alla prima PR o al primo rilascio, ma la prima operazione `gh` di un progetto è la rilettura delle issue a inizio sessione o la issue del piano. Il testo diceva inoltre che l'hook blocca solo `gh pr` e `gh release`, mentre blocca anche `gh issue` in scrittura. Decisione dell'utente: domanda alla prima operazione `gh`, di qualunque tipo, senza un nuovo promemoria.

**Cosa:** la domanda si pone alla prima operazione `gh` di qualunque tipo; §6.16 lo ricorda per la rilettura a inizio sessione. Il testo elenca le operazioni che l'hook blocca senza la riga nel `CLAUDE.md`.

**Dove:** `.claude/rules/git-flusso.md`, `.claude/rules/workflow.md`, `_template/rules-standard/git-flusso.md`, `_template/rules-standard/workflow.md`, `CHANGELOG.md`.

**Verifica:** `node --test plugins/kit/tests/*.test.mjs`: 276/276.

### Issue: sicurezza solo in chat, una issue padre per lavoro, via libera per tutto il piano

**Perché:** rilievi N1 e N8 di `ANALISI-MIGLIORAMENTI-2.md`.
- Le regole facevano aprire issue in autonomia per ogni problema trovato, anche per le vulnerabilità. Su un repository pubblico una issue rende nota la falla prima della correzione, contro `security-strutturato.md` («`SECURITY.md`»).
- Una funzionalità fullstack poteva produrre 15-25 issue e una decina di attese: issue padre del piano, sub-issue per fase e per commit, una seconda issue padre per le serie di tre o più commit.

Decisioni dell'utente:
- i problemi di sicurezza si segnalano solo in chat;
- una sola issue padre per lavoro, con una sub-issue per passo;
- un via libera per tutto il piano, che si può dichiarare.

**Cosa:**
- §6.22: i problemi di sicurezza non diventano issue. Claude li segnala in chat con gravità, file e righe, e l'utente decide.
- §6.15a: una sub-issue per passo, mai per commit, e una sola issue padre per lavoro, che anche le serie di commit riusano.
- §6.15d: con la dichiarazione esplicita «via libera per tutto il piano», Claude esegue i passi in sequenza e si ferma solo nei casi anomali. La dichiarazione vale per quel piano e Claude non la presume.
- Allineati `lavoro.md`, `security.md`, `git-flusso.md` («Integrazione GitHub», «Commit multipli» a), `feature-workflow.md`, la skill `commit-passo`, le versioni brevi e il promemoria di `prompt-start`.

**Dove:** `.claude/rules/workflow.md`, `.claude/rules/lavoro.md`, `.claude/rules/security.md`, `.claude/rules/git-flusso.md`, `.claude/rules-optional/feature-workflow.md`, `_template/rules-standard/workflow.md`, `_template/rules-standard/git-flusso.md`, `plugins/kit/skills/commit-passo/SKILL.md`, `plugins/kit/scripts/prompt-start.mjs`, `CHANGELOG.md`.

**Verifica:** `node --test plugins/kit/tests/*.test.mjs`: 276/276.

### Stash, merge su main e develop, avviso di cambio modello

**Perché:** `git stash drop`/`clear` e un `git merge` su `main` o `develop` perdono lavoro o chiudono git flow al posto dell'utente, e l'hook li lasciava passare (rilievo 2.5 di `ANALISI-MIGLIORAMENTI-2.md`). L'avviso «Cambio di modello nella sessione» scattava anche quando il modello diverso era solo quello di un subagent (rilievo 2.8). Decisioni dell'utente: bloccare stash e merge; contare solo la conversazione principale.

**Cosa:** `guard-commands` blocca `git stash drop`/`clear` e `git merge` sul branch `main` o `develop`, anche dopo un `git switch` nella stessa riga. Restano consentiti `--ff-only` e la chiusura di un merge in corso (`--abort`, `--continue`, `--quit`). Testo delle regole in `core.md` §5c, `git-flusso.md` e versione breve. `hasModelChange` ignora i subagent, che restano nel dettaglio di `/kit:modelli`.

**Dove:** `plugins/kit/scripts/guard-commands.mjs`, `plugins/kit/scripts/lib/modelli.mjs`, `plugins/kit/scripts/session-close.mjs`, `plugins/kit/tests/guards.test.mjs`, `plugins/kit/tests/modelli.test.mjs`, `.claude/rules/core.md`, `.claude/rules/git-flusso.md`, `_template/rules-standard/git-flusso.md`, `CHANGELOG.md`.

**Verifica:** `node --test plugins/kit/tests/*.test.mjs`: 276/276.

### Hook più robusti e meno costosi: BOM, stato condiviso, git e sincronizzazione

**Perché:** rilievi 2.7-2.11 e 2.13 di `ANALISI-MIGLIORAMENTI-2.md`.
- Un JSON salvato con BOM (PowerShell 5, Visual Studio) faceva fallire in silenzio la configurazione, il registro, il controllo delle traduzioni e la versione del plugin.
- Lo stato `~/.claude/session-rules-state.json` cresceva senza limite e due sessioni in parallelo si sovrascrivevano.
- `git status` degli hook poteva prendere `index.lock` in conflitto con l'IDE.
- A ogni Stop si leggeva l'intero transcript, e a ogni risposta partivano fino a 5 processi git.
- La sincronizzazione lanciava circa 70 `git show`. Dopo un rollback restava sul branch nuovo, e un lock orfano bloccava per 10 minuti.

**Cosa:**
- Nuovo `lib/io.mjs`: lettura JSON con BOM, scrittura atomica con nuovi tentativi su EPERM/EBUSY, git con `GIT_OPTIONAL_LOCKS=0` e senza finestre su Windows.
- Lo stato si salva unendo solo le chiavi cambiate a quello su disco e togliendo le voci di cartelle sparite.
- Lo Stop controlla il marcatore «già avvisato» prima di leggere il transcript e legge radice e stato git una volta sola, per i promemoria e per il sito.
- `prompt-start` legge la configurazione una volta.
- Ogni hook ha un `timeout` in `hooks.json` (10 s per PreToolUse, 15 s per gli altri).
- La sincronizzazione legge il tag con `git ls-tree` e `git cat-file --batch`, torna al branch di partenza dopo un rollback e scarta subito un lock il cui processo non esiste più.

**Dove:** `plugins/kit/scripts/lib/io.mjs` (nuovo), `lib/rules.mjs`, `lib/sito.mjs`, `lib/registro.mjs`, `lib/plugin-version.mjs`, `lib/git.mjs`, `lib/release.mjs`, `lib/sync.mjs`, `regole.mjs`, `prompt-start.mjs`, `session-close.mjs`, `guard-commands.mjs`, `plugins/kit/hooks/hooks.json`, `plugins/kit/tests/io.test.mjs` (nuovo), `plugins/kit/tests/sync.test.mjs`, `plugins/kit/tests/release.test.mjs`, `CHANGELOG.md`.

**Verifica:** `node --test plugins/kit/tests/*.test.mjs`: 274/274.

**Note:** se l'hook SessionStart viene interrotto a metà delle scritture, i file restano come li ha lasciati: le copie di salvataggio in `.claude/kit-backup/` permettono il ripristino a mano.

### Pattern vietati: forme su più righe, falsi positivi e deroghe con Edit

**Perché:** `guard-patterns` non vedeva un `catch` vuoto in stile Allman (lo standard .NET), l'SQL raw interpolato su più righe, concatenato o in forma `Async`, né MediatR e AutoMapper in `Directory.Packages.props`. Bloccava invece `fitAddon.fit()`, `Object.only()`, `page.$eval(` e un `eval(` citato in un commento. Con Edit una deroga `kit-allow` sulla riga sopra non era letta, quindi il blocco era sbagliato (P0.8 di `ANALISI-MIGLIORAMENTI.md`).

**Cosa:**
- `catch` vuoto e SQL raw si cercano anche su più righe.
- Le regole `skip` e `api-vietata` riconoscono solo le funzioni di test e `eval` globale.
- Nei file di codice i commenti non contano.
- Con Edit la deroga si legge anche sulla riga del file sopra la modifica.
- `<PackageVersion>` è controllato come `<PackageReference>`.

**Dove:** `plugins/kit/scripts/guard-write.mjs`, `plugins/kit/tests/patterns.test.mjs`, `CHANGELOG.md`.

**Verifica:** `node --test plugins/kit/tests/*.test.mjs`: 267/267.

### Segreti: token noti, file sensibili, scritture da comando e chiavi di configurazione

**Perché:** `guard-secrets` riconosceva solo PEM, chiavi AWS e JWT. Bloccava per errore chiavi come `TokenLifetime` e `PasswordMinLength`, e non vedeva i segreti scritti con un comando (`echo … > file`) o con NotebookEdit (P0.7 di `ANALISI-MIGLIORAMENTI.md`). Decisione dell'utente: l'elenco dei file rifiutati da `git add` comprende solo quelli sempre segreti.

**Cosa:**
- Nuovo `lib/secrets.mjs`, condiviso dai due hook, con token GitHub (anche fine-grained), Slack, Stripe di produzione, `AccountKey` e `_authToken` di npm.
- Una chiave di configurazione è segreta solo se la parola sensibile è in fondo al nome.
- `${VAR:-predefinito}` nel compose passa solo con un predefinito vuoto o segnaposto.
- `guard-commands` blocca un segreto riconoscibile scritto su file (`>`, `tee`, `sed -i`, `Set-Content`, `Out-File`).
- `git add` rifiuta anche chiavi SSH private, `credentials.json`, `*.keystore` e lo stato di Terraform.
- `guard-write` copre NotebookEdit.
- `security.md` (3.4) e `security-strutturato.md` (1.7) descrivono il controllo esteso.

**Dove:** `plugins/kit/scripts/lib/secrets.mjs` (nuovo), `plugins/kit/scripts/guard-write.mjs`, `plugins/kit/scripts/guard-commands.mjs`, `plugins/kit/scripts/lib/text.mjs`, `plugins/kit/hooks/hooks.json`, `plugins/kit/tests/guards.test.mjs`, `.claude/rules/security.md`, `.claude/rules/security-strutturato.md`, `CHANGELOG.md`.

**Verifica:** `node --test plugins/kit/tests/*.test.mjs`: 262/262 a fine passo. Nei test i segreti di prova sono costruiti per pezzi.

**Note:** il controllo di `node` mancante (P0.6) è rimandato, per decisione dell'utente, ai prerequisiti del README e a `/kit:diagnosi`: senza `node` nessuno script del kit può partire.

### Controlli attivi anche da una sottocartella del progetto

**Perché:** `projectUsesKit` cercava `.claude/rules/core.md` solo nella cartella corrente. In `src/Api` si spegnevano senza avviso `guard-patterns`, gli avvisi di pratica e i promemoria di chiusura (P0.5 di `ANALISI-MIGLIORAMENTI.md`). `prompt-start` calcolava lo stato delle regole sulla cartella corrente e non sulla radice usata all'avvio (rilievo 2.12 di `ANALISI-MIGLIORAMENTI-2.md`).

**Cosa:**
- Nuovo `kitRoot`, che risale fino alla radice del repository senza avviare processi. Fuori da un repository vale solo la cartella stessa, così le regole personali in `~/.claude/rules` non contano.
- `prompt-start` calcola la radice una sola volta e la usa per tutte le sezioni.
- Il controllo dei test mancanti cerca dalla radice del progetto.

**Dove:** `plugins/kit/scripts/lib/text.mjs`, `plugins/kit/scripts/prompt-start.mjs`, `plugins/kit/scripts/check-write.mjs`, `plugins/kit/tests/patterns.test.mjs`, `CHANGELOG.md`.

**Verifica:** `node --test plugins/kit/tests/*.test.mjs`: 256/256 a fine passo.

### Aggiramenti dell'hook dei comandi: virgolette, wrapper, branch e push

**Perché:** `guard-commands` si aggirava con forme comuni (P0.4 di `ANALISI-MIGLIORAMENTI.md`): `git push "--force"`, `env -i git push --force`, `iex "git reset --hard"`, `rmdir /s /q`, `git switch main && git commit`. Inoltre non applicava alcune regole già scritte. Decisioni dell'utente: bloccare `git add -u` e `git commit -a`, il push verso `main` e `develop` e gli annidamenti oltre tre livelli.

**Cosa:** per git e per i comandi di rimozione le virgolette non nascondono un'opzione, salvo il testo del messaggio (`-m`, `-F`). I wrapper si saltano con le loro opzioni (`env`, `sudo`, `nice`, `timeout`, `xargs`, `doas`, `stdbuf`). `iex` e `Invoke-Expression` si analizzano come `eval`. Sono bloccati:
- `rmdir /s /q`, `del /s /q` e `-Force:$true`;
- `git add` con `-A` in un gruppo di flag, `*`, `:/` e `-u`, e `git commit -a`;
- un commit dopo `git switch` o `git checkout` verso `main` o `develop` nella stessa riga;
- `git branch -d/-D` di `main` o `develop`;
- `--no-gpg-sign`, `git -c commit.gpgsign=false` e `git -c core.hooksPath=`;
- il push verso `main` o `develop` (refspec, `HEAD`, `--all`, o nessun refspec da quei branch);
- un comando annidato oltre tre livelli (prima passava senza controllo).

Testo delle regole aggiornato in `core.md` §5c, `git-flusso.md` («Integrazione GitHub», «Cosa non entra mai») e nella versione breve. `/kit:pr-main` si ferma invece di fare il push di `develop` non allineato.

**Dove:** `plugins/kit/scripts/guard-commands.mjs`, `plugins/kit/tests/guards.test.mjs`, `plugins/kit/skills/pr-main/SKILL.md`, `.claude/rules/core.md`, `.claude/rules/git-flusso.md`, `_template/rules-standard/git-flusso.md`, `CHANGELOG.md`.

**Verifica:** `node --test plugins/kit/tests/*.test.mjs`: 254/254.

### `gh api` e comandi `gh` non ammessi

**Perché:** `gh api` permetteva ciò che i comandi `gh` bloccati vietano (P0.3 di `ANALISI-MIGLIORAMENTI.md`): merge di una PR con `-X PUT .../merge`, cancellazione o modifica del repository, mutation GraphQL. Mancavano anche `gh auth`, `gh repo deploy-key` e `gh workflow disable/enable`. Decisione dell'utente: review e chiusura di PR restano all'utente.

**Cosa:** in `gh api` in scrittura (anche `-XPUT`, `--method=`) sono bloccati: impostazioni e accessi (più `keys` e `transfer`), merge (`pulls/N/merge`, `merges`), `PATCH`, `PUT` e `DELETE` sul repository, creazione di repository (`user/repos`, `orgs/*/repos`), modifica o cancellazione di ref e le mutation GraphQL equivalenti. Issue, commenti, sub-issue e creazione di ref restano consentiti. Bloccati anche `gh auth` diverso da `status`, `gh repo deploy-key`, `gh workflow disable/enable`, `gh pr review` e `gh pr close`. `gh pr ready` segue la riga gh come `gh pr create`, e `gh workflow run` resta consentito con la conferma prevista dalla regola. Una riga in `git-flusso.md` («Integrazione GitHub») e nella versione breve.

**Dove:** `plugins/kit/scripts/guard-commands.mjs`, `plugins/kit/tests/github.test.mjs`, `.claude/rules/git-flusso.md`, `_template/rules-standard/git-flusso.md`, `CHANGELOG.md`.

**Verifica:** `node --test plugins/kit/tests/*.test.mjs`: 254/254.

### Messaggi di commit in tutte le forme e `commit -n`

**Perché:** il controllo Conventional Commits leggeva solo `-m` e `--message` (P0.2 di `ANALISI-MIGLIORAMENTI.md`): `-sm`, `--message=` e il valore attaccato passavano senza controllo. `git commit -n`, la forma corta di `--no-verify`, non era bloccato, mentre `echo --no-verify` lo era per errore.

**Cosa:** il messaggio si legge da `-m`, `--message`, `--message=`, dai gruppi di flag booleane che finiscono con `m` (`-sm`, `-qm`) e dal valore attaccato; `-S<chiave>` non è scambiato per un messaggio. `git commit -n` è bloccato (`git push -n` resta un dry run). `--no-verify` non blocca più `echo`, `printf`, `Write-Host` e `Write-Output`.

**Dove:** `plugins/kit/scripts/guard-commands.mjs`, `plugins/kit/tests/guards.test.mjs`, `CHANGELOG.md`.

**Verifica:** `node --test plugins/kit/tests/*.test.mjs`: 254/254.

### Scarto delle modifiche sull'intero albero bloccato dall'hook

**Perché:** `git checkout -- .` e `git restore .` buttano tutte le modifiche non committate, come `reset --hard`, ma l'hook li lasciava passare (rilievo 2.5 di `ANALISI-MIGLIORAMENTI-2.md`). Decisione dell'utente: bloccare solo l'intero albero, non i file indicati per nome.

**Cosa:** `guard-commands` blocca `git checkout -f`, `git checkout` e `git restore` con pathspec dell'intero albero (`.`, `./`, `:/`, `*`); `git restore --staged` (senza `--worktree`) e i file per nome restano consentiti. Il testo delle regole elenca il nuovo divieto: `core.md` 4.6 (§5c), `git-flusso.md` 1.3 («Integrazione GitHub», «Sempre bloccati») e la sua versione breve 1.3.

**Dove:** `plugins/kit/scripts/guard-commands.mjs`, `plugins/kit/tests/guards.test.mjs`, `.claude/rules/core.md`, `.claude/rules/git-flusso.md`, `_template/rules-standard/git-flusso.md`, `CHANGELOG.md`.

**Verifica:** `node --test plugins/kit/tests/*.test.mjs`: 238/238.

### Commit su Windows e aggiramenti dell'hook dei comandi

**Perché:** `guard-commands` bloccava commit corretti e lasciava passare comandi vietati (rilievi 2.1-2.4 di `ANALISI-MIGLIORAMENTI-2.md`, riprodotti su input di prova). Un commit con messaggio in here-string di PowerShell (`-m @'...'@`), la forma per i messaggi su più righe su Windows, era bloccato con «"@" non segue tipo(scope)». Un heredoc di un altro comando nella stessa riga veniva letto come messaggio del commit. Una continuazione di riga di PowerShell (backtick a fine riga) spezzava `git push --force` in due comandi innocui, e `echo "$(git push --force)"` passava perché il testo tra virgolette doppie non era analizzato.

**Cosa:** il tokenizer riconosce le here-string di PowerShell (`@'...'@`, `@"..."@`, anche con CRLF). Ogni heredoc è sostituito da un segnaposto numerato e il commit legge solo l'heredoc del proprio segmento (anche `git commit -F - <<'EOF'`). Il comando si analizza anche con le continuazioni di PowerShell unite: basta che una delle due letture trovi un comando vietato. Le sostituzioni `$(...)` dentro le virgolette doppie si analizzano come comandi; tra virgolette singole restano testo.

**Dove:** `plugins/kit/scripts/guard-commands.mjs`, `plugins/kit/tests/guards.test.mjs`, `CHANGELOG.md`.

**Verifica:** `node --test plugins/kit/tests/*.test.mjs`: 238/238 (232 esistenti, 6 nuovi).

**Note:** restano fuori i backtick dentro le virgolette doppie (sostituzione in bash, carattere di escape in PowerShell) e gli escape di PowerShell dentro una parola (per esempio ``-`-force``): da valutare con il resto della Fase 1.

### Voci di rilascio del 2026-11-28 in ordine cronologico

**Perché:** nel titolo del 2026-11-28 le voci `### Rilascio 3.5.0` e `### Rilascio 3.6.0` erano in fondo, con la 3.5.0 sopra la 3.6.0, contro la regola «più recente in alto» (`documentazione.md` §5b); `/kit:rilascio` legge la prima voce di rilascio che trova e avrebbe preso la 3.5.0.

**Cosa:** le due voci sono spostate nel punto indicato dagli orari dei commit: la 3.6.0 sotto il banner, la 3.5.0 sotto la skill `/kit:rilascio`. Nessun testo cambiato.

**Dove:** `CHANGELOG.md`.

**Verifica:** solo documentazione; ordine controllato su `git log` del 2026-11-28.

## 2026-11-28

### Banner in testata del README

**Perché:** il README apre direttamente con il titolo, senza un'immagine che presenti il template a chi arriva dal repository.

**Cosa:** nuovo banner SVG (1280×320, sfondo chiaro, linea d'accento, titolo e sottotitolo) in testa al README, con l'elenco reale dei moduli principali di `.claude/rules/`. Nessun testo del README è cambiato. Il file è locale al repository, senza servizi esterni.

**Dove:** `docs/assets/banner.svg`, `README.md`, `CHANGELOG.md`.

**Verifica:** resa controllata con una cattura headless di Edge (il banner si legge bene a 1280 px); il file è un SVG statico senza script. Da guardare anche su GitHub, in tema scuro, al primo push.

### Rilascio 3.6.0
**Aggiunto:** skill `/kit:rilascio` per il rilascio in tre passi (bump su `release/X.Y.Z`, tag annotato su `main`, GitHub release), con un sì per ciascun passo.
**Modificato:** le regole backend e frontend sono divise per area, con la stessa numerazione: `backend-regole.md`, `frontend-angular.md` e `frontend-sicurezza-test.md` (nessuna regola cambiata).
**Corretto:** nessuno.
**Sicurezza:** nessuna.

### Regole backend e frontend divise per area (#124)

**Perché:** `backend.md` (32 KB) e `frontend.md` (38 KB) erano troppo lunghi per essere letti e aggiornati come un unico file. Il limite proposto è 20 KB per modulo. Nell'analisi i duplicati veri sono pochi (1-3 KB, senza righe identiche) e non giustificano da soli la riduzione: la divisione per area è il passo che porta i moduli sotto il limite.

**Cosa:** nessuna regola è stata tolta né riscritta: le sezioni sono state spostate con la stessa numerazione. `backend.md` (12 KB) tiene stack, comunicazione, dati, operatività e servizi di contorno; la sezione 2 va in `backend-regole.md` (21 KB). `frontend.md` (15 KB) tiene UI, i18n, GDPR, tabelle, Blazor e micro frontend; la sezione 2 va in `frontend-angular.md` (14 KB) e le sezioni 9 e 10 in `frontend-sicurezza-test.md` (9 KB). I riferimenti «backend.md §2», «frontend.md §2», «frontend.md §9» e «frontend.md §10» nelle regole, nei moduli opzionali, nelle skill di revisione, nel manifest e in `CLAUDE.md` puntano ai nuovi moduli. `_template/moduli.json` registra i tre moduli; `CLAUDE.md` e `_template/avvio-progetto.md` ne elencano i percorsi.

**Dove:** `.claude/rules/backend.md`, `.claude/rules/backend-regole.md`, `.claude/rules/frontend.md`, `.claude/rules/frontend-angular.md`, `.claude/rules/frontend-sicurezza-test.md`, `.claude/rules/security-backend.md`, `.claude/rules/qualita.md`, `.claude/rules/security.md`, `.claude/rules/security-strutturato.md`, `.claude/rules/core.md`, `.claude/rules-optional/` (tre moduli), `_template/moduli.json`, `_template/avvio-progetto.md`, `CLAUDE.md`, `plugins/kit/skills/revisione/temi/`, `plugins/kit/skills/verifica/`, `plugins/kit/scripts/`, `plugins/kit/tests/regole.test.mjs`, `plugins/kit/tests/skills-layout.test.mjs`.

**Verifica:** `node --test plugins/kit/tests/*.test.mjs`: 232/232, compreso il controllo dei riferimenti rotti (`refs.test.mjs`) e quello dei moduli (`moduli.test.mjs`).

**Note:** il wiki `docs/claude-config/contenuto.md` elenca ancora i moduli precedenti alla divisione: va aggiornato in un intervento separato nel repository del wiki.

### Skill `/kit:rilascio` per bump, tag e release

**Perché:** il rilascio di `git-flusso.md` («Rilascio») è in più passi (bump su `release/X.Y.Z`, tag annotato su `main`, GitHub release) e finora si faceva a mano. La skill guida i passi e chiede il sì per ciascuno, senza creare tag o release da sola. Issue #122.

**Cosa:** nuova skill `plugins/kit/skills/rilascio/SKILL.md` con argomenti `bump X.Y.Z`, `tag` e `gh`, `disable-model-invocation: true`. Il tag si crea solo su `main` dopo il merge, e la release richiede `gh` dichiarata nel `CLAUDE.md`. Registrata in `docs/skill.md`, `README.md`, nella descrizione del plugin e del marketplace (ora undici comandi). Il test `skills-layout.test.mjs` attende undici skill.

**Dove:** `plugins/kit/skills/rilascio/SKILL.md`, `plugins/kit/tests/skills-layout.test.mjs`, `plugins/kit/.claude-plugin/plugin.json`, `.claude-plugin/marketplace.json`, `docs/skill.md`, `README.md`, `CHANGELOG.md`.

**Verifica:** `node --test plugins/kit/tests/*.test.mjs`: 232/232. La skill non è stata lanciata su un rilascio reale: tag e release restano da provare al primo uso.

### Rilascio 3.5.0
**Aggiunto:** sincronizzazione automatica delle regole del template all'avvio della sessione, spenta per default e attivabile per progetto con `"sincronizzazione": true` in `~/.claude/kit-progetti.json` (ADR 0004, #135). Il manifesto dei moduli `_template/moduli.json`, il motore con registro `.claude/kit-regole.json`, le domande una alla volta (`regole.mjs sincronizza --rispondi`, caso C di `/kit:regole`) e il ramo `bugfix/kit-regole-AAAA-MM-GG` per `main` e `develop`.
**Modificato:** `regole.mjs` legge i moduli dal manifesto invece che da costanti; `prompt-start` non mostra l'avviso sul template quando la sincronizzazione è attiva.
**Corretto:** nessuno.
**Sicurezza:** nessuna.

### Prova end-to-end della sincronizzazione (#144)
**Perché:** i test unitari del motore non dicono se copia, aggiornamento, conflitto e ripetizione funzionano insieme sui file reali del template.
**Cosa:** nuovo test che copia il template reale con `regole copia` in un progetto git, poi lo aggiorna da un tag di prova: un modulo non modificato si aggiorna da solo, un modulo personalizzato in conflitto resta con la regola personale (con copia di salvataggio), e la ripetizione non scrive nulla e lascia la domanda aperta.
**Dove:** `plugins/kit/tests/sync-e2e.test.mjs`.
**Verifica:** test end-to-end 1/1; suite del plugin 232/232.
**Note:** la prova non attiva la sincronizzazione per nessun progetto reale; l'attivazione di default e il rilascio con tag restano decisioni dell'utente (#144).

### Risposte alle domande della sincronizzazione (#143)
**Perché:** le domande della sincronizzazione (conflitti, moduli nuovi, file fuori posto, file rimossi modificati, sezione «Regole») devono poter essere risolte una alla volta, e la scelta deve restare nel registro.
**Cosa:** `pianifica` accetta le risposte (`id` = `tipo:chiave`) e le applica prima di scrivere: `tieni` o `applica` per i conflitti (e la sezione «Regole» solo con `applica`), `accetta` o `rifiuta` per i moduli nuovi (il rifiuto va in `moduli.rifiutati`), `sposta` per i file fuori posto, `rimuovi` o `tieni` per i file rimossi e modificati. Una risposta non valida o senza domanda corrispondente rifiuta il piano. Nuovo `regole.mjs sincronizza --rispondi id=scelta`, una risposta per volta. Ogni domanda nel resoconto dell'avvio riporta il suo `id`. La skill `regole` ha il nuovo caso C, con una domanda per messaggio.
**Dove:** `plugins/kit/scripts/lib/sync.mjs`, `plugins/kit/scripts/regole.mjs`, `plugins/kit/scripts/lib/avvio.mjs`, `plugins/kit/skills/regole/SKILL.md`, `plugins/kit/tests/sync.test.mjs`, `docs/skill.md`, `_template/avvio-progetto.md`, `CLAUDE.md`.
**Verifica:** 35 test di sincronizzazione (risposte incluse); suite del plugin 231/231.
**Note:** con modifiche non committate la risposta è rifiutata: la sincronizzazione riparte dopo il commit, come deciso per #141.

### Sincronizzazione all'avvio, spenta per default (#142)
**Perché:** le regole aggiornate devono arrivare ai progetti all'avvio, senza `/kit:regole`, ma l'automatismo scrive in progetti altrui: deve restare spento finché non si attiva per progetto.
**Cosa:** nuovo hook `SessionStart` (`scripts/session-start.mjs`, `hooks/hooks.json`, tempo massimo 30 secondi), che lavora solo se la voce del progetto in `~/.claude/kit-progetti.json` ha `"sincronizzazione": true`, solo a `startup` e `resume`, e solo su progetti riconosciuti dal kit (`core.md` più un profilo dichiarato nel `CLAUDE.md`). Passa a Claude un resoconto e le domande in sospeso, da porre una alla volta; chiede di riaprire la sessione dopo un aggiornamento. Con la sincronizzazione attiva, `prompt-start` non mostra più l'avviso sul template e, dopo un allineamento, non chiede di rileggere le regole appena copiate. Fail-open: un errore non modifica nulla. Le chiamate git hanno un tempo massimo di 10 secondi.
**Dove:** `plugins/kit/scripts/session-start.mjs` (nuovo), `plugins/kit/scripts/lib/avvio.mjs` (nuovo), `plugins/kit/scripts/prompt-start.mjs`, `plugins/kit/scripts/lib/git.mjs`, `plugins/kit/hooks/hooks.json`, `plugins/kit/tests/session-start.test.mjs` (nuovo), `README.md`.
**Verifica:** 9 test dell'hook (spento per default, clear ignorato, startup e resume, repository altrui, template non impostato, modifiche non committate, promemoria dopo l'allineamento, promemoria invariato).
**Note:** la domanda sui moduli nuovi, sui conflitti e sul primo avvio resta da porre: lo fa la skill con #143.

### Branch di lavoro per la sincronizzazione (#141)
**Perché:** la sincronizzazione non deve mai scrivere sopra un lavoro in corso né su `main` o `develop`; il lavoro di regole va su un branch dedicato, senza commit né push automatici.
**Cosa:** regole di `lib/sync.mjs` e `lib/git.mjs`. Con modifiche non committate, su qualunque branch: nessuna modifica (decisione del 2026-11-28). Con HEAD staccata, merge o rebase in corso, o senza `develop` su `main`/`develop`: nessuna modifica. Su `main` o `develop` puliti crea `bugfix/kit-regole-AAAA-MM-GG` da `develop`; se il nome esiste, usa il primo libero (`-2`, `-3`, ...). Senza modifiche da fare non crea alcun branch. Nessun commit, nessun push.
**Dove:** `plugins/kit/scripts/lib/sync.mjs`, `plugins/kit/scripts/lib/git.mjs`, `plugins/kit/tests/sync.test.mjs`.
**Verifica:** test di sincronizzazione 27/27 (nome occupato, HEAD staccata, merge in corso, modifiche su branch di lavoro).

### Motore di sincronizzazione e registro (#140)
**Perché:** la sincronizzazione all'avvio deve calcolare un piano prima di toccare qualunque file, distinguere file non modificati, personalizzati e in conflitto, e non lasciare mai un progetto a metà.
**Cosa:** nuovi `lib/registro.mjs` (registro `.claude/kit-regole.json`: impronte SHA-256, tag, profilo, moduli rifiutati; validazione stretta, nessun percorso locale), `lib/sync.mjs` (`pianifica`: calcola il piano senza scrivere; `applica`: backup in `.claude/kit-backup/`, lock `.claude/kit-regole.lock` con scadenza di 10 minuti, rollback se una scrittura fallisce), `lib/git.mjs` (comandi git di sola lettura, condivisi). Il comando `regole.mjs sincronizza [--dry-run]` mostra o applica il piano. Regole: non modificato e template cambiato → aggiornamento automatico; personalizzato e template invariato → nessuna azione; personalizzato e template cambiato → domanda; non modificato e fuori posto → spostamento; non modificato e rimosso dal template → rimozione; moduli nuovi, file fuori posto modificati e primo avvio → domande (non applicate); sezione «Regole» di `CLAUDE.md` → mai automatica. Su `main` o `develop` con modifiche non committate, o senza `develop`, o in cartella non versionata: nessuna modifica. Su `main` pulito crea `bugfix/kit-regole-AAAA-MM-GG` da `develop`. Decisione dell'utente: un modulo nuovo rifiutato va in `moduli.rifiutati` e non si ripropone. Il motore non è ancora collegato all'avvio di Claude Code (#142).
**Dove:** `plugins/kit/scripts/lib/registro.mjs`, `lib/sync.mjs`, `lib/git.mjs`, `lib/layout.mjs` (nuovi; costanti di layout spostate da `regole.mjs`), `plugins/kit/scripts/lib/release.mjs` (usa `git.mjs`), `plugins/kit/scripts/regole.mjs`, `plugins/kit/tests/sync.test.mjs` (nuovo), `README.md`.
**Verifica:** test del plugin 210/210 (187 esistenti, 23 nuovi: primo avvio, aggiornamento, conflitto, spostamento, rimozione, modulo nuovo e rifiutato, registro ostile, percorsi con `..`, git e branch, lock, rollback, idempotenza, comando da riga di comando, sezione «Regole»).
**Note:** i link simbolici nel progetto sono rifiutati dal codice ma il test non li crea, perché su Windows richiedono permessi. Le domande (conflitti, moduli nuovi, primo avvio) non si pongono ancora: le pone la skill, con #143.

### Lettura delle regole dall'ultimo tag (#139)
**Perché:** la sincronizzazione automatica deve prendere le regole dall'ultimo rilascio del template, non dalla cartella di lavoro, che può avere modifiche non committate o un branch diverso.
**Cosa:** nuova libreria `lib/release.mjs`: sceglie il tag `X.Y.Z` più alto (numerico; ignora `v`, suffissi e tag a due parti), legge `_template/moduli.json` e i file dal tag con `git show`, senza checkout. Senza tag o senza manifest leggibile restituisce il motivo e non legge nulla. Non è ancora collegata a `regole.mjs`: lo farà il motore di sincronizzazione (#140).
**Dove:** `plugins/kit/scripts/lib/release.mjs` (nuovo), `plugins/kit/tests/release.test.mjs` (nuovo), `README.md`.
**Verifica:** test del plugin 187/187 (179 esistenti, 8 nuovi su repository git temporanei: scelta del tag, annotated tag, lettura con disco e branch cambiati, assenza di tag, tag senza manifest, manifest non valido, cartella non git).
**Note:** la lettura usa solo argomenti separati di `execFileSync`, nessuna shell.

### Manifest dei moduli nel template (#138)
**Perché:** l'elenco dei moduli era scritto in quattro costanti di `regole.mjs`: per la sincronizzazione automatica serve una fonte unica, con applicabilità, cartella e versione breve di ogni modulo.
**Cosa:** nuovo `_template/moduli.json` con i 22 moduli (applicabilità, profilo minimo, `soloGit`, `richiedeBackend`, `versioneBreve`, `copiaSempre`, descrizione). `regole.mjs` lo legge in `copia`, `confronta` e `aggiorna` e lo valida (nomi ripetuti, applicabilità o profilo sconosciuti, versioni brevi mancanti: errore, nessuna scrittura). `confronta` aggiunge `descrizioniNuovi` per la domanda sui moduli nuovi; gli altri campi di output non cambiano. I file di root e di riferimento restano nel codice.
**Dove:** `_template/moduli.json` (nuovo), `plugins/kit/scripts/regole.mjs`, `plugins/kit/tests/moduli.test.mjs` (nuovo), `README.md`.
**Verifica:** test del plugin 179/179 (173 esistenti, 6 nuovi su coerenza del manifest, versioni brevi, moduli nuovi e manifest malformato); `regole.test.mjs` e `profili.test.mjs` invariati nei risultati.
**Note:** il manifest va tenuto allineato quando si aggiunge o sposta un modulo: il test di coerenza fallisce altrimenti.

### ADR sulla sincronizzazione automatica delle regole (#137)
**Perché:** l'allineamento delle regole all'avvio scrive file e crea branch in progetti altrui: il disegno e il threat model vanno approvati prima del codice (#135).
**Cosa:** nuovo ADR `0004` in stato «proposta»: avvio con hook `SessionStart` spento per default, origine al tag `X.Y.Z` locale, registro `.claude/kit-regole.json` senza dati personali, conflitti chiesti un file alla volta, copie di salvataggio, branch `bugfix/` su `main` o `develop`, e undici abusi con mitigazione e test. Nessun codice cambia.
**Dove:** `docs/adr/0004-sincronizzazione-automatica-regole.md` (nuovo), `README.md` (nota che l'automatismo non è ancora attivo).
**Verifica:** solo documentazione; nessun codice toccato. Test del plugin da eseguire prima del push.
**Note:** la decisione è da approvare; finché non è accettata l'ADR non autorizza il codice.

## 2026-11-27

### Archivio del CHANGELOG fino al 15 novembre (#123)
**Perché:** il `CHANGELOG.md` pesava circa 300 KB, quasi tutto voci vecchie che si leggono raramente.
**Cosa:** le voci dal 15 novembre 2026 indietro sono in `docs/changelog/2026-11.md` (dal 15 al 1 novembre) e `docs/changelog/2026-10.md` (ottobre), invariate. Il CHANGELOG tiene i giorni dal 17 al 27 novembre (circa 60 KB). La regola per le voci vecchie cambia: ora vanno in `docs/changelog/AAAA-MM.md`, non in fondo al file in un commento HTML (`documentazione.md` v1.3, `_template/rules-standard/documentazione.md` v1.2).
**Dove:** `CHANGELOG.md`, `docs/changelog/2026-11.md` (nuovo), `docs/changelog/2026-10.md` (nuovo), `.claude/rules/documentazione.md`, `_template/rules-standard/documentazione.md`.
**Verifica:** titoli `###` prima 281, dopo 281 (61 + 191 + 29, più questa voce); test del plugin 173/173; `git diff --check` pulito.

### Test del plugin kit eseguiti su GitHub (#121)
**Perché:** i 173 test di `plugins/kit` giravano solo in locale: una modifica rotta al plugin poteva arrivare su `develop` o `main` senza che nessuno se ne accorgesse.
**Cosa:** nuovo workflow `plugin-tests` che lancia `node --test plugins/kit/tests/*.test.mjs` su Node 24, a ogni pull request e a ogni push su `develop` e `main`. Le action sono fissate al commit SHA, come in `_template/ci/ci.yml`, con `permissions: contents: read`.
**Dove:** `.github/workflows/plugin-tests.yml` (nuovo).
**Verifica:** il comando lanciato in locale dà 173/173. Il workflow su GitHub si verifica con la PR di questo cambio.
**Note:** il workflow copre solo i test del plugin; build, lint e audit dei progetti restano nel template `_template/ci/ci.yml`.

### Descrizione del plugin: push e tag con il via dell'utente (#148)
**Perché:** la descrizione di `kit` diceva «push e tag sempre consentiti», in contrasto con `git-flusso.md` (push e tag con il via dell'utente, decisione del 2026-11-26).
**Cosa:** la descrizione dice che push e tag richiedono il via dell'utente e che l'hook blocca solo i comandi distruttivi e il tag fuori da `main`. Nessun cambio di comportamento dell'hook.
**Dove:** `plugins/kit/.claude-plugin/plugin.json`.
**Verifica:** test del plugin 173/173; `git diff --check` pulito.

### Rilascio 3.4.1
**Corretto:** la descrizione del plugin `kit` diceva «push e tag sempre consentiti», in contrasto con `git-flusso.md` (#148, PR #157). Il testo ora dice che push e tag richiedono il via dell'utente. Nessun cambio di comportamento.
**Sicurezza:** nessuna.

### Rilascio 3.4.0
**Modificato:** le regole di sicurezza frontend (`security-frontend.md`, ora `frontend.md` §9) si caricano sempre sui file frontend, in ogni profilo, anche senza la «sicurezza estesa». Un progetto frontend le riceve per la prima volta: è un cambio di comportamento.
**Sicurezza:** nessuna regola indebolita; le regole frontend ora vincolano anche i progetti che prima non le caricavano.

### Sicurezza frontend nel modulo frontend (passo 7 di #128, fusione facoltativa)
**Perché:** le regole di sicurezza frontend stavano in `security-frontend.md`, che si caricava solo con la «sicurezza estesa». Un progetto frontend senza quella scelta non le vedeva, anche con `innerHTML`, storage e CSP in gioco. Decisione dell'utente: fondere il modulo (analisi di #132, «sarei favorevole»).
**Cosa:** le regole di `security-frontend.md` sono nella sezione 9 di `frontend.md`, che si carica sempre sui file frontend in ogni profilo. `security-frontend.md` non esiste più; i riferimenti in regole, `CLAUDE.md`, `avvio-progetto.md`, hook (`check-write`), skill `sicurezza` e script `regole.mjs` puntano a `frontend.md` §9. Conseguenza: il progetto frontend riceve le regole di sicurezza anche senza la sicurezza estesa, come previsto nell'analisi.
**Dove:** `.claude/rules/frontend.md` (1.18), `.claude/rules/security.md` (3.3), `.claude/rules/security-strutturato.md` (1.6), `CLAUDE.md`, `_template/avvio-progetto.md`, `plugins/kit/scripts/check-write.mjs`, `plugins/kit/scripts/regole.mjs`, `plugins/kit/skills/revisione/temi/sicurezza.md`, `plugins/kit/tests/regole.test.mjs`.
**Verifica:** test del plugin 173/173; `git diff --check` pulito.

### Rilascio 3.3.0
**Aggiunto:** modulo opzionale `mobile.md` (regole di base per un'app mobile, da attivare solo se il progetto ha un client mobile); `docs/fonti.md` (date di verifica delle fonti, fuori dal caricamento); sezione «GDPR operativo lato server» in `security-avanzata.md` (inventario, retention, cancellazione, esportazione); procedura del test di contratto OpenAPI; ADR 0003 (migrazioni come passo unico prima delle repliche); servizio `migrate` nella sezione Docker.
**Modificato:** Git in due moduli: `git-flusso.md` (anche PR e rilascio) e `core.md` §5c (regole minime). `git.md` e `git-avanzato.md` non esistono più: `/kit:regole` li rimuove nei progetti che li hanno, con `.bak` e un solo ok. Il profilo `standard` copia quattro moduli brevi. `operativita.md` si carica solo sui file `.github/**`. **Le migrazioni non si applicano più all'avvio di ogni container ma con un passo unico prima delle repliche (ADR 0003): i progetti che le applicavano all'avvio devono cambiare.** I moduli sempre caricati sono più leggeri (profilo `strutturato`: 84 → 82 KiB).
**Corretto:** contraddizioni tra moduli su branch, commit, push e bump; titoli duplicati; rimandi per profilo (nuovo test); file di configurazione e pacchetti nei `paths:`.
**Sicurezza:** nessuna regola indebolita. Aggiunti: GDPR operativo lato server; utente DDL usato solo dal job di migrazione.
**Note:** `/kit:regole` (rimozione dei due file vecchi), il servizio `migrate` del compose e il template CI non sono stati provati su un progetto di prova.

### CI: controlli obbligatori, cache e release (passo 6 di #128, voce 5)
**Perché:** la regola CI diceva «build, test, lint» senza elencare cosa blocca una PR né come si avvia una release; il template `_template/ci/ci.yml` non era collegato alle regole. Decisione dell'utente: opzione 1.
**Cosa:** `operativita.md` §5 elenca i controlli obbligatori per ogni PR (build senza avvisi, test, lint, formattazione, audit), la cache legata al lock file, la pipeline di release con conferma per ogni esecuzione, e `_template/ci/ci.yml` come punto di partenza con le action fissate al commit SHA.
**Dove:** `.claude/rules/operativita.md` (1.4).
**Verifica:** test del plugin 173/173; `git diff --check` pulito. Il template non è stato eseguito su una PR reale: la verifica sulla CI resta da fare in un progetto di prova.

### Test di contratto sullo schema OpenAPI (passo 6 di #128, voce 4)
**Perché:** «lo schema è versionato e la CI fallisce» non diceva come verificarlo: dove sta lo schema, cosa confronta la CI, quali modifiche sono incompatibili.
**Cosa:** lo schema generato dalla build è committato (per esempio in `docs/openapi/`); la CI lo confronta con quello attuale e fallisce su una modifica incompatibile (endpoint o campo rimosso, tipo cambiato, campo obbligatorio aggiunto). Lo strumento di confronto si sceglie per progetto e se ne verifica la licenza. Decisione dell'utente: opzione 1.
**Dove:** `.claude/rules/qualita.md` (1.3), `_template/rules-standard/qualita.md` (1.3).
**Verifica:** test del plugin 173/173; `git diff --check` pulito. Nessuno strumento è stato scelto né provato su un progetto: la scelta resta per progetto.

### GDPR operativo lato server (passo 6 di #128, voce 3)
**Perché:** l'inventario dei dati personali, la retention, la cancellazione e l'esportazione erano una riga, e valeva solo nel profilo `strutturato`. Un dato personale attiva le sue regole in ogni profilo (ADR 0001, regola 3). Decisione dell'utente: opzione 1.
**Cosa:** `security-avanzata.md` ha una sezione «GDPR operativo lato server»: inventario, retention dichiarata nel `CLAUDE.md`, cancellazione o anonimizzazione (anche nei log e con la scadenza dei backup), esportazione all'interessato autenticato. Le basi giuridiche restano al titolare del trattamento. La skill `gdpr-dati` rimanda alla nuova sezione.
**Dove:** `.claude/rules/security-avanzata.md` (2.5), `plugins/kit/skills/revisione/temi/gdpr-dati.md`.
**Verifica:** test del plugin 173/173; `git diff --check` pulito.

### Migrazioni come passo unico prima delle repliche (passo 6 di #128, voce 2)
**Perché:** con più repliche, la migrazione all'avvio di ogni container può far girare le migrazioni in parallelo. La documentazione EF Core (lock dal EF Core 9, con provider diversi) consiglia un passo di deploy separato quando contano rollout coordinato e alta disponibilità. Decisione dell'utente: opzione 1, documentata in ADR 0003.
**Cosa:** `backend-app.md` §4.4 dice che le migrazioni si applicano con un passo unico (bundle come job one-shot) prima delle repliche, non da ogni container all'avvio. `docker.md` descrive il servizio `migrate` del compose e la dipendenza di `api` da `migrate`. La stringa di connessione DDL è usata solo dal job. Il lock di EF Core è una protezione in più. La segnalazione su Npgsql 11 non è stata confermata e non è stata usata per la regola.
**Dove:** `.claude/rules/backend-app.md` (1.11), `.claude/rules-optional/docker.md` (1.8), `docs/adr/0003-migrazioni-passo-unico.md` (nuovo).
**Verifica:** test del plugin 173/173; `git diff --check` pulito. Il passo di migrazione in Docker non è stato eseguito su un compose: va verificato in un progetto di prova.

### Migrazioni expand/contract e rollback (passo 6 di #128, voce 1)
**Perché:** durante un rilascio la versione precedente dell'app può girare sullo schema nuovo; senza una regola, una migrazione che rinomina o elimina una colonna rompe il rollback. Approvato dall'utente (priorità alta).
**Cosa:** `backend-app.md` §4.4 ha due punti: migrazioni compatibili con la versione precedente (expand, poi codice, poi contract in un rilascio successivo) e rollback del rilascio (il codice precedente legge lo schema nuovo; una migrazione applicata non si modifica, si annulla con una nuova).
**Dove:** `.claude/rules/backend-app.md` (1.10).
**Verifica:** test del plugin 173/173; `git diff --check` pulito.

### Riduzione dei moduli caricati: note, duplicati e paragrafi (passo 5 di #128, parte 2)
**Perché:** i moduli sempre caricati contenevano date di lettura delle fonti, ripetizioni della verifica di licenza, voci duplicate (più container, shutdown) e paragrafi molto lunghi, che pesano nel contesto senza servire ogni volta.
**Cosa:** le note di verifica (date e fonti) passano in `docs/fonti.md`, che non si carica; la regola «verifica versione e licenza» è detta una volta in `core.md` §3 e tolta dai moduli backend e sicurezza. «Shutdown» e «Più container» vanno da `osservabilita.md` a `backend.md` §5b, dove ci sono già le regole sui più container; `docker.md` punta lì. Il paragrafo OpenAPI e quello su C# 14 di `backend.md` sono divisi in sotto-punti, senza cambiare le regole. Non cambiate per scelta: la regola inviolabile (in testa a `core.md` e nel punto 5 del §6, più dettagliato) e i punti 20-21 del §6, che rimandano al punto 15.
**Dove:** `docs/fonti.md` (nuovo), `.claude/rules/core.md` (4.5), `.claude/rules/backend.md` (1.15), `.claude/rules/osservabilita.md` (1.2), `.claude/rules/security-avanzata.md` (2.4), `.claude/rules/security-strutturato.md` (1.5), `.claude/rules-optional/docker.md` (1.7).
**Misura** (moduli sempre caricati): `mini` 14,8 → 15,0 KiB (cresce per la regola unica sulla licenza e le regole minime di Git spostate in `core.md` §5c); `standard` 37,6 KiB; `strutturato` 84,0 → 81,9 KiB.
**Verifica:** test del plugin 173/173; `git diff --check` pulito.

### Regole mobile in un modulo opzionale (passo 5 di #128, parte 1)
**Perché:** la sezione Mobile di `security-strutturato.md` si caricava sempre nel profilo `strutturato`, anche senza un client mobile; circa 2 KiB su un profilo che pesa 84 KiB.
**Cosa:** le regole di base per un'app mobile passano in `.claude/rules-optional/mobile.md`, da attivare solo se il progetto ha un client mobile (`CLAUDE.md`, «Sviluppo mobile»). `security-strutturato.md` perde la sezione e il titolo «mobile». Il modulo è in elenco tra gli opzionali in `CLAUDE.md`, `avvio-progetto.md` e nel codice di `regole.mjs`. Misura (profili con i moduli sempre caricati): `mini` 14,8 KiB, `standard` 37,6 KiB, `strutturato` 84,0 → 82,1 KiB.
**Dove:** `.claude/rules-optional/mobile.md` (nuovo, 1.0), `.claude/rules/security-strutturato.md` (1.4), `plugins/kit/scripts/regole.mjs`, `CLAUDE.md`, `_template/avvio-progetto.md`.
**Verifica:** test del plugin 173/173; `git diff --check` pulito.

### Git in due moduli: flusso e regole minime (passo 4 di #128)
**Perché:** Git stava in tre moduli (`git.md`, `git-flusso.md`, `git-avanzato.md`) e le regole minime, che valgono in ogni profilo, erano in un file che si doveva ricordare di caricare; `git-avanzato.md` era l'estratto di `git-flusso.md` con gli stessi titoli.
**Cosa:** `git-avanzato.md` è unito in `git-flusso.md`, anche nella versione breve per lo standard. Le regole minime di `git.md` sono in `core.md` §5c. `git.md` e `git-avanzato.md` non esistono più: i riferimenti in regole, template, avvio, hook, skill, `CLAUDE.md` e ADR 0001 puntano alla nuova collocazione. Lo standard copia quattro moduli brevi, non cinque. `/kit:regole` dice dove è finito il contenuto dei due file rimossi e li rimuove, con `.bak` e con un solo ok, nei progetti che li hanno.
**Dove:** `.claude/rules/core.md` (4.4), `.claude/rules/git-flusso.md` (1.2), `_template/rules-standard/git-flusso.md` (1.2), `.claude/rules/lavoro.md` (1.6), `.claude/rules/frontend.md` (1.17), `.claude/rules/documentazione.md` (1.2), `.claude/rules/security-strutturato.md` (1.3), `.claude/rules/operativita.md` (1.3), `_template/avvio-progetto.md`, `CLAUDE.md`, `docs/adr/0001-profili.md`, `plugins/kit/scripts/regole.mjs`, `plugins/kit/scripts/guard-commands.mjs`, `plugins/kit/skills/regole/SKILL.md` e le altre skill che citavano i due file, test `regole.test.mjs`, `profili.test.mjs`, `rules-watch.test.mjs`, `refs.test.mjs`, `github.test.mjs`.
**Verifica:** test del plugin 173/173; `git diff --check` pulito. Nessuna build (solo regole e codice del plugin, testati).

### Moduli caricati su configurazione, pacchetti e CI (passo 3 di #128)
**Perché:** modificando `appsettings.json`, `NuGet.config`, `package.json` o un workflow CI, le regole pertinenti non si caricavano perché i `paths:` coprivano solo i sorgenti; `operativita.md` (CI) si caricava sempre nei profili `standard` e `strutturato`, anche quando non serviva; in un progetto nuovo non ci sono ancora file che attivino i moduli da leggere prima del piano.
**Cosa:** i `paths:` di backend, frontend, contratto, osservabilità, sicurezza e moduli opzionali collegati includono i file di configurazione e dei pacchetti (`appsettings*.json`, `NuGet.config`, `.editorconfig`, `global.json`, `*.sln`/`*.slnx`, `package.json`, `.npmrc`, `.nvmrc`, `eslint.config.*`). `operativita.md` si carica solo sui file `.github/**`. `core.md` (§6) chiede di leggere i moduli delle aree coinvolte prima di scrivere il piano.
**Dove:** `.claude/rules/backend.md` (1.13), `backend-architecture.md` (1.3), `backend-app.md` (1.9), `security-backend.md` (1.7), `osservabilita.md` (1.1), `frontend.md` (1.16), `security-frontend.md` (1.4), `contratto.md` (1.2), `operativita.md` (1.2), `core.md` (4.3), e i moduli opzionali `backend-email.md`, `backend-infra.md`, `feature-workflow.md`.
**Verifica:** test del plugin 173/173; `git diff --check` pulito. Nessuna build (solo regole).

### Titoli, versioni brevi e rimandi per profilo (passo 2 di #128, parte 2)
**Perché:** due titoli erano duplicati («Dati e Segreti», «Test di sicurezza automatici») e i rimandi per profilo non erano controllati; la versione breve di `qualita` per lo standard mancava di regole presenti nel testo completo (test di contratto, SQLite, isolamento tra utenti, architettura); l'80% di copertura è del profilo `strutturato` (ADR 0001) ma nel testo completo non lo diceva.
**Cosa:** in `security-strutturato.md` la sezione «Dati e Segreti» diventa «Dati e Segreti (dettaglio)»; in `security-avanzata.md` «Test di sicurezza automatici (minimo)» diventa «Test di sicurezza di base»; i rimandi sono aggiornati. La versione breve `qualita.md` per lo standard aggiunge xUnit v3, il test di contratto, la regola sul database nei test, la struttura dei progetti di test, il controllo di isolamento tra utenti e di architettura. Il testo completo dichiara la copertura dell'80% dal profilo `strutturato`. Nuovo test `plugins/kit/tests/profili.test.mjs`: per ogni profilo, un rimando a un modulo non caricato nel profilo deve dichiararlo sulla stessa riga (profilo, «solo», «su richiesta»); `core.md` e `lavoro.md` dichiarano il profilo nei rimandi che non lo indicavano.
**Dove:** `.claude/rules/security-strutturato.md`, `.claude/rules/security-avanzata.md`, `.claude/rules/qualita.md` (versione 1.2), `_template/rules-standard/qualita.md` (versione 1.2), `.claude/rules/core.md` (versione 4.2), `.claude/rules/lavoro.md` (versione 1.5), `plugins/kit/skills/revisione/temi/gdpr-dati.md`, `plugins/kit/skills/revisione/temi/qualita-test.md`, `plugins/kit/skills/revisione/temi/sicurezza.md`, `plugins/kit/tests/profili.test.mjs`.
**Verifica:** test del plugin 173/173; `git diff --check` pulito. Il controllo per profilo accetta una riga che dichiara il profilo: non verifica che la dichiarazione sia corretta nel merito.

### Base di sicurezza nel profilo standard (passo 2 di #128, parte 1)
**Perché:** supply chain, connessione cifrata al database, rotazione dei segreti e dati personali valgono solo nel profilo `strutturato`, ma moduli come `core.md` e `qualita.md` li citavano come se fossero sempre presenti: un progetto `standard` non li avrebbe mai letti. Scelta dell'utente (opzione b): stanno in `security-avanzata.md`, che si carica in `standard` e `strutturato`.
**Cosa:** le sezioni «Supply chain» e «Database, rotazione e dati personali» passano da `security-strutturato.md` a `security-avanzata.md`. I rimandi in regole, avvio, skill, hook, ci e `CLAUDE.md` puntano alla nuova collocazione. `git.md` e `security.md` non si intitolano più «profilo mini», perché valgono sempre. Il commento XML rimanda a `documentazione.md` §5b, e il «§4» di `contratto.md` è `qualita.md` §4.
**Dove:** `.claude/rules/security-avanzata.md` (versione 2.3), `.claude/rules/security-strutturato.md` (versione 1.2), `.claude/rules/core.md`, `.claude/rules/qualita.md` (versione 1.2), `.claude/rules/backend.md` (versione 1.12), `.claude/rules/contratto.md` (versione 1.1), `.claude/rules/git.md` (versione 3.1), `.claude/rules/security.md` (versione 3.2), `.claude/rules-optional/backend-email.md`, `_template/avvio-progetto.md`, `_template/ci/ci.yml`, `plugins/kit/scripts/guard-write.mjs`, `plugins/kit/skills/revisione/temi/gdpr-dati.md`, `plugins/kit/skills/verifica/frontend.md`, `CLAUDE.md`.
**Verifica:** test del plugin 170/170; `git diff --check` pulito. Restano aperti in #130: versioni brevi divergenti (B.4) e test dei rimandi per profilo (B.5).

### Contraddizioni tra moduli di regole (passo 1 di #128)
**Perché:** alcune regole si contraddicevano tra moduli: branch e commit chiesti all'utente in `feature-workflow.md` e `avvio-progetto.md`, ma creati senza conferma in `git-flusso.md`; il commit di bump richiesto in `git-avanzato.md` ma non come negli altri commit; obblighi dei profili in disaccordo tra ADR 0001 e moduli; `contratto.md` dato come sempre presente anche in modalità solo Git.
**Cosa:** branch di lavoro e commit creati senza conferma, push e tag con il via dell'utente, in `feature-workflow.md` e `avvio-progetto.md`. Il commit di bump richiede l'ok dell'utente, come da `git-avanzato.md`. Le caselle di `PIANO.md` diventano sub-issue chiuse in `workflow.md` (§6.21) e `git-avanzato.md`. Gli obblighi del profilo `strutturato` (utenti del database separati) valgono solo da quel profilo, come da ADR 0001, in `backend-app.md` §4.4. `contratto.md` si carica solo sui file backend e frontend, non in solo Git. Nell'ADR 0001 i commenti XML sono in italiano.
**Dove:** `.claude/rules-optional/feature-workflow.md`, `_template/avvio-progetto.md`, `.claude/rules/git-avanzato.md` (versione 1.2), `.claude/rules/workflow.md`, `.claude/rules/backend-app.md` (versione 1.8), `docs/adr/0001-profili.md`.
**Verifica:** test del plugin 170/170; `git diff --check` pulito. Nessuna build (solo testo).
### Rilascio 3.2.0
**Aggiunto:** script `regole.mjs` per copia, confronto, aggiornamento, spostamento e rimozione dei file di regole (con `.bak` prima di ogni sostituzione); skill `/kit:regole` e `/kit:verifica` che seguono il profilo dichiarato nel `CLAUDE.md`; `checklist-mini.md` per il profilo `mini`; test `regole.test.mjs` e `refs.test.mjs` (copia per profilo e rimandi tra regole, skill e script).
**Modificato:** il profilo `standard` non richiede più il threat model (vedi ADR 0001 e `security-strutturato.md`). I progetti già avviati restano sul profilo dichiarato nel loro `CLAUDE.md`.
**Corretto:** rimandi incoerenti tra moduli di regole e nei messaggi degli hook (nomi di modulo e di sezione aggiornati al testo attuale).
**Note:** `/kit:regole` e `/kit:verifica` non sono state provate su un progetto di prova.

### Push e tag restano con il via dell'utente
**Perché:** le voci del 2026-11-08 («Push, tag, PR e rilasci consentiti sempre» e «Tag e pubblicazione del rilascio senza approvazione per progetto») descrivevano una riscrittura di `git.md` §Integrazione GitHub che non risulta nelle regole attuali: `git-flusso.md` e `git.md` dicono ancora che push, PR, tag e rilasci vanno eseguiti con il via dell'utente. Su decisione dell'utente (2026-11-26) vale il testo attuale: push e tag restano con il via dell'utente.
**Cosa:** nessuna regola cambiata. Le voci del 2026-11-08 su push e tag sono superate e non vanno seguite; la riga «GitHub CLI (gh) installata» per PR e rilasci resta com'è.
**Dove:** `CHANGELOG.md`.
**Verifica:** nessun file di regole toccato; nessun codice toccato.
**Note:** il comportamento del hook `guard-commands` su push e tag non è stato verificato in questo intervento.

### Test sui rimandi tra regole, skill, script e documentazione
**Perché:** le sezioni spostate lasciavano rimandi sbagliati che nessun controllo intercettava.
**Cosa:** nuovo test che controlla i rimandi «file.md §N» e «file.md «Titolo»», i percorsi `scripts/*.mjs` e i nomi `/kit:` delle skill. Corretti i rimandi trovati: `core.md` §9, che non esiste, diventa `core.md` §6.9; un commento di `session-close.mjs` puntava ancora a `core.md` §0b invece che a `qualita.md`. `documentazione.md`, completo e breve, passa alla versione 1.1.
**Dove:** `plugins/kit/tests/refs.test.mjs`, `.claude/rules/documentazione.md`, `.claude/rules/frontend.md`, `.claude/rules/qualita.md`, `_template/rules-standard/documentazione.md`, `plugins/kit/scripts/session-close.mjs`.
**Verifica:** test del plugin 170/170, compresi i casi con errori inseriti di proposito; `git diff --check` pulito.
**Note:** il test non controlla i rimandi senza il nome del file; per i titoli basta che un titolo o un testo in grassetto del file citato contenga il testo. Non gira ancora su GitHub.

### Script per le operazioni sui file di /kit:regole
**Perché:** copie, spostamenti, aggiornamenti e cancellazioni per profilo erano descritti a parole e affidati a Claude.
**Cosa:** il nuovo script `regole.mjs` copia, confronta, aggiorna, sposta e rimuove i file di regole. Salva una copia `.bak` prima di sostituire o cancellare, non sposta un file sopra un altro e rifiuta i percorsi fuori dai file di regole e di consultazione. A Claude restano domande, conferme, conflitti e l'allineamento del `CLAUDE.md` durante l'aggiornamento. Nella prima copia il `CLAUDE.md` mancante si copia senza chiedere; dopo l'anteprima (`--dry-run`) la copia parte senza altre conferme.
**Dove:** `plugins/kit/scripts/regole.mjs`, `plugins/kit/tests/regole.test.mjs`, `plugins/kit/skills/regole/SKILL.md`, `README.md`.
**Verifica:** 14 test nuovi; test del plugin verdi (166/166 a fine passo); prova dello script in una cartella temporanea con profilo standard fullstack, senza file diversi, rimossi, fuori posto o obbligatori mancanti.
**Note:** la skill non è stata eseguita.

### Avvio di un progetto in un percorso unico
**Perché:** servivano `/kit:avvia-progetto`, `/kit:regole` e la frase «Applica le regole di questo progetto».
**Cosa:** `/kit:avvia-progetto` fa le domande, copia le regole senza ripeterle e compila il `CLAUDE.md`, sezione «Regole» compresa; usa il modello `sonnet`. `backend-email.md` e `backend-infra.md` non si chiedono all'avvio. La conferma del riepilogo vale per tutto l'avvio, senza ok a ogni punto. Con il profilo `mini` il piano di avvio resta in chat: non servono issue né il repository remoto su GitHub.
**Dove:** `plugins/kit/skills/avvia-progetto/SKILL.md`, `_template/avvio-progetto.md`, `.claude/rules/workflow.md`, `README.md`, `docs/skill.md`.
**Verifica:** test del plugin 166/166, `git diff --check` pulito.
**Note:** né la skill né la procedura sono state eseguite.

### commit-passo apre le issue solo per le serie di almeno tre commit
**Perché:** la skill apriva una issue padre e una sub-issue per commit anche nel profilo `mini` o per un solo commit.
**Cosa:** se il lavoro ha già una issue padre, a fine serie la commenta con hash e oggetto dei commit; altrimenti apre le issue solo fuori da `mini`, con almeno tre commit e con `gh` disponibile; negli altri casi il piano resta in chat.
**Dove:** `plugins/kit/skills/commit-passo/SKILL.md`, `.claude/rules/git-flusso.md`, `.claude/rules/git-avanzato.md`, `_template/rules-standard/git-flusso.md`, `README.md`, `docs/skill.md`.
**Verifica:** test del plugin 152/152, `git diff --check` pulito.
**Note:** la skill non è stata eseguita.

### security.md si copia in ogni profilo
**Perché:** l'avvio permetteva di escludere `security.md`, ma segreti e security review valgono anche nel profilo `mini`, la cui checklist rimanda a quel file.
**Cosa:** `security.md` si copia sempre, tranne in modalità solo Git. La domanda facoltativa riguarda solo le regole di sicurezza estese; in aggiornamento `/kit:regole` propone `security.md` se manca.
**Dove:** `_template/avvio-progetto.md`, `plugins/kit/skills/regole/SKILL.md`, `.claude/rules/frontend.md`, `CLAUDE.md`.
**Verifica:** test del plugin 152/152, `git diff --check` pulito.
**Note:** né `/kit:regole` né la procedura di avvio sono state eseguite.

### Promemoria sul piano solo dove le regole lo chiedono
**Perché:** il promemoria a ogni prompt chiedeva la issue padre anche nel profilo `mini`, per le modifiche piccole e nei progetti senza il kit.
**Cosa:** il richiamo a piano e issue compare solo nei progetti con il kit e con profilo diverso da `mini` (senza un profilo leggibile vale `strutturato`) e precisa che riguarda il lavoro non piccolo. Il richiamo alla domanda unica resta.
**Dove:** `plugins/kit/scripts/prompt-start.mjs`, `plugins/kit/scripts/lib/text.mjs`, `plugins/kit/tests/prompt-start.test.mjs`, `README.md`.
**Verifica:** 3 test nuovi, visti fallire prima della modifica; test del plugin 152/152; hook provato da una sottocartella del repository.

### La pulizia dopo il merge di pr-main si può lanciare
**Perché:** al rilancio la skill terminava per mancanza di commit nuovi e non raggiungeva la pulizia dei branch.
**Cosa:** nuovo argomento `pulizia` (`/kit:pr-main pulizia`): non apre una PR, individua la PR sorgente con `gh` e si ferma senza cancellare nulla se non risulta mergiata.
**Dove:** `plugins/kit/skills/pr-main/SKILL.md`, `.claude/rules/git-avanzato.md`, `_template/rules-standard/git-avanzato.md`, `README.md`, `docs/skill.md`.
**Verifica:** test del plugin verdi (170/170 al controllo finale), `git diff --check` pulito.
**Note:** la skill non è stata eseguita.

### Ordine delle domande di avvio e moduli aggiornati
**Perché:** il profilo si chiedeva prima di sapere se il progetto è solo Git, e la panoramica dei moduli era superata.
**Cosa:** la domanda «solo Git» viene prima di quella sul profilo, con la numerazione invariata; panoramica allineata al `CLAUDE.md`, `lavoro.md` aggiunto alla tabella dei moduli e corretto l'elenco della variante solo Git.
**Dove:** `_template/avvio-progetto.md`, `plugins/kit/skills/avvia-progetto/SKILL.md`.
**Verifica:** test del plugin 149/149, `git diff --check` pulito.
**Note:** la procedura non è stata eseguita.

### verifica controlla anche il frontend nei progetti fullstack
**Perché:** i controlli del frontend partivano solo se la cartella indicata era un frontend Angular.
**Cosa:** con un argomento la skill controlla quella cartella; senza argomento decidono i file toccati, anche nei commit del branch. Nei progetti fullstack esegue backend e poi frontend, con un esito unico. L'argomento è `[cartella]`.
**Dove:** `plugins/kit/skills/verifica/SKILL.md`, `README.md`, `docs/skill.md`.
**Verifica:** test del plugin 149/149, `git diff --check` pulito.
**Note:** la skill non è stata eseguita.

### buongiorno riconosce la issue padre con le sub-issue tutte chiuse
**Perché:** la skill considerava padre solo una issue con sub-issue aperte, diversamente da `/kit:buonasera`.
**Cosa:** vale come padre anche una issue aperta con le sub-issue tutte chiuse, dopo quelle con sub-issue aperte; la skill indica come leggerle, tiene valido il commento più recente e, senza punti da fare, chiede se chiudere la padre.
**Dove:** `plugins/kit/skills/buongiorno/SKILL.md`, `README.md`, `docs/skill.md`.
**Verifica:** test del plugin 149/149, `git diff --check` pulito, comando di lettura delle sub-issue provato su un repository reale.
**Note:** la skill non è stata eseguita.

### Rimandi superati e refusi
**Perché:** dopo lo spostamento di alcune sezioni restavano rimandi ai vecchi file, e la documentazione aveva due imprecisioni.
**Cosa:** i rimandi a checklist e test puntano a `qualita.md`; i messaggi di `guard-commands` indicano `git-flusso.md` o `git-avanzato.md` dove sta la sezione; corretta la descrizione di `/kit:verifica` e tolto un doppione di `/kit:regole` nel README.
**Dove:** `.claude/rules/`, `plugins/kit/scripts/`, `docs/skill.md`, `README.md`.
**Verifica:** test del plugin 149/149, `git diff --check` pulito.

## 2026-11-24

### Rilascio 3.1.0
**Aggiunto:** ADR 0002 (`docs/adr/0002-commenti-in-italiano.md`): commenti di codice in italiano per default, identificatori e messaggi di commit in inglese.
**Modificato:** commenti di codice in italiano per default, anche XML `<summary>`, in `core.md` §9, `documentazione.md` §5b, `qualita.md` §0b, la sezione test di `frontend.md` e le versioni brevi in `_template/rules-standard/`. Nessun cambio incompatibile: il cambio riguarda le regole di stile, non il codice.
**Corretto:** nessuno.
**Sicurezza:** nessuna regola di sicurezza modificata.

### Documentazione allineata: commenti in italiano (passi 7 e 8 di #88)
**Perché:** `README.md` diceva che codice e identificatori sono in inglese, senza distinguere i commenti; nella wiki (`C:/DEV/wiki`) due pagine ripetevano la stessa cosa e rimandavano a `core.md` §6, dove la regola di lingua non è più (ora §9).
**Cosa:** `README.md` (riga sulla lingua): commenti di codice in italiano per default, identificatori e messaggi di commit in inglese. Nella wiki, `docs/claude-config/intro.md` (stessa riga) e `docs/claude-config/manutenzione.md` (riferimento a `core.md` §9). Nessun'altra pagina della wiki parla della lingua dei commenti.
**Dove:** `README.md`; wiki: `docs/claude-config/intro.md`, `docs/claude-config/manutenzione.md` (repository separato, non committato).
**Verifica:** ricerca testuale su `README.md` e sulla wiki (`docs/`, `src/`): nessun'altra occorrenza della regola di lingua dei commenti. Nessuna build o test lanciato: modifiche solo a testo. La wiki ha un proprio `CHANGELOG.md` che non è stato toccato, perché le sue voci riguardano la wiki stessa.

### ADR 0002: commenti in italiano, supera due righe dell'ADR 0001 (passo 6 di #88)
**Perché:** l'ADR 0001 accettato diceva «commenti XML in inglese» e «codice e commit in inglese»; per non riscriverne la storia, la decisione sul default italiano è registrata in un ADR nuovo (#88, opzione B).
**Cosa:** nuovo `docs/adr/0002-commenti-in-italiano.md` (accettata): commenti di codice in italiano per default, identificatori e commit in inglese, deroga solo su richiesta esplicita. L'ADR 0001 non cambia.
**Dove:** `docs/adr/0002-commenti-in-italiano.md`, `CHANGELOG.md`.
**Verifica:** lettura del file e confronto con le righe 20 e 30 dell'ADR 0001. Nessun codice toccato, nessun test lanciato.

### Template standard: commenti in italiano (passo 5 di #88)
**Perché:** le versioni brevi di `documentazione.md` e `qualita.md` nel profilo `standard` dicevano «commenti in inglese», come le regole complete (#88).
**Cosa:** commenti XML e gli altri commenti di codice in italiano per default, identificatori in inglese, deroga solo su richiesta esplicita; la voce della checklist diventa italiana.
**Dove:** `_template/rules-standard/documentazione.md`, `_template/rules-standard/qualita.md`.
**Verifica:** ricerca testuale su `_template` e `.claude/rules-optional`: nessuna regola sui commenti che dica ancora «in inglese». Restano da decidere il passo 6 (`docs/adr/0001-profili.md`, riga 30) e la riga 20 dello stesso ADR, che parla di «codice e commit in inglese» e che verrà valutata con il passo 6. Nessun codice toccato, nessun test lanciato.

### Test frontend: commenti in italiano (passo 4 di #88)
**Perché:** la sezione test di `frontend.md` diceva «commenti in inglese», in contrasto con il default italiano di `core.md` §9 (#88).
**Cosa:** la frase diventa «commenti in italiano (default, `core.md` §9)»; i nomi dei test restano descrittivi.
**Dove:** `.claude/rules/frontend.md` (sezione test, riga «Isolamento e determinismo»).
**Verifica:** ricerca testuale sul file: la frase sui commenti non dice più «in inglese». Nessun codice toccato, nessun test lanciato.

### Checklist: commenti in italiano (passo 3 di #88)
**Perché:** la voce di `qualita.md` §0b chiedeva commenti XML in inglese, in contrasto con il default italiano di `core.md` §9 (#88).
**Cosa:** la voce diventa «commenti XML in italiano su tutti i tipi e i membri pubblici, e gli altri commenti di codice in italiano, salvo richiesta diversa».
**Dove:** `.claude/rules/qualita.md` §0b.
**Verifica:** ricerca testuale sul file: nessuna occorrenza residua di «inglese» riferita ai commenti. Nessun codice toccato, nessun test lanciato.

### Commenti XML in italiano (passo 2 di #88)
**Perché:** `documentazione.md` §5b diceva «commenti XML in inglese»; con il default italiano per ogni commento (#88) la regola del file doveva allinearsi a `core.md` §9.
**Cosa:** commenti XML `<summary>` in italiano per default; tutti gli altri commenti di codice in italiano, identificatori in inglese, deroga solo su richiesta esplicita.
**Dove:** `.claude/rules/documentazione.md` §5b.
**Verifica:** ricerca testuale sul file: resta solo la voce «Lingua dei documenti», che riguarda README e CHANGELOG e non i commenti. Nessun codice toccato, nessun test lanciato.

### Commenti di codice in italiano di default (passo 1 di #88)
**Perché:** la regola diceva «commenti in inglese», anche per i commenti XML; la richiesta dell'utente è il default italiano per ogni commento, salvo richiesta esplicita diversa (#88).
**Cosa:** `core.md` §9: identificatori in inglese, commenti di codice in italiano per default (anche `<summary>`), deroga solo su richiesta esplicita. Le voci sui commenti in `documentazione.md`, `qualita.md`, `frontend.md`, `_template` e l'ADR 0001 si aggiornano nei passi successivi di #88.
**Dove:** `.claude/rules/core.md`, `CHANGELOG.md`.
**Verifica:** ricerca testuale sulle regole: il default inglese per i commenti resta in `documentazione.md`, `qualita.md`, `frontend.md`, `_template` e `docs/adr/0001-profili.md`, da aggiornare nei passi 2-6. Nessun test di codice toccato.

## 2026-11-23

### Rilascio 3.0.0
**Aggiunto:** profili `mini`, `standard` e `strutturato` con regole per profilo (`mini` sotto 15 KB sempre caricati, `standard` sotto 40 KB); versioni brevi dello `standard` in `_template/rules-standard/`; moduli `contratto.md`, `operativita.md`, `documentazione.md`, `git-flusso.md` e `security-strutturato.md`.
**Modificato:** **breaking change:** `/kit:consegna` è ora `/kit:verifica`; `/kit:copia-regole` e `/kit:aggiorna-regole` sono ora `/kit:regole`. La domanda sul profilo è la prima dell'avvio. Le regole minime stanno in `core.md` (v4.0), `git.md` (v3.0) e `security.md` (v3.0); il dettaglio è nei moduli indicati e, per lo `standard`, in `rules-optional/dettaglio/`.
**Corretto:** le descrizioni di plugin e marketplace elencavano comandi non più esistenti (#82).
**Sicurezza:** nessuna regola di sicurezza è stata tolta: le sezioni sono state spostate tra moduli, e per lo `standard` il testo completo resta leggibile in `rules-optional/dettaglio/`.

### Skill fuse da dodici a dieci (passo 5 di #83)
**Perché:** `consegna` e `verifica` erano due controlli prima della chiusura; `copia-regole` e `aggiorna-regole` facevano la stessa cosa in due casi. Le descrizioni del plugin elencavano ancora ventidue nomi, di cui molti non più esistenti (#82).
**Cosa:** `consegna` diventa la sezione 0 di `verifica` (checklist di consegna, poi i controlli). `copia-regole` e `aggiorna-regole` diventano `regole`, con il caso A (copia) e il caso B (aggiornamento). `modelli` resta nel plugin: il hook `session-close` dipende da lui.
**Breaking change:** `/kit:consegna` è ora `/kit:verifica`; `/kit:copia-regole` e `/kit:aggiorna-regole` sono ora `/kit:regole`.
**Dove:** `plugins/kit/skills/verifica/SKILL.md`, `plugins/kit/skills/regole/SKILL.md` (nuova), rimosse `plugins/kit/skills/consegna/`, `copia-regole/` e `aggiorna-regole/`; `plugins/kit/.claude-plugin/plugin.json` e `.claude-plugin/marketplace.json` (descrizione con i dieci comandi); `docs/skill.md`, `README.md`, `_template/avvio-progetto.md`, `plugins/kit/skills/avvia-progetto/SKILL.md`, `plugins/kit/tests/skills-layout.test.mjs` (conteggio 10).
**Verifica:** `node --test plugins/kit/tests/*.test.mjs`, 149/149. Le skill fuse non sono state lanciate su un progetto di prova.
**Note:** la wiki (`C:/DEV/wiki`) non è stata toccata: va aggiornata con conferma. La versione del plugin non cambia in questo passo (passo 6).

### Avvio: il profilo si chiede per primo, mini salta l'ORM
**Perché:** il profilo decide i default e quali domande servono, ma era l'ultima domanda (la 10); con `mini` l'avvio chiedeva ancora l'ORM, che ha già il default (passo 4 di #83).
**Cosa:** la domanda sul profilo diventa la 0, posta per prima; la 10 rimanda alla 0 (i numeri restano). Con `mini` non si chiede l'ORM (EF Core, default). Nel piano dei moduli (§3) il profilo `standard` sostituisce i cinque moduli con versione breve e copia il testo completo in `rules-optional/dettaglio/`. La skill `avvia-progetto` segue la domanda 0 per prima.
**Dove:** `_template/avvio-progetto.md`, `plugins/kit/skills/avvia-progetto/SKILL.md`, `CHANGELOG.md`.
**Verifica:** `node --test plugins/kit/tests/*.test.mjs`, 149/149. Avvio non ancora eseguito su un progetto di prova.
**Note:** `copia-regole` e `aggiorna-regole` erano già allineati al profilo nel passo precedente.

### Profilo standard sotto 40 KB: versioni brevi di cinque moduli
**Perché:** lo `standard` caricava circa 73 KB di regole; la ADR 0001 fissa il target a 40 KB (#83, opzione A confermata).
**Cosa:** nuova cartella `_template/rules-standard/` con versioni brevi di `git-flusso.md`, `git-avanzato.md`, `workflow.md`, `qualita.md` e `documentazione.md`. Per il profilo `standard`, `copia-regole` copia la versione breve in `.claude/rules/` e il testo completo in `.claude/rules-optional/dettaglio/` (non caricato, leggibile su richiesta). Il profilo `strutturato` resta con il testo completo. `aggiorna-regole`, `avvio-progetto` e il `CLAUDE.md` del template descrivono il nuovo meccanismo.
**Dove:** `_template/rules-standard/` (nuovi cinque file), `plugins/kit/skills/copia-regole/SKILL.md`, `plugins/kit/skills/aggiorna-regole/SKILL.md`, `_template/avvio-progetto.md`, `CLAUDE.md`, `CHANGELOG.md`.
**Verifica:** `node --test plugins/kit/tests/*.test.mjs`, 149/149. Profilo `standard` sempre caricato: 38.567 byte (≤ 40 KB), misurato sui file della composizione prevista. Profilo `mini`: 14.036 byte.
**Note:** la copia reale in un progetto di prova non è ancora stata eseguita: la skill `copia-regole` va lanciata su una cartella di prova per verificarla.

### Profilo standard ridotto: sicurezza strutturata in un modulo a parte
**Perché:** lo `standard` caricava circa 88,5 KB di regole; spostare le sezioni che la tabella dell'ADR assegna solo allo `strutturato` lo riduce senza togliere regole agli altri profili (scelta B di #83).
**Cosa:** nuovo `security-strutturato.md` con ASVS, supply chain, scansione dinamica, mobile, test di sicurezza automatici (tranne la riga sugli input malevoli, che resta nello `standard`) e dettaglio di dati e segreti. `security-avanzata.md` (v2.0) tiene progettazione sicura, crittografia, input malevoli e regola operativa. Nei profili `standard` e `mini` `security-strutturato.md` va in `.claude/rules-optional/`. Liste di copia, template e riferimenti aggiornati.
**Dove:** `.claude/rules/security-strutturato.md` (nuovo), `.claude/rules/security-avanzata.md`, `.claude/rules/security.md`, `plugins/kit/skills/copia-regole/SKILL.md`, `plugins/kit/skills/aggiorna-regole/SKILL.md`, `_template/avvio-progetto.md`, `_template/ci/ci.yml`, `plugins/kit/skills/revisione/temi/gdpr-dati.md`, `plugins/kit/skills/verifica/frontend.md`, `CLAUDE.md`, `docs/adr/0001-profili.md`.
**Verifica:** `node --test plugins/kit/tests/*.test.mjs`, 149/149. Profilo `standard` sempre caricato: 73.371 byte (era 88.539). Profilo `mini`: 14.036 byte.
**Note:** il target dello `standard` (40 KB) non è raggiunto. Per arrivarci servirebbe condensare i moduli standard (opzione A di #83), con il dettaglio in `rules-optional/` da leggere su richiesta.

### Profilo mini sotto 15 KB: core, git e sicurezza divisi per profilo
**Perché:** il profilo `mini` caricava circa 50 KB di regole in ogni sessione; la ADR 0001 fissa il target a 15 KB per `mini` (#83, passo 3).
**Cosa:** `core.md` (v4.0) ridotto a regole minime: Regola inviolabile, §0, §3 e i punti 5, 7, 8, 9, 11, 14 del §6, più il changelog minimo (§5b) e la mappa dei moduli. Nuovi moduli con la stessa numerazione: `contratto.md` (§1 e §2, solo sui file backend e frontend), `operativita.md` (§5 e §5a), `documentazione.md` (§5b), `git-flusso.md` (sezioni di `git.md` non minime). `git.md` (v3.0) diventa la versione minima. `security.md` (v3.0) ha solo segreti e log minimi; il resto è in `security-avanzata.md`. I punti 15, 16, 19, 21, 22 del §6 passano a `workflow.md`. Liste di copia aggiornate in `copia-regole`, `aggiorna-regole` e `_template/avvio-progetto.md`.
**Dove:** `.claude/rules/` (`core.md`, `git.md`, `security.md`, `security-avanzata.md`, `workflow.md`, `lavoro.md`, nuovi `contratto.md`, `operativita.md`, `documentazione.md`, `git-flusso.md`), `plugins/kit/skills/copia-regole/SKILL.md`, `plugins/kit/skills/aggiorna-regole/SKILL.md`, `_template/avvio-progetto.md`, `CLAUDE.md`.
**Verifica:** `node --test plugins/kit/tests/*.test.mjs`, 149/149. Profilo `mini` sempre caricato: 13.983 byte (≤ 15 KB). Profilo `standard` sempre caricato: circa 86 KB, sopra il target di 40 KB della ADR, da rivedere.
**Note:** `CLAUDE.md` del template: il paragrafo «Regole» ora descrive i moduli e il loro caricamento per profilo, e i riferimenti alle sezioni spostate puntano al modulo giusto. Il target dello `standard` (40 KB) resta aperto (vedi la voce successiva).

### Voci aperte del passo 3: riferimenti, ADR e CLAUDE.md
**Perché:** chiusura del passo 3 di #83: riferimenti alle sezioni spostate ancora sbagliati, mappa della ADR senza due obblighi concordati, paragrafo «Regole» del `CLAUDE.md` non aggiornato ai nuovi moduli.
**Cosa:** riferimenti corretti in `core.md`, `workflow.md`, `qualita.md`, `CLAUDE.md`, `_template/avvio-progetto.md`, `_template/ci/ci.yml`, `plugins/kit/skills/verifica/frontend.md`, `plugins/kit/skills/revisione/temi/gdpr-dati.md`. Nella ADR aggiunti quattro obblighi: dipendenze dichiarate (`core.md` §6.8, mini), condizioni di sicurezza per auth, upload e dati personali (mini, si attiva con la funzionalità), chiavi IT/EN (standard), test di architettura (strutturato, solo Clean). Il paragrafo «Regole» del `CLAUDE.md` ora elenca i moduli per profilo.
**Dove:** `docs/adr/0001-profili.md`, `.claude/rules/core.md`, `.claude/rules/workflow.md`, `.claude/rules/qualita.md`, `CLAUDE.md`, `_template/avvio-progetto.md`, `_template/ci/ci.yml`, `plugins/kit/skills/verifica/frontend.md`, `plugins/kit/skills/revisione/temi/gdpr-dati.md`, `CHANGELOG.md`.
**Verifica:** `node --test plugins/kit/tests/*.test.mjs`, 149/149. Profilo `mini` sempre caricato: 13.997 byte. Profilo `standard` sempre caricato: 88.539 byte.
**Note:** il target dello `standard` (40 KB) non è raggiunto; la scelta (ridurre i moduli standard o alzare il target) è aperta.

### ADR dei profili accettata e mappa obbligo → profilo
**Perché:** le decisioni aperte di #83 sono chiuse (approccio a profili, deroga per le scelte a basso rischio, fusione delle skill, compatibilità dei progetti già avviati); la proposta di `0001-profili.md` non era ancora accettata.
**Cosa:** ADR accettata; aggiunte le decisioni di compatibilità (progetti già avviati su `strutturato`) e di basso rischio; i riferimenti a `PIANO.md` e `CHECKLIST.md` sostituiti con le issue (`core.md` §6.15 e §6.22).
**Dove:** `docs/adr/0001-profili.md`, `CHANGELOG.md`.
**Verifica:** `node --test plugins/kit/tests/*.test.mjs`, 149/149.
**Note:** passo 2 di #83. La mappa va verificata con l'utente prima del passo 3 (spezzare `core.md`).

## 2026-11-22

### Rilascio 2.0.1
**Corretto:** `copia-regole` scrive nel `CLAUDE.md` il profilo scelto nel campo «Profilo» (issue #73, PR #75 e #77).

### Profilo salvato da `copia-regole`
**Perché:** la risposta sul profilo restava nel riepilogo e il campo «Profilo» del `CLAUDE.md` non veniva scritto quando il progetto non passava da `avvia-progetto` (issue #73).
**Cosa:** `copia-regole` scrive il campo «Profilo» del `CLAUDE.md` con il profilo scelto (nel caso «No»); se il campo è già dichiarato non lo cambia. Se il `CLAUDE.md` esiste, si tocca solo quella riga.
**Dove:** `plugins/kit/skills/copia-regole/SKILL.md`.
**Verifica:** `node --test plugins/kit/tests/*.test.mjs`. La skill non è stata rilanciata su una cartella di prova dopo la modifica.
### Rilascio 2.0.0
**Aggiunto:** profili `mini`, `standard` e `strutturato` dichiarati nel `CLAUDE.md`, con i default del profilo `mini`; `/kit:revisione <tema>`; moduli `workflow.md`, `qualita.md`, `git-avanzato.md`, `security-avanzata.md`; piani e problemi in issue GitHub (issue padre e sub-issue) al posto di `PIANO.md` e `CHECKLIST.md`.
**Modificato:** `core.md` (v3.53) più leggero, con i moduli caricati solo quando servono; `gh` autorizzato per issue, sub-issue, PR e rilasci, con il via dell'utente per PR, push, tag e rilasci; `avvio-progetto`, `copia-regole` e `aggiorna-regole` chiedono e rispettano il profilo.
**Corretto:** la cancellazione dei branch di lavoro avviene solo dopo la verifica dello stato `MERGED` della PR.
**Sicurezza:** nessuna modifica alle regole di sicurezza; `security.md` diviso in `security.md` e `security-avanzata.md`, senza testo perso.
**Breaking change:** rimossi o rinominati `/kit:sicurezza`, `/kit:gdpr-dati`, `/kit:verifica-frontend`, `/kit:aggiorna-docs`, `/kit:accessi-api`, `/kit:dati-efcore`, `/kit:accessibilita-ui`, `/kit:colori-tema`, `/kit:localizzazione`, `/kit:qualita-test`, `/kit:review-regole`. Usare `/kit:revisione <tema>` e `/kit:verifica`.

### Skill accorpate: da 22 a 12
**Perché:** molte skill di revisione ripetevano regole e `/code-review` o `/security-review`; ventidue comandi erano troppi da ricordare.
**Cosa:** le nove revisioni tematiche (`accessi-api`, `dati-efcore`, `gdpr-dati`, `accessibilita-ui`, `colori-tema`, `localizzazione`, `qualita-test`, `review-regole`, `sicurezza`) diventano `/kit:revisione <tema>` con una procedura per tema in `revisione/temi/`; `verifica-frontend` entra in `verifica` (`frontend.md`); `aggiorna-docs` entra in `buonasera` (`documentazione.md`). `modelli` resta invariato: ha un registro che `session-close` usa.
**Dove:** `plugins/kit/skills/`, `docs/skill.md`, `README.md`, `plugins/kit/.claude-plugin/plugin.json`, `.claude-plugin/marketplace.json`, `.claude/rules/core.md` (v3.53: il rimando alla wiki non cita più `aggiorna-docs`).
**Verifica:** `node --test plugins/kit/tests/*.test.mjs`, 146/146. Le skill non sono state lanciate su un progetto di prova.
**Note:** `/kit:sicurezza`, `/kit:gdpr-dati` e simili ora sono `/kit:revisione <tema>`; `/kit:verifica-frontend` è `/kit:verifica` su un frontend Angular.

### Profili nelle procedure di avvio, copia e aggiornamento
**Perché:** le procedure non conoscevano ancora il profilo né i quattro moduli nuovi (`workflow.md`, `qualita.md`, `git-avanzato.md`, `security-avanzata.md`); la modalità solo Git perdeva le regole del piano e delle PR a cui `git.md` rimanda.
**Cosa:** domanda 10 (profilo) in `avvio-progetto.md` §1, con il suo effetto sui moduli; tabella dei moduli e nota solo Git aggiornate; `copia-regole` chiede il profilo nel caso «No» e copia `git-avanzato.md` e `workflow.md` in solo Git; `aggiorna-regole` propone i moduli nuovi e controlla il posto nel profilo `mini`, senza spostare nulla senza ok.
**Dove:** `_template/avvio-progetto.md`, `plugins/kit/skills/copia-regole/SKILL.md`, `plugins/kit/skills/aggiorna-regole/SKILL.md`.
**Verifica:** `node --test plugins/kit/tests/*.test.mjs`, 146/146. Le skill non sono state lanciate su un progetto di prova.
**Note:** in solo Git si copiano anche `workflow.md` e `git-avanzato.md` (scelta del kit, reversibile).

### Default del profilo `mini` nel `CLAUDE.md`
**Perché:** il profilo `mini` deve evitare decine di domande di avvio; l'utente ha approvato i default per le voci reversibili.
**Cosa:** riga «Default del profilo `mini`» in «Progetto» del `CLAUDE.md`; eccezione alla regola «chiedi» in `core.md` §6.5 (v3.52).
**Dove:** `CLAUDE.md`, `.claude/rules/core.md`.
**Verifica:** `node --test plugins/kit/tests/*.test.mjs`, 146/146.
**Note:** il profilo `mini` pesa circa 67 KB di file sempre caricati; il limite di 15 KB del piano è stato abbandonato per decisione dell'utente.

### Sicurezza avanzata in `security-avanzata.md`

**Perché:** `security.md` (21 KB) si caricava in ogni sessione. Per uno script o un tool interno bastano i principi che valgono sempre (segreti, log senza dati personali, security review quando serve); ASVS, progettazione, crittografia, mobile, supply chain, DAST e test automatici servono ai progetti standard e strutturati.

**Cosa:** nuovo `.claude/rules/security-avanzata.md` con le sezioni «Mappa ASVS 5.0 e livelli», «Progettazione sicura e fail closed», «Crittografia», «Mobile (sezione minima)», «Supply chain», «Scansione dinamica, segnalazioni e risposta agli incidenti» e «Test di sicurezza automatici», con gli stessi titoli. `security.md` v2.6 tiene «Dati e Segreti» e «Regola operativa». `core.md` v3.51 e `CLAUDE.md` elencano il nuovo modulo; profilo `mini`: `security-avanzata.md` in `rules-optional/`.

**Dove:** `.claude/rules/security-avanzata.md` (nuovo), `.claude/rules/security.md`, `.claude/rules/core.md`, `CLAUDE.md`, `plugins/kit/skills/copia-regole/SKILL.md`.

**Verifica:** `node --test plugins/kit/tests/*.test.mjs`: 146/146 verdi. Nessuna riga persa: confronto riga per riga con la versione precedente. Misura: `security.md` da 21,5 a 5,9 KB; `security-avanzata.md` 16,4 KB.

**Note:** `CLAUDE.md` template (16,5 KB) è il prossimo peso fisso del profilo `mini`: i campi «chiesto, non presunto» vanno ridotti con i default per profilo (passo 3, dopo questo lavoro).

### Pull request, rilascio e skill in `git-avanzato.md`

**Perché:** `git.md` (26 KB) si caricava in ogni sessione, anche per uno script che non apre PR né rilasci. Le sezioni su pull request, rilascio, skill del plugin ed esempio servono solo ai progetti con remoto e flusso di rilascio (standard e strutturato).

**Cosa:** nuovo `.claude/rules/git-avanzato.md` con le sezioni «Pull Request», «Rilascio», «Skill del plugin `kit` per commit e PR» ed «Esempio di riferimento», con gli stessi titoli. `git.md` v2.1 mantiene integrazione GitHub, branch, Conventional Commits, granularità, commit multipli, repository e hook, cosa non entra mai, sicurezza della cronologia, con un puntatore alle sezioni spostate. Profilo `mini`: `git-avanzato.md` in `rules-optional/`. `core.md` v3.50 elenca il nuovo modulo. `CLAUDE.md` e `copia-regole` aggiornati.

**Dove:** `.claude/rules/git-avanzato.md` (nuovo), `.claude/rules/git.md`, `.claude/rules/core.md`, `CLAUDE.md`, `plugins/kit/skills/copia-regole/SKILL.md`.

**Verifica:** `node --test plugins/kit/tests/*.test.mjs`: 146/146 verdi. Nessuna riga persa: confronto riga per riga con la versione precedente. Misura: `git.md` da 26,2 a 17,8 KB; `git-avanzato.md` 9,0 KB.

**Note:** `git.md` resta sopra i 17 KB perché contiene l'integrazione GitHub e i branch, che servono a ogni progetto. `security.md` (21 KB) è la prossima decisione.

### Checklist e test in `qualita.md`

**Perché:** nel profilo `mini` (script, tool interno, prototipo) `core.md` caricava ancora circa 29 KB, con la checklist di consegna e le regole di test, che per uno script senza test pesano poco.

**Cosa:** nuovo `.claude/rules/qualita.md` con §0b (checklist di consegna) e §4 (test e qualità) di `core.md`, con la stessa numerazione. `core.md` v3.49 mantiene un puntatore. Il profilo `mini` sposta `qualita.md` in `rules-optional/`, insieme a `workflow.md`. `CLAUDE.md` e `copia-regole` aggiornati.

**Dove:** `.claude/rules/qualita.md` (nuovo), `.claude/rules/core.md`, `CLAUDE.md`, `plugins/kit/skills/copia-regole/SKILL.md`.

**Verifica:** `node --test plugins/kit/tests/*.test.mjs`: 146/146 verdi. Nessuna riga di §0b e §4 persa: confronto riga per riga. Misura: `core.md` da 29,1 a 22,1 KB.

**Note:** i messaggi dei hook che citano «core.md §4» o «§0b» restano validi grazie al puntatore. `core.md` profilo `mini` ora pesa circa 22 KB, contro il bersaglio di 15 KB: le sezioni rimaste da valutare sono §3, §1–§2 e §5b (documentazione).

### Workflow esteso in `workflow.md`

**Perché:** §6 di `core.md` pesava 12,5 KB, e circa 6 KB riguardano scelte di codice e di architettura che non servono a ogni passo. Si separa il minimo (regola inviolabile, verifica, git, piano, sessione, fine attività, problemi) dal resto.

**Cosa:** nuovo `.claude/rules/workflow.md` con i punti 1–4, 6, 10, 12, 13, 17, 18, 20, 23 e la parte 15b (piano già scritto), con la stessa numerazione di §6, così i riferimenti «§6.N» restano validi. `core.md` v3.48 mantiene la regola inviolabile e i punti 5, 7, 8, 9, 11, 14, 15a, 15c, 15d, 16, 19, 21, 22, con un puntatore al workflow. `CLAUDE.md`: campo «Profilo» (default `strutturato`; `mini` sposta `workflow.md` in `rules-optional/`). `copia-regole` applica la regola del profilo.

**Dove:** `.claude/rules/workflow.md` (nuovo), `.claude/rules/core.md`, `CLAUDE.md`, `plugins/kit/skills/copia-regole/SKILL.md`.

**Verifica:** `node --test plugins/kit/tests/*.test.mjs`: 146/146 verdi. Nessuna riga di §6 persa: confronto riga per riga con la versione precedente. Misura: `core.md` da 34,1 a 29,1 KB; `workflow.md` 5,6 KB.

**Note:** nel profilo `mini` `core.md` pesa ancora circa 29 KB, sopra il bersaglio di 15 KB del piano. Le sezioni da spostare sono §0b (3,3 KB), §4 (3,9 KB), §3 (2,2 KB) e §1–§2: da valutare nel passo successivo. `aggiorna-regole` non sa ancora di `workflow.md` (passo 4).

### Logging e osservabilità in un modulo a parte

**Perché:** `core.md` si carica in ogni sessione, anche per uno script senza backend; il logging, lo shutdown e lo stack di osservabilità servono solo ai progetti con backend o Docker.

**Cosa:** nuovo `.claude/rules/osservabilita.md` (`paths:` su `.cs`, `.csproj`, `.props`, Dockerfile, compose e `observability/`), con il contenuto di `core.md` §5 sul logging, shutdown, più container, OpenTelemetry e stack. `core.md` v3.47: §5 diventa «Operatività e CI» (restano CI/CD e Git). Riferimenti aggiornati in `backend.md`, `frontend.md`, `security.md`, `docker.md`, `CLAUDE.md`, template di avvio, ADR 0001, skill `copia-regole`, `aggiorna-regole`, `gdpr-dati` e nel commento di `check-write.mjs`.

**Dove:** `.claude/rules/core.md`, `.claude/rules/osservabilita.md` (nuovo), `.claude/rules/backend.md`, `.claude/rules/frontend.md`, `.claude/rules/security.md`, `.claude/rules-optional/docker.md`, `CLAUDE.md`, `_template/avvio-progetto.md`, `docs/adr/0001-profili.md`, `plugins/kit/scripts/check-write.mjs`, `plugins/kit/skills/copia-regole/SKILL.md`, `plugins/kit/skills/aggiorna-regole/SKILL.md`, `plugins/kit/skills/gdpr-dati/SKILL.md`.

**Verifica:** `node --test plugins/kit/tests/*.test.mjs`: 146/146 verdi. Misura: `core.md` da 37,4 KB a 34,1 KB sempre caricati; `osservabilita.md` (4,1 KB) solo sui file backend e Docker.

**Note:** §5b (documentazione) resta in `core.md`: va applicato a ogni passo che cambia codice. La sezione più pesante è §6 (12,5 KB): da valutare a parte.

### Rilascio 1.17.0

**Modificato:** piani e problemi in issue GitHub al posto di `PIANO.md` e `CHECKLIST.md`; `gh` esteso a issue, sub-issue e commit autonomi, con PR, push, tag e rilasci al via dell'utente; gestione del repository vietata a Claude; cancellazione dei branch di lavoro solo dopo verifica della PR `MERGED`.

**Aggiunto:** ADR 0001 con la mappa obbligo → profilo minimo.

**Corretto:** nessuna correzione in questo rilascio.

### Piani e problemi in issue, `gh` esteso

**Perché:** `PIANO.md` e `CHECKLIST.md` vivevano nel repository e si disallineavano dal lavoro reale. Ogni progetto ha un repository remoto su GitHub, quindi il piano è una issue padre con le sub-issue come passi, e i problemi sono issue. `gh` può ora fare il lavoro corrente (issue, sub-issue, commit, PR, tag, rilasci, branch) senza chiedere per ogni operazione, con il confine della gestione del repository, che resta all'utente.

**Cosa:** `git.md` v2.0 (ambito di `gh`, cancellazione dei branch dopo verifica `MERGED`, un commit alla volta senza ok). `core.md` v3.46 (§0b, §5c, §6.15, §6.16, §6.20, §6.22: piano e problemi in issue). Hook: rimossi `check-plan` e `plan-reminder`; `guard-commands` gate per `gh issue`, blocco di `gh pr merge`, `gh repo` in scrittura, `gh secret`, `gh variable`, `gh ruleset` e `gh api` in scrittura su impostazioni. Skill: `buongiorno`, `buonasera`, `commit-passo`, `pr-main`, `avvia-progetto`, `consegna`, `copia-regole`, `pr-develop`. Eliminato `_template/CHECKLIST.md`.

**Dove:** `.claude/rules/git.md`, `.claude/rules/core.md`, `.claude/rules/lavoro.md`, `.claude/rules/frontend.md`, `.claude/rules/backend-architecture.md`, `.claude/rules-optional/feature-workflow.md`, `_template/avvio-progetto.md`, `CLAUDE.md`, `plugins/kit/scripts/` (`check-write`, `session-close`, `prompt-start`, `guard-commands`), `plugins/kit/skills/`, `plugins/kit/tests/`, `plugins/kit/.claude-plugin/plugin.json`, `README.md`, `docs/skill.md`.

**Verifica:** nessuna build (regole e script del plugin). `node --test plugins/kit/tests/*.test.mjs`: 146/146 verdi.

**Note:** la versione del plugin non è stata alzata: sarà una decisione separata. I progetti già avviati con `PIANO.md` lo migrano in issue quando `buonasera` lo chiede. `gh pr merge` è ora bloccato sempre, perché il merge resta all'utente.

### Mappa obbligo → profilo minimo (ADR 0001)

**Perché:** le regole sono pensate per un progetto grande e applicate uguali a uno script interno, con circa 105 KB caricati in ogni sessione. Serve dichiarare il profilo del progetto e applicare solo gli obblighi che servono.

**Cosa:** nuovo `docs/adr/0001-profili.md` con i tre profili (mini, standard, strutturato), la regola «il profilo fissa il minimo, la funzionalità fa scattare l'obbligo» e la tabella obbligo → profilo minimo. Stato: proposta, in attesa della decisione sulla deroga alla regola inviolabile.

**Dove:** `docs/adr/0001-profili.md` (nuovo). Nessuna regola modificata in questo passo.

**Verifica:** documento, nessuna build. `node --test plugins/kit/tests/*.test.mjs`: 148/148 verdi.

**Note:** il passo 3 del piano spezzerà `core.md` e userà questa tabella. Il campo `Profilo:` nel `CLAUDE.md` non è ancora stato aggiunto.

## 2026-11-17

### Unit test per livello in Clean Architecture

**Perché:** un unico progetto di unit test non impone le dipendenze tra i livelli: un test che referenzia l'`Infrastructure` dal `Domain` compila lo stesso. Un progetto per livello rende la regola verificabile dalla compilazione. Il progetto `PersonalIdp` lo ha adottato per primo, e la scelta va ora nel template, così ogni progetto non deve ricordarla.

**Cosa:** `core.md` §4 (3.44 → 3.45): struttura `[Solution].UnitTests.<Livello>` in Clean, `[Solution].UnitTests.Architecture` per i test di architettura, `[Solution].UnitTests.Shared` per fake e builder condivisi solo se servono a più livelli, unico `[Solution].UnitTests` in Vertical Slice. `backend-app.md` §4.5 (1.5 → 1.6): riferimento alla nuova struttura. `backend-architecture.md` §2b (1.0 → 1.1): i test di architettura vanno nel progetto `.Architecture` invece che nel progetto di unit test generico.

**Dove:** `.claude/rules/core.md`, `.claude/rules/backend-app.md`, `.claude/rules/backend-architecture.md`.

**Verifica:** documento di regole, nessuna build. Riferimenti incrociati riletti (§4, §4.5 e §2b).

**Note:** il `CLAUDE.md` di ogni progetto che importa queste regole va aggiornato con la nuova versione di `core.md` (`/kit:aggiorna-regole`). Il nome `[Solution].UnitTests.Architecture` è una scelta di questo passo, da confermare.
