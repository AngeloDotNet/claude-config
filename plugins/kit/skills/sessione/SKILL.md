---
description: Riferisce su una sessione di Claude Code leggendo il registro su disco (non il contesto del modello): durata, risposte, token, strumenti usati, chiamate identiche ripetute, file riletti, errori degli strumenti, pause lunghe e compattazioni, ogni rilievo con la riga del registro. Serve a capire perché una sessione è stata lenta, costosa o ha ripetuto lavoro. Sola lettura: conta e non giudica. Si lancia solo su richiesta.
model: haiku
disable-model-invocation: true
disallowed-tools: Edit Write NotebookEdit
allowed-tools: Bash(node *)
---

# Rapporto sulla sessione

Non modificare nessun file. Rispondi in italiano.

Il rapporto che segue è stato letto dal registro della sessione corrente, non dal tuo contesto: non correggerlo e non aggiungere cifre che non ci sono. Ogni cifra e ogni rilievo vengono dal registro o da un comando che hai eseguito; senza il numero di riga del registro non è un rilievo.

```!
node "${CLAUDE_PLUGIN_ROOT}/scripts/sessione.mjs" "${CLAUDE_SESSION_ID}"
```

1. Riporta il rapporto così com'è, senza riscriverlo. Se dice che il registro non è stato trovato o non è leggibile, riportalo e fermati.
2. **Una sessione passata:** se l'utente vuole il rapporto su un'altra sessione, chiedi con una sola domanda l'id della sessione o il percorso del suo file `.jsonl` (in `~/.claude/projects/<progetto>/`), poi esegui `node "${CLAUDE_PLUGIN_ROOT}/scripts/sessione.mjs" <id>` oppure `... --file <percorso>` e riporta l'esito. Non cercare registri di tua iniziativa.
3. **Problema dichiarato:** se l'utente ha detto cosa lo preoccupa («troppo lenta», «costosa», «rifà le stesse cose»), indica per ciascun rilievo del rapporto che lo riguarda una riga con la cifra e il numero di riga. Se nessun rilievo lo riguarda, dillo: il rapporto non spiega tutto.
4. Non proporre correzioni delle regole o delle skill e non ipotizzare cause: il rapporto riferisce, decide l'utente. Se serve leggere un punto del registro, usa `Read` sulla riga citata.
5. Se il rapporto non ha rilievi, dillo in una riga.

## Auto-miglioramento (sempre attivo)
- Se l'utente corregge il tuo output durante questa skill, o un risultato gli piace in modo particolare, **non modificare questo file di tua iniziativa**. Poni una sola domanda, «Vuoi che questo diventi una regola permanente di questa skill?», riassumendo in una riga la correzione o l'esempio.
- Questa skill vieta `Edit` e `Write` (frontmatter `disallowed-tools`): l'aggiornamento, se approvato, si fa con `skill-creator` in una sessione in cui la modifica è consentita, non durante questa esecuzione.
- Solo con un sì esplicito aggiorna il file con lo strumento `anthropic-skills:skill-creator`: inserisci la correzione, la regola o l'esempio nel `SKILL.md` o nel file di riferimento pertinente.
- Senza un sì esplicito non modificare la skill, nemmeno in parte. Una risposta ambigua non vale come sì: chiedi di nuovo, una domanda per volta.
