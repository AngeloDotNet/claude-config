---
paths:
  - ".claude/rules/**"
  - ".claude/rules-optional/**"
  - "_template/**"
  - "docs/fonti.md"
  - "plugins/kit/skills/**"
---
# Manutenzione del kit: fonti verificate e prova delle skill

> Versione 1.3 — ultima revisione: 2026-12-18.
> Vale solo nel repository del template: non si copia nei progetti (`_template/moduli.json`, elenco `soloTemplate`).

- **Fonte annotata (MUST):** chi aggiunge o cambia una regola che cita una licenza, una versione, uno standard o il comportamento di una API o di uno strumento, annota in `docs/fonti.md` la fonte ufficiale, la regola che la usa e la data di verifica (AAAA-MM-GG).
- **Solo ciò che si è letto:** si scrive la data solo per una fonte letta davvero in quel momento. Ciò che viene dalla memoria o non è stato controllato si dichiara «non verificato», mai con una data.
- **Scadenza: 6 mesi.** Prima di un rilascio si cercano in `docs/fonti.md` le voci con più di 6 mesi (le elenca `node plugins/kit/scripts/fonti.mjs`; a inizio sessione, in questo repository, un avviso le segnala) e quelle non verificate, si riportano all'utente e si ricontrollano con il suo via. Un esito diverso da quello annotato (per esempio una licenza cambiata) si segnala prima di toccare la regola.

## Copia del template nel plugin
- **MUST:** chi modifica `.claude/rules`, `.claude/rules-optional`, `_template/`, il `CLAUDE.md` modello o i file di root rigenera la copia in `plugins/kit/template/` (`node plugins/kit/scripts/template-incluso.mjs`) e la committa nello stesso passo; il test `template-incluso.test.mjs` fallisce altrimenti (`docs/plugin.md`, «Template incluso nel plugin»).

## Prova delle skill prima del rilascio
Spunto da `writing-skills` di superpowers (MIT), in forma leggera: una skill è documentazione di processo e si prova come il codice, perché una regola mai vista violata non dimostra di servire.
- **Prova (PREFER):** una skill nuova, o cambiata in modo sostanziale, si prova prima del rilascio con `skill-creator` (`anthropic-skills:skill-creator`, già usato per l'auto-miglioramento) o con subagent di prova lanciati su richiesta dell'utente (`lavoro.md`: niente subagent di iniziativa). Ordine: (1) base, lo scenario **senza** la modifica, annotando cosa fa Claude e con quali scuse, con le sue parole; (2) lo stesso scenario **con** la modifica: deve rispettare la regola; (3) una scusa nuova si chiude nel testo e si riprova. Se la base non mostra il difetto, non c'è nulla da correggere e la regola non si scrive.
- **Il tipo di prova segue il tipo di skill:** per le regole da rispettare sotto pressione (`pr-develop`, `pr-main`, `commit-passo`, `rilascio`) scenari con più pressioni insieme (fretta, lavoro già fatto, stanchezza, autorità); per le procedure meccaniche (`diagnosi`, `modelli`, `sessione`, `verifica`) uno scenario nuovo e uno senza dati, per trovare i vuoti; per un elenco di riferimento, ritrovare l'informazione e applicarla.
- **La forma segue il fallimento:** se Claude viola la regola sotto pressione serve un divieto con la tabella delle scuse; se la rispetta ma produce il formato sbagliato serve la ricetta di cosa produrre, non un altro divieto; se omette un elemento serve un campo obbligatorio nel modello; se il comportamento dipende da una condizione, una condizione su un fatto osservabile. Niente clausole «a meno che»: una vera eccezione è una condizione a sé.
- **Ripetizioni:** per provare una formulazione servono almeno 5 ripetizioni per variante e un controllo senza la regola, perché una sola prova inganna.
- **`description` delle skill che Claude può lanciare da sé** (senza `disable-model-invocation`): dice quando usarla, non riassume i passi, perché Claude seguirebbe il riassunto senza leggere il corpo. Per le skill a lancio manuale la descrizione è il testo del menu e può dire cosa fanno.
- **Esito registrato:** nella voce del CHANGELOG, con gli scenari provati e l'esito prima e dopo; ciò che non è stato provato si dichiara, come per le fonti.
