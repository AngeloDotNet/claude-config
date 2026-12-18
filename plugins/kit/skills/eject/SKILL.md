---
description: Toglie il kit da un progetto. Elenca i moduli di regole del kit copiati nel progetto (identici al template) e la voce del progetto in kit-progetti.json, poi li cancella per nome dopo una conferma. Lascia CLAUDE.md, la CI, le regole proprie e i file modificati dal progetto. Si lancia solo su richiesta.
model: haiku
disable-model-invocation: true
disallowed-tools: Edit Write NotebookEdit
allowed-tools: Bash(node *)
---

# Eject del kit dal progetto

Rispondi in italiano. Non modificare né cancellare nulla senza la conferma del passo 2.

L'elenco che segue lo produce uno script deterministico (`eject.mjs`) in sola lettura, non il tuo contesto: non correggerlo e non aggiungere file di tua iniziativa. Se il rapporto dice «Eject non riuscito», riportalo e fermati.

```!
node "${CLAUDE_PLUGIN_ROOT}/scripts/eject.mjs"
```

1. Riporta l'elenco così com'è: file da rimuovere, file da lasciare con il motivo, voce del progetto. Se «Da rimuovere» è vuoto, dillo e fermati.
2. Poni **una sola domanda**: «Vuoi che tolga questi N file e la voce del progetto?», con N preso dall'elenco. Senza un sì esplicito non cancellare nulla. Una risposta ambigua non vale come sì: chiedi di nuovo.
3. Con il sì, esegui `node "${CLAUDE_PLUGIN_ROOT}/scripts/eject.mjs" --applica` e riporta il risultato così com'è. Lo script cancella solo i file elencati, per nome, dentro `.claude/`; non usare nessun altro comando di cancellazione.
4. Chiudi con tre righe: le modifiche non sono committate e si annullano con git (`git restore <file>` per nome); `CLAUDE.md` e la CI restano e vanno rivisti dall'utente; il plugin `kit` resta installato finché l'utente non lo disinstalla, e i suoi hook restano attivi (con `KIT_HOOKS=off` si sospendono: `docs/plugin.md`).
5. Fermati: non committare e non iniziare nessuna attività senza che l'utente la chieda.

## Auto-miglioramento (sempre attivo)
- Se l'utente corregge il tuo output durante questa skill, o un risultato gli piace in modo particolare, **non modificare questo file di tua iniziativa**. Poni una sola domanda, «Vuoi che questo diventi una regola permanente di questa skill?», riassumendo in una riga la correzione o l'esempio.
- Questa skill vieta `Edit` e `Write` (frontmatter `disallowed-tools`): l'aggiornamento, se approvato, si fa con `skill-creator` in una sessione in cui la modifica è consentita, non durante questa esecuzione.
- Solo con un sì esplicito aggiorna il file con lo strumento `anthropic-skills:skill-creator`: inserisci la correzione, la regola o l'esempio nel `SKILL.md` o nel file di riferimento pertinente.
- Senza un sì esplicito non modificare la skill, nemmeno in parte. Una risposta ambigua non vale come sì: chiedi di nuovo, una domanda per volta.
