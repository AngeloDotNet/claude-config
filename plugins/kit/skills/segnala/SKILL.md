---
description: Prepara il testo di una segnalazione su un problema del kit, da incollare in una issue: versioni, piattaforma, errori e avvisi della diagnosi e blocchi più frequenti degli hook, con percorsi, nome utente ed email sostituiti da segnaposto. Non invia nulla e non apre issue. Si lancia solo su richiesta.
model: haiku
disable-model-invocation: true
disallowed-tools: Edit Write NotebookEdit
allowed-tools: Bash(node *)
---

# Segnalazione del kit

Non modificare nessun file, non aprire issue e non inviare nulla. Rispondi in italiano.

Il testo che segue lo produce uno script deterministico (`segnala.mjs`), che sostituisce percorsi, nome utente ed email con segnaposto: non correggerlo e non aggiungere dati di tua iniziativa.

```!
node "${CLAUDE_PLUGIN_ROOT}/scripts/segnala.mjs"
```

1. Riporta il testo così com'è, dentro un blocco di codice Markdown, perché l'utente lo copi senza perdere la formattazione.
2. Ricorda in una riga che il testo va riletto prima di incollarlo, perché il filtro dei dati personali non è infallibile, e che la segnalazione si apre a mano su GitHub (per una falla di sicurezza si usa il reporting privato, mai una issue pubblica: `SECURITY.md`).
3. Se il rapporto dice «Segnalazione non riuscita», riportalo e fermati.
4. Fermati: non iniziare nessuna attività senza che l'utente la chieda. Se hai un dubbio, fai una sola domanda.

## Auto-miglioramento (sempre attivo)
- Se l'utente corregge il tuo output durante questa skill, o un risultato gli piace in modo particolare, **non modificare questo file di tua iniziativa**. Poni una sola domanda, «Vuoi che questo diventi una regola permanente di questa skill?», riassumendo in una riga la correzione o l'esempio.
- Questa skill vieta `Edit` e `Write` (frontmatter `disallowed-tools`): l'aggiornamento, se approvato, si fa con `skill-creator` in una sessione in cui la modifica è consentita, non durante questa esecuzione.
- Solo con un sì esplicito aggiorna il file con lo strumento `anthropic-skills:skill-creator`: inserisci la correzione, la regola o l'esempio nel `SKILL.md` o nel file di riferimento pertinente.
- Senza un sì esplicito non modificare la skill, nemmeno in parte. Una risposta ambigua non vale come sì: chiedi di nuovo, una domanda per volta.
