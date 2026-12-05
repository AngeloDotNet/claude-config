---
description: Mostra quali modelli sono stati usati nella sessione corrente e per cosa (sessione, skill, subagent), leggendo il registro della sessione e non il contesto del modello. Sola lettura. Si lancia solo su richiesta.
model: haiku
disable-model-invocation: true
disallowed-tools: Edit Write NotebookEdit
allowed-tools: Bash(node *)
---

# Modelli usati nella sessione

Non modificare nessun file. Rispondi in italiano.

Il log che segue è stato letto dal registro della sessione (il campo `message.model` di ogni risposta), non dal tuo contesto: non correggerlo e non aggiungere ipotesi sul modello che pensi di essere.

```!
node "${CLAUDE_PLUGIN_ROOT}/scripts/modelli.mjs" "${CLAUDE_SESSION_ID}"
```

Riporta il log così com'è, senza modificarlo. Se dice che il registro non è stato trovato o non è leggibile, riportalo e fermati. Se compare un solo modello, dillo in una riga: nella sessione non c'è stato nessun cambio.

## Auto-miglioramento (sempre attivo)
- Se l'utente corregge il tuo output durante questa skill, o un risultato gli piace in modo particolare, **non modificare questo file di tua iniziativa**. Poni una sola domanda, «Vuoi che questo diventi una regola permanente di questa skill?», riassumendo in una riga la correzione o l'esempio.
- Questa skill vieta `Edit` e `Write` (frontmatter `disallowed-tools`): l'aggiornamento, se approvato, si fa con `skill-creator` in una sessione in cui la modifica è consentita, non durante questa esecuzione.
- Solo con un sì esplicito aggiorna il file con lo strumento `anthropic-skills:skill-creator`: inserisci la correzione, la regola o l'esempio nel `SKILL.md` o nel file di riferimento pertinente.
- Senza un sì esplicito non modificare la skill, nemmeno in parte. Una risposta ambigua non vale come sì: chiedi di nuovo, una domanda per volta.
