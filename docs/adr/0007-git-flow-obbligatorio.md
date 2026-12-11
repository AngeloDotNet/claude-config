# 0007. Git flow obbligatorio con `develop`

**Stato:** accettata. Decisione già in vigore nelle regole, registrata a posteriori il 2026-12-11 (issue #217).

## Contesto
Il kit prescrive un solo flusso git per ogni progetto: `main` contiene solo codice rilasciato, `develop` è il branch di integrazione e il lavoro sta su branch `feature/`, `bugfix/`, `release/` e `hotfix/` (`git-flusso.md`, «Branch»; `core.md` §5c).

**Motivazione ricostruita** (non risulta registrata, da correggere se non è questa):
- un flusso unico evita di decidere il modello a ogni progetto e permette a hook e skill di sapere su quali branch non committare;
- separare `develop` da `main` fa coincidere `main` con ciò che è rilasciato e taggato.

## Decisione
- Il git flow completo è obbligatorio, senza una variante semplificata; si deroga solo con approvazione esplicita dell'utente.
- Mai commit diretti su `main` o `develop`. Se `develop` manca, Claude chiede se crearlo.
- Squash per le PR verso `develop`, merge commit per ogni PR che coinvolge `main` (`git-pr-rilascio.md`). Le chiusure di git flow restano all'utente.

## Conseguenze
- Anche un progetto piccolo ha il passaggio in più da `develop` a `main`.
- `guard-commands` e le skill di commit, PR e rilascio si basano su questi nomi di branch.
- Dopo un rilascio serve riallineare `main` in `develop`.
