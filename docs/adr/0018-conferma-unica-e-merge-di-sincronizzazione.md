# 0018. Conferma unica e merge di sincronizzazione

**Stato:** accettata (2026-12-24), decisioni dell'utente del 2026-12-23 (issue #349, passi #356 e #359).

## Contesto
Dopo il merge su `main`, fuori da `/kit:consegna`, servivano tre conferme separate (tag, push del tag, release), e la sincronizzazione `main` → `develop` si proponeva quasi a ogni rilascio e aspettava un merge a mano.

## Decisione
- Dopo il merge su `main` una sola conferma, che nomina versione e commit e copre tag, push del tag, GitHub release e pulizia. La traccia è una riga nella PR mergiata.
- `/kit:consegna` non è più a lancio solo manuale: a lavoro finito Claude chiede «Lancio la consegna?» e senza il sì non parte.
- La sincronizzazione serve solo se `main` ha contenuto che `develop` non ha (`git merge-tree --write-tree`), non per il solo merge commit.
- **Deroga a «il merge è dell'utente»:** il merge della sola PR di sincronizzazione lo fa Claude. `guard-commands` lo ammette solo con il comando esatto da solo sulla riga, base `develop`, testa `bugfix/sync-main-into-develop*` dello stesso repository, merge commit di `main` il cui albero è quello di `git merge-tree` tra `origin/develop` e `origin/main`, `--match-head-commit`. La PR deve stare nel repository di `origin`; il contenuto si legge ignorando `git replace` e grafts; un attributo `merge` con driver su un file da unire blocca. Ogni errore blocca. La CI la legge Claude prima del merge (regola della skill, non verificata dall'hook).

## Alternative scartate
- Consegna avviata in autonomia, anche solo per i progetti che la attivano.
- Merge affidato al solo testo della regola, senza controllo dell'hook.

## Conseguenze
- Claude può scrivere su `develop` in un caso: un contenuto già presente in `main`, ricalcolato dall'hook.
- L'hook chiama `gh` e `git fetch`: il suo timeout sale a 60 secondi, perché un hook scaduto non blocca.
- Serve Git 2.38 o successivo; con un Git precedente il merge resta all'utente.
