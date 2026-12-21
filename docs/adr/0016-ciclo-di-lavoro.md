# 0016. Ciclo di lavoro: ragiona, pianifica, esegui, controlla

**Stato:** accettata (2026-12-21), decisioni dell'utente (issue #325, passo #329). Modifica la riga «Piano come issue padre» della mappa dell'ADR 0001.

## Contesto
Le fasi di ragionamento, piano, esecuzione e controllo esistevano già, sparse tra `core.md`, `workflow.md`, `lavoro.md` e `qualita.md`, senza essere dichiarate come un ciclo. Nel profilo `mini` `workflow.md` non è caricato, quindi un lavoro non piccolo poteva partire senza piano.

## Decisione
1. `core.md`, «Ciclo di lavoro», vale in ogni profilo per ogni richiesta che modifica il progetto. Restano fuori le richieste di sola lettura e il tipo «solo Git».
2. Le modifiche piccole (`workflow.md` §6.15c) seguono il ciclo in forma ridotta: due righe in chat, senza issue.
3. Il lavoro non piccolo si pianifica allo stesso modo in ogni profilo: issue padre, sub-issue, un passo alla volta; senza `gh`, il file locale. Nel profilo `mini` le regole si leggono da `.claude/rules-optional/` quando servono.
4. L'avvio di un progetto `mini` resta con il piano in chat.
5. Un controllo fallito riporta a ragionare; al terzo tentativo fallito Claude si ferma e chiede. Vale anche con il «via libera per tutto il piano».
6. Le fasi non si annunciano per nome: si vede il contenuto.

## Alternative scartate
- **Piano solo in chat nel `mini`:** più leggero, ma non sopravvive a un `/clear`; l'utente ha preferito un solo modo di pianificare.
- **Ciclo completo anche per le modifiche piccole:** aprire e chiudere le issue costa più della modifica.
- **Fermarsi al primo test rosso con il «via libera»:** due soglie diverse da ricordare.

## Conseguenze
- Le regole sempre caricate crescono: la soglia del profilo `mini` passa da 19000 a 20500 caratteri.
- Un progetto `mini` con un lavoro non piccolo apre issue, o il file locale se `gh` non c'è.
- L'hook `prompt-start` richiama il piano in ogni profilo. Le issue per i problemi trovati lavorando (§6.22) restano da `standard` in su.
- Il ciclo è una regola scritta: gli hook non possono verificare che sia stato seguito.
