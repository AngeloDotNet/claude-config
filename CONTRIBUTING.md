# Contributing / Contribuire

🇬🇧 English · [🇮🇹 Italiano](#italiano)

Thanks for your interest. The rules, skills and messages of the kit are written **in Italian**; issues and pull requests in English or Italian are both welcome.

## Before you start
- For a bug or an idea, open an issue first (templates provided). For a security problem, **do not** open an issue: see [SECURITY.md](SECURITY.md).
- Only free software under a permissive licence (MIT, Apache-2.0, BSD) may be added; declare name, version and reason of any new dependency.

## Workflow
1. Branch from `develop` (`feature/short-name` or `bugfix/short-name`). Never commit to `main` or `develop`.
2. Commit messages in English, [Conventional Commits](https://www.conventionalcommits.org/): `type(scope): description` (`feat`, `fix`, `docs`, `test`, `ci`, `chore`, ...), imperative, lowercase, no final period, max 72 characters.
3. Add files by name, no secrets or generated files.
4. Update `README.md` and `CHANGELOG.md` when behaviour, configuration or structure changes (format: see the top of `CHANGELOG.md`).
5. If you change rules, `_template/`, the `CLAUDE.md` template or the root files, regenerate the copy bundled in the plugin: `node plugins/kit/scripts/template-incluso.mjs` (a test fails otherwise). Run the plugin tests: `node --test "plugins/kit/tests/*.test.mjs"` (tried with Node.js 24, a supported LTS is recommended; takes a few minutes).
6. Open a pull request **towards `develop`**. It is merged with squash.

Code comments are in Italian; identifiers in English.

---

## Italiano

Regole, skill e messaggi del kit sono **in italiano**; issue e pull request vanno bene in italiano o in inglese.

### Prima di iniziare
- Per un bug o un'idea apri prima una issue (ci sono i modelli). Per un problema di sicurezza **non** aprire una issue: vedi [SECURITY.md](SECURITY.md).
- Si aggiunge solo software gratuito con licenza permissiva (MIT, Apache-2.0, BSD); di ogni nuova dipendenza si dichiarano nome, versione e motivo.

### Flusso
1. Crea il branch da `develop` (`feature/nome-breve` o `bugfix/nome-breve`). Mai commit su `main` o `develop`.
2. Messaggi di commit in inglese, Conventional Commits: `tipo(scope): descrizione` (`feat`, `fix`, `docs`, `test`, `ci`, `chore`, ...), all'imperativo, minuscolo, senza punto finale, al massimo 72 caratteri.
3. Aggiungi i file per nome; niente segreti né file generati.
4. Aggiorna `README.md` e `CHANGELOG.md` quando cambiano comportamento, configurazione o struttura (formato: in testa a `CHANGELOG.md`).
5. Se cambi regole, `_template/`, il `CLAUDE.md` modello o i file di root, rigenera la copia inclusa nel plugin: `node plugins/kit/scripts/template-incluso.mjs` (altrimenti un test fallisce). Esegui i test del plugin: `node --test "plugins/kit/tests/*.test.mjs"` (provato con Node.js 24, si consiglia una LTS supportata; richiede qualche minuto).
6. Apri la pull request **verso `develop`**. Il merge è con squash.

I commenti di codice sono in italiano; gli identificatori in inglese.
