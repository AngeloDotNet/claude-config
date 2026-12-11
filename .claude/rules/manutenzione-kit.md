---
paths:
  - ".claude/rules/**"
  - ".claude/rules-optional/**"
  - "_template/**"
  - "docs/fonti.md"
---
# Manutenzione del kit: fonti verificate

> Versione 1.0 — ultima revisione: 2026-12-11.
> Vale solo nel repository del template: non si copia nei progetti (`_template/moduli.json`, elenco `soloTemplate`).

- **Fonte annotata (MUST):** chi aggiunge o cambia una regola che cita una licenza, una versione, uno standard o il comportamento di una API o di uno strumento, annota in `docs/fonti.md` la fonte ufficiale, la regola che la usa e la data di verifica (AAAA-MM-GG).
- **Solo ciò che si è letto:** si scrive la data solo per una fonte letta davvero in quel momento. Ciò che viene dalla memoria o non è stato controllato si dichiara «non verificato», mai con una data.
- **Scadenza: 6 mesi.** Prima di un rilascio si cercano in `docs/fonti.md` le voci con più di 6 mesi e quelle non verificate, si riportano all'utente e si ricontrollano con il suo via. Un esito diverso da quello annotato (per esempio una licenza cambiata) si segnala prima di toccare la regola.
