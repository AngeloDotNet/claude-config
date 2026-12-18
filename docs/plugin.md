# Plugin `kit`: funzionamento

Installazione e aggiornamento sono in [installazione.it.md](installazione.it.md); la tabella di cosa blocca o avvisa ogni hook è in [mappa-kit.md](mappa-kit.md).

## Sincronizzazione delle regole

Un progetto con le regole del kit può ricevere gli aggiornamenti da solo all'avvio: è il disegno approvato in [ADR 0004](adr/0004-sincronizzazione-automatica-regole.md). È spento per default e si attiva per progetto (vedi [Hook](#hook)). Senza attivazione si usa `/kit:regole`. La lettura delle regole dall'ultimo tag di rilascio (`plugins/kit/scripts/lib/release.mjs`) e il motore di sincronizzazione (`regole.mjs sincronizza`, con il registro `.claude/kit-regole.json`) sono usati dall'hook `session-start` all'avvio.

## Hook

Le operazioni sui file di `/kit:regole` (copia per profilo, confronto, aggiornamento con `.bak`, spostamenti) le fa lo script `regole.mjs`, con i suoi test. L'elenco dei moduli (nome, cartella, profilo minimo, versione breve, descrizione) sta nel manifest del template, `_template/moduli.json`, non nel codice. I controlli del plugin stanno in sette script. `session-start` (SessionStart, solo avvio e ripresa) sincronizza le regole del progetto con l'ultimo tag del template, ma è spento per default: si attiva per progetto con `"sincronizzazione": true` nella sua voce di `~/.claude/kit-progetti.json`. Con l'attivazione, l'avviso sul template è dato da questo hook e non da `prompt-start`. I controlli su scrittura sono raggruppati: `guard-write` (segreti e pattern vietati, prima della scrittura), `check-write` (qualità e pratica, dopo la scrittura). Gli altri sono `guard-commands`, `limit-one-question`, `prompt-start` (regola della domanda unica, con il richiamo a piano e issue solo nei progetti con il kit e profilo diverso da `mini`, regole cambiate, versione del plugin più vecchia di quella nel template, una volta per sessione, e, finché non si risponde, la domanda sulla wiki del progetto, una volta per sessione e non nel profilo `mini`) e `session-close` (promemoria a fine di ogni risposta: chiusura e sito di documentazione, più l'avviso sul cambio di modello, una volta per sessione). Il piano non è più un file controllato dagli hook: vive nelle issue, e la rilettura di `CLAUDE.md`, delle regole e delle issue aperte è la regola di `core.md` §6.16, che Claude applica a ogni sessione. Il comando `/kit:buongiorno` la ripete su richiesta, con il riepilogo del lavoro.

## Fonti da rileggere

`node plugins/kit/scripts/fonti.mjs` elenca le righe di `docs/fonti.md` la cui data di lettura più recente ha più di sei mesi (`--oggi AAAA-MM-GG` per provare un'altra data). A inizio sessione nuova, solo nel repository del kit, `session-start.mjs` mostra un avviso di una riga se ce ne sono. Il test `fonti.test.mjs` fissa la logica con date fisse. È un promemoria: non blocca nulla.

## Peso delle regole

`node plugins/kit/scripts/misura.mjs` stampa, per profilo, i caratteri e i token stimati (caratteri diviso 4) delle regole sempre caricate e di quelle con `paths:`, per un progetto fullstack con sicurezza estesa. Il test `misura.test.mjs` fallisce se una soglia è superata: si riduce il testo oppure si alza di proposito la soglia in `scripts/lib/misura.mjs`.

## Registro dei blocchi

Ogni volta che `guard-commands`, `guard-write` o `limit-one-question` bloccano qualcosa, il kit aggiunge una riga a `~/.claude/kit-log.jsonl` (fuori dai repository): data, hook, regola (per esempio `push-force`, `segreto`, `skip`, `domanda-multipla`), esito e nome della cartella del progetto. **Non** registra il contenuto del comando, del file o del messaggio, né i nomi di branch e di file. Serve a misurare i falsi positivi e a decidere quali regole correggere: `/kit:diagnosi` mostra i blocchi degli ultimi sette giorni e le regole più frequenti. Il file si limita da solo alle ultime mille righe; si cancella a mano quando vuoi, e `KIT_LOG=off` (anche `0` o `false`) spegne la scrittura.

## Sospendere gli hook

Per sospendere tutti gli hook del kit senza disinstallare il plugin (per esempio per capire se un blocco è un falso positivo) ci sono due interruttori, che imposti solo tu:

- la variabile d'ambiente `KIT_HOOKS=off` (vale anche `0` o `false`), per ogni progetto delle sessioni che la ereditano;
- `"hooks": "off"` nella voce del progetto di `~/.claude/kit-progetti.json`, solo per quel progetto (anche da una sua sottocartella).

Con l'interruttore su `off` non agisce nessun hook, **blocchi compresi** (comandi vietati, segreti, domanda unica): i divieti restano solo regole scritte. `/kit:diagnosi` segnala la sospensione come avviso. Per riattivare, togli la variabile o la voce.
