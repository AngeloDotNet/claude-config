# Plugin `kit`: funzionamento

Installazione e aggiornamento sono in [installazione.it.md](installazione.it.md); la tabella di cosa blocca o avvisa ogni hook è in [mappa-kit.md](mappa-kit.md); i permessi per togliere le conferme del flusso di consegna sono in [permessi.md](permessi.md).

## Sincronizzazione delle regole

Un progetto con le regole del kit può ricevere gli aggiornamenti da solo all'avvio: è il disegno approvato in [ADR 0004](adr/0004-sincronizzazione-automatica-regole.md). È spento per default e si attiva per progetto (vedi [Hook](#hook)). Senza attivazione si usa `/kit:regole`. La lettura delle regole dall'ultimo tag di rilascio (`plugins/kit/scripts/lib/release.mjs`) e il motore di sincronizzazione (`regole.mjs sincronizza`, con il registro `.claude/kit-regole.json`) sono usati dall'hook `session-start` all'avvio.

## Hook

Le operazioni sui file di `/kit:regole` (copia per profilo, confronto, aggiornamento con `.bak`, spostamenti) le fa lo script `regole.mjs`, con i suoi test. L'elenco dei moduli (nome, cartella, profilo minimo, versione breve, descrizione) sta nel manifest del template, `_template/moduli.json`, non nel codice. I controlli del plugin stanno in otto script. `session-start` (SessionStart, solo avvio e ripresa) sincronizza le regole del progetto con l'ultimo tag del template, ma è spento per default: si attiva per progetto con `"sincronizzazione": true` nella sua voce di `~/.claude/kit-progetti.json`. Con l'attivazione, l'avviso sul template è dato da questo hook e non da `prompt-start`. I controlli su scrittura sono raggruppati: `guard-write` (segreti e pattern vietati, prima della scrittura), `check-write` (qualità e pratica, dopo la scrittura). Gli altri sono `guard-commands`, `approve-cleanup` (approva la cancellazione di un branch di lavoro solo se `gh` mostra la PR mergiata e il branch senza commit successivi, altrimenti chiede conferma; non blocca mai), `limit-one-question`, `prompt-start` (regola della domanda unica, con il richiamo, nei progetti con il kit, al piano in ogni profilo e alle issue per i problemi da `standard`, regole cambiate, versione del plugin più vecchia di quella nel template, una volta per sessione, e, finché non si risponde, la domanda sulla wiki del progetto, una volta per sessione e non nel profilo `mini`) e `session-close` (promemoria a fine di ogni risposta: chiusura e sito di documentazione, più l'avviso sul cambio di modello, una volta per sessione). Il piano non è più un file controllato dagli hook: vive nelle issue, e la rilettura di `CLAUDE.md`, delle regole e delle issue aperte è la regola di `core.md` §6.16, che Claude applica a ogni sessione. Il comando `/kit:buongiorno` la ripete su richiesta, con il riepilogo del lavoro.

## Fonti da rileggere

`node plugins/kit/scripts/fonti.mjs` elenca le righe di `docs/fonti.md` la cui data di lettura più recente ha più di sei mesi (`--oggi AAAA-MM-GG` per provare un'altra data). A inizio sessione nuova, solo nel repository del kit, `session-start.mjs` mostra un avviso di una riga se ce ne sono. Il test `fonti.test.mjs` fissa la logica con date fisse. È un promemoria: non blocca nulla.

## Peso delle regole

`node plugins/kit/scripts/misura.mjs` stampa, per profilo, i caratteri e i token stimati (caratteri diviso 4) delle regole sempre caricate e di quelle con `paths:`, per un progetto fullstack con sicurezza estesa. `/kit:diagnosi` mostra lo stesso peso per il progetto corrente (riga «Peso delle regole»): sempre caricate e con `paths:`, con la soglia del profilo, e un avviso se è superata. Le soglie sono calcolate sul caso più pesante del profilo (fullstack con sicurezza estesa), quindi un avviso indica regole proprie o moduli in più. Il test `misura.test.mjs` fallisce se una soglia è superata: si riduce il testo oppure si alza di proposito la soglia in `scripts/lib/misura.mjs`.

## Registro dei blocchi

Ogni volta che `guard-commands`, `guard-write` o `limit-one-question` bloccano qualcosa, il kit aggiunge una riga a `~/.claude/kit-log.jsonl` (fuori dai repository): data, hook, regola (per esempio `push-force`, `segreto`, `skip`, `domanda-multipla`), esito e nome della cartella del progetto. **Non** registra il contenuto del comando, del file o del messaggio, né i nomi di branch e di file. Serve a misurare i falsi positivi e a decidere quali regole correggere: `/kit:diagnosi` mostra i blocchi degli ultimi sette giorni e le regole più frequenti. Il file si limita da solo alle ultime mille righe; si cancella a mano quando vuoi, e `KIT_LOG=off` (anche `0` o `false`) spegne la scrittura.

## Sospendere gli hook

Per sospendere tutti gli hook del kit senza disinstallare il plugin (per esempio per capire se un blocco è un falso positivo) ci sono due interruttori, che imposti solo tu:

- la variabile d'ambiente `KIT_HOOKS=off` (vale anche `0` o `false`), per ogni progetto delle sessioni che la ereditano;
- `"hooks": "off"` nella voce del progetto di `~/.claude/kit-progetti.json`, solo per quel progetto (anche da una sua sottocartella).

Con l'interruttore su `off` non agisce nessun hook, **blocchi compresi** (comandi vietati, segreti, domanda unica): i divieti restano solo regole scritte. `/kit:diagnosi` segnala la sospensione come avviso. Per riattivare, togli la variabile o la voce.

Claude non può azionare l'interruttore: `guard-write` blocca la scrittura di `"hooks": "off"` o `"avvisi"` in `kit-progetti.json` e, nelle impostazioni di Claude Code (`.claude/settings*.json`), di `env.KIT_HOOKS`, `disableAllHooks` e della disattivazione del plugin; `guard-commands` blocca le stesse cose da shell (compresa ogni scrittura di `kit-progetti.json`). Sul comando il controllo riconosce le forme usuali, non tutte: un percorso tenuto in una variabile, per esempio, non si vede.

### Modalità «solo avvisi»

Se vuoi vedere cosa bloccherebbe il kit senza che Claude venga fermato (per esempio nei primi giorni su un progetto esistente), imposta `KIT_HOOKS=avvisi` (vale anche `warn`) oppure `"hooks": "avvisi"` nella voce del progetto. I tre hook che bloccano (`guard-commands`, `guard-write`, `limit-one-question`) lasciano passare l'operazione ed escono con 0; Claude riceve lo stesso messaggio come contesto, preceduto da «Avviso del kit (modalità solo avvisi, nulla è stato bloccato)», e il registro dei blocchi annota l'esito `avviso` invece di `bloccato`. Gli altri hook (che già non bloccano) funzionano come sempre. Con `off` non agisce nessun hook e `off` prevale su `avvisi`. `/kit:diagnosi` segnala la modalità come avviso. I divieti restano regole scritte: la modalità serve a misurarli, non a eluderli.

## Tempi degli hook

`node plugins/kit/scripts/tempi.mjs [ripetizioni]` lancia ogni hook come Claude Code (processo Node, JSON su stdin) in una cartella e una home temporanee e stampa mediana e massimo in millisecondi, con l'avvio a vuoto di Node come riferimento: la differenza è il costo dell'hook. Non è un hook e non tocca il repository né `~/.claude`. Misura del 2026-12-18 su Windows 11, Node 24.22.1, 15 esecuzioni: l'avvio di Node da solo costa circa 585 ms; `guard-commands`, `guard-write`, `check-write` e `limit-one-question` aggiungono 15-19 ms, `session-close` 28 ms, `session-start` e `prompt-start` 58-62 ms. Quasi tutta l'attesa è quindi l'avvio del processo Node, non il codice del kit: non c'è nulla da ottimizzare negli script. La causa dei 585 ms su questa macchina non è verificata.

## Blocchi per profilo nel `CLAUDE.md` modello

Il modello è uno solo. `<!-- blocco:no-mini -->` … `<!-- /blocco:no-mini -->` è testo tolto nel profilo `mini`; `<!-- blocco:solo-mini -->` … `<!-- /blocco:solo-mini -->` è testo tenuto solo lì. Ogni marcatore sta da solo sulla riga e i blocchi non si annidano. Copia (`regole.mjs`) e sincronizzazione filtrano il modello con `lib/marcatori.mjs`; con un marcatore non valido non scrivono nulla. Un campo nuovo con un default per il `mini` va in un blocco `no-mini` e nella riga dei default. Il peso del `CLAUDE.md` per profilo si legge con `node plugins/kit/scripts/misura.mjs`.

## Template incluso nel plugin

Claude Code copia nella cache solo la cartella del plugin (`plugins/kit`), quindi chi installa dal marketplace non ha il repository. Per questo il plugin porta con sé una copia del template in `plugins/kit/template/`: i moduli di `.claude/rules` e `.claude/rules-optional` (senza quelli solo del repository, `soloTemplate`), `_template/`, il `CLAUDE.md` modello e i file di root. Gli script la usano quando `KIT_CONFIG_TEMPLATE_DIR` non è impostata (`lib/template.mjs`, `templateDir()`).

**Chi modifica regole, `_template/`, il `CLAUDE.md` modello o i file di root rigenera la copia e la committa:** `node plugins/kit/scripts/template-incluso.mjs` (con `--verifica` non scrive e dice cosa differisce). Il test `template-incluso.test.mjs` fallisce se la copia non coincide con l'originale, quindi una PR che dimentica il passo non passa i test del plugin. La copia raddoppia i file nel repository (circa 530 KB); i fine riga non contano nel confronto.
