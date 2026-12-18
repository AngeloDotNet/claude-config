---
description: Mostra in poche righe lo stato del progetto corrente: profilo delle regole, branch con modifiche e allineamento al remoto, issue padre aperta e prossima sub-issue. Sola lettura, senza modificare nulla. Si lancia solo su richiesta.
model: haiku
disable-model-invocation: true
disallowed-tools: Edit Write NotebookEdit
allowed-tools: Bash(node *)
---

# Stato del progetto

Non modificare nessun file. Rispondi in italiano.

Il rapporto che segue lo produce uno script deterministico (`stato.mjs`), non il tuo contesto: non correggerlo e non aggiungere voci o ipotesi di tua iniziativa.

```!
node "${CLAUDE_PLUGIN_ROOT}/scripts/stato.mjs"
```

1. Riporta il rapporto così com'è, senza riscriverlo.
2. Se una voce dice «non disponibile» o «non dichiarata», aggiungi una riga con il rimedio già indicato nella voce (di solito `/kit:diagnosi`). Non commentare le altre voci.
3. Se il rapporto dice «Stato non riuscito», riportalo e fermati.
4. Fermati: non iniziare nessuna attività senza che l'utente la chieda. Se per proporre un rimedio hai un dubbio, fai una sola domanda.

## Auto-miglioramento (sempre attivo)
- Se l'utente corregge il tuo output durante questa skill, o un risultato gli piace in modo particolare, **non modificare questo file di tua iniziativa**. Poni una sola domanda, «Vuoi che questo diventi una regola permanente di questa skill?», riassumendo in una riga la correzione o l'esempio.
- Questa skill vieta `Edit` e `Write` (frontmatter `disallowed-tools`): l'aggiornamento, se approvato, si fa con `skill-creator` in una sessione in cui la modifica è consentita, non durante questa esecuzione.
- Solo con un sì esplicito aggiorna il file con lo strumento `anthropic-skills:skill-creator`: inserisci la correzione, la regola o l'esempio nel `SKILL.md` o nel file di riferimento pertinente.
- Senza un sì esplicito non modificare la skill, nemmeno in parte. Una risposta ambigua non vale come sì: chiedi di nuovo, una domanda per volta.
