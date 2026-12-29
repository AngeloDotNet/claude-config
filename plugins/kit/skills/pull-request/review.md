# Code review prima della PR

Procedura usata da `/kit:consegna` (prima dei commit) e da `/kit:pull-request develop` (se lanciata da sola). La regola è in `lavoro.md`, «Review prima della PR». `<base>` è `develop`, oppure `main` per un `hotfix/`.

## 1. Se eseguirla
Esegui `node "${CLAUDE_PLUGIN_ROOT}/scripts/review.mjs" stato <base>`. Salta la review, dicendo quale caso vale, se:
- l'esito è «nessuna modifica», «solo documentazione» o «già rivisto»;
- la modifica è piccola secondo `workflow.md` §6.15c (tutte le condizioni vere; nel dubbio non è piccola);
- il `CLAUDE.md` della radice ha la riga «Review prima della PR: facoltativa» (riporta il motivo);
- l'utente ha passato l'argomento `senza-review` (vale solo per questa volta).

Negli ultimi due casi, e solo in quelli, scrivi nella descrizione della PR «Code review skipped by the user», con il motivo. Non saltarla di tua iniziativa per fretta o perché build e test sono verdi. `/security-review` non dipende da questa scelta.

## 2. Esecuzione
Lancia la skill `code-review` con lo strumento `Skill`. Argomenti: il livello (`medium`, salvo quello passato dall'utente: `low`, `high`, `xhigh`, `max`; mai `ultra`), poi l'ambito scritto per esteso: «le modifiche rispetto a `git merge-base <base> HEAD`, comprese quelle non committate e i file non tracciati: <elenco «Da rivedere»>». Senza ambito esplicito il confronto è con il branch predefinito del remoto e i file nuovi possono restare fuori. Controlla che i file esaminati siano quelli dell'elenco e rivedi quelli mancanti.

Se la skill `code-review` non è disponibile, fermati e dichiaralo: non sostituirla con una lettura tua presentata come review.

## 3. Esito
Verifica ogni rilievo sul codice (`lavoro.md`, «Commenti di review»), poi classificalo con la scala del kit, non con quella dello strumento:

| Gravità | Cosa fa |
|---|---|
| Bloccante | ferma la PR: si corregge |
| Importante | ferma la PR, salvo un motivo dichiarato dall'utente o dal piano, riportato nella descrizione |
| Suggerimento | non ferma: si elenca |

I rilievi scartati si elencano con il motivo. Un difetto che esisteva già prima del lavoro non ferma la PR e diventa una issue; se è di sicurezza si segnala solo in chat (`workflow.md` §6.22).

## 4. Dopo una correzione
Riesegui build e test. **Seconda review solo se hai corretto un Bloccante**, e solo sulle correzioni: stessi argomenti, con l'elenco dei file toccati dalla correzione. Se hai corretto solo un Importante bastano build e test. Al terzo giro con un Bloccante ancora aperto fermati e poni una domanda (`core.md`, «Ciclo di lavoro»).

## 5. Registrazione
Quando non resta nulla che fermi la PR: `node "${CLAUDE_PLUGIN_ROOT}/scripts/review.mjs" segna <base>`. Non registrare una review saltata o non conclusa. Nel riepilogo: livello, numero di rilievi per gravità, cosa è stato corretto.
