---
description: Diagnostica l'ambiente del kit nella cartella corrente: versione di Node, KIT_CONFIG_TEMPLATE_DIR, versione del plugin rispetto al template, regole e profilo del progetto, GitHub CLI e riga gh nel CLAUDE.md, voce in kit-progetti.json e stato della sincronizzazione. Serve a capire perché un hook non scatta o una skill si ferma. Sola lettura, senza modificare nulla. Si lancia solo su richiesta.
model: haiku
disable-model-invocation: true
disallowed-tools: Edit Write NotebookEdit
allowed-tools: Bash(node *)
---

# Diagnosi del kit

Non modificare nessun file. Rispondi in italiano.

Il rapporto che segue lo produce uno script deterministico (`diagnosi.mjs`), non il tuo contesto: non correggerlo e non aggiungere controlli o ipotesi di tua iniziativa.

```!
node "${CLAUDE_PLUGIN_ROOT}/scripts/diagnosi.mjs"
```

1. Riporta il rapporto così com'è, senza riscriverlo.
2. Per ogni riga `ERRORE`, poi per ogni `AVVISO`, in quest'ordine, scrivi una riga con la causa probabile e il rimedio che il rapporto già indica. Le righe `OK` e `INFO` non si commentano. I rimedi che modificano file, impostazioni o variabili d'ambiente li esegue l'utente: tu li proponi, non li applichi.
3. Se non ci sono errori né avvisi, dillo in una riga.
4. Se il rapporto dice «Diagnosi non riuscita», riportalo e fermati.
5. Fermati: non iniziare nessuna correzione senza che l'utente la chieda. Se per proporre un rimedio hai un dubbio, fai una sola domanda.

## Auto-miglioramento (sempre attivo)
- Se l'utente corregge il tuo output durante questa skill, o un risultato gli piace in modo particolare, **non modificare questo file di tua iniziativa**. Poni una sola domanda, «Vuoi che questo diventi una regola permanente di questa skill?», riassumendo in una riga la correzione o l'esempio.
- Questa skill vieta `Edit` e `Write` (frontmatter `disallowed-tools`): l'aggiornamento, se approvato, si fa con `skill-creator` in una sessione in cui la modifica è consentita, non durante questa esecuzione.
- Solo con un sì esplicito aggiorna il file con lo strumento `anthropic-skills:skill-creator`: inserisci la correzione, la regola o l'esempio nel `SKILL.md` o nel file di riferimento pertinente.
- Senza un sì esplicito non modificare la skill, nemmeno in parte. Una risposta ambigua non vale come sì: chiedi di nuovo, una domanda per volta.
