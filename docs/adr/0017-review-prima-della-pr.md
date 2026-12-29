# 0017. Code review prima della PR

**Stato:** accettata (2026-12-23), decisioni dell'utente (issue #349, passo #353).

## Contesto
Nessun hook né skill lanciava una review: un lavoro poteva arrivare in PR con build e test verdi e nessuno che ne avesse cercato i difetti.

## Decisione
1. `/code-review` è obbligatoria prima della PR per il lavoro non piccolo nei profili `standard` e `strutturato`; in `mini` è consigliata (`lavoro.md`).
2. La eseguono le skill: `/kit:consegna` prima dei commit, `/kit:pull-request develop` solo se il codice non è già stato rivisto. Sforzo predefinito `medium`, modificabile con un argomento.
3. Si rivede il lavoro del branch: commit, modifiche non committate e file non tracciati.
4. Un Bloccante ferma la PR; un Importante la ferma salvo un motivo dichiarato; un Suggerimento no. Dopo la correzione di un Bloccante si rivede solo la correzione.
5. Sono esenti la sola documentazione (regole, skill e `CLAUDE.md` non lo sono) e le modifiche piccole. L'utente può disattivarla per progetto (`CLAUDE.md`) o per una volta (`senza-review`).
6. `review.mjs` riconosce il codice già rivisto dalle impronte dei file, registrate dentro `.git`.

## Alternative scartate
- **Solo la regola:** nessuna garanzia.
- **Hook su `gh pr create`:** manca un modo affidabile per provare che la review è avvenuta.
- **Promemoria a fine risposta:** rumore.
- **Seconda review completa dopo ogni correzione, o nessuna:** la prima consuma troppi token, la seconda lascia passare correzioni sbagliate.

## Conseguenze
- Ogni consegna di lavoro non piccolo costa più token.
- Le PR aperte fuori dalle skill restano coperte solo dalla regola.
