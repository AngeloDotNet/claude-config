# 0014. Politica SemVer del kit

**Stato:** accettata (2026-12-11), decisione dell'utente (issue #221).

## Contesto
Il kit ha rilasci `X.Y.Z` e `git-pr-rilascio.md` dice solo che `feat` alza la minor, `fix` la patch e un breaking change la major. Non era scritto che cosa sia un breaking change per un kit fatto di regole, hook e comandi (`ANALISI-MIGLIORAMENTI.md`).

## Decisione
Conta ciò che deve fare chi usa il kit.

| Versione | Quando |
|---|---|
| **MAJOR** | Chi usa il kit deve intervenire: un comando, un argomento, un hook o un modulo di regole è rimosso o rinominato; la numerazione dei `§` cambia; il formato di `CLAUDE.md` o di `kit-progetti.json` non è più compatibile. |
| **MINOR** | Aggiunte, e regole o blocchi nuovi o più severi che non richiedono interventi sui file. |
| **PATCH** | Correzioni, falsi positivi, testi. |

- Un blocco o una regola più severi che restano MINOR si segnalano nel `CHANGELOG.md`.
- La versione del kit è quella di `plugins/kit/.claude-plugin/plugin.json`; il tag è `X.Y.Z`, senza prefisso. I tag `v1.9.0`–`v1.11.0` sono storici e non si cambiano.
- Le versioni nell'intestazione dei singoli moduli di regole sono indipendenti dalla versione del kit.

## Conseguenze
- Prima di un rilascio si controlla il `CHANGELOG.md` con questi criteri, non solo con il tipo dei commit.
- Una regola più severa in una MINOR può fermare un lavoro che prima passava: il `CHANGELOG.md` deve dirlo.
- Ogni MAJOR richiede di indicare che cosa deve fare chi aggiorna (guida di migrazione, issue #222).
