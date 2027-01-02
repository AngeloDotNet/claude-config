# Guida di migrazione tra versioni

Che cosa fare quando si aggiorna il kit a una versione che richiede un intervento o cambia comportamento. Si parte dalla 2.0.0. Il criterio di versionamento è nell'[ADR 0014](adr/0014-politica-semver-del-kit.md); ogni nuova versione MAJOR aggiunge qui una sezione.

## In ogni aggiornamento

1. Aggiorna il clone del template (`git pull`) e il plugin: passi in [installazione.it.md](installazione.it.md#aggiornare-il-plugin).
2. In ogni progetto con le regole lancia `/kit:regole`: mostra le differenze, chiede conferma e salva un `.bak`.
3. Se salti più versioni, leggi tutte le sezioni intermedie, dalla più vecchia.

## 3.16.0: solo i tipi di AppEngine e CLAUDE.md più corto nel mini

- Le regole usano solo i tipi di risultato di AppEngine e la validazione dei campi risponde `422`. Un progetto ancora su `OperationResults` riceve la proposta di migrare.
- Nel profilo `mini` il `CLAUDE.md` modello non ha più i campi con un default. Un progetto `mini` con la sincronizzazione attiva riceve una domanda sulla sezione «Regole».
- **Da fare:** aggiorna il plugin e lancia `/kit:regole`. Solo un progetto ancora su `OperationResults` interviene sul codice, per migrare ad AppEngine.

## 3.12.0: ciclo di lavoro e piano anche nel mini

- `core.md` 4.11 aggiunge il «Ciclo di lavoro» (ragiona, pianifica, esegui, controlla), valido in ogni profilo per le richieste che modificano il progetto, tranne nei progetti solo Git.
- Nel profilo `mini` il lavoro non piccolo si pianifica ora con issue padre e sub-issue, o con il file locale senza `gh`. Le modifiche piccole restano senza piano.
- Con il «via libera per tutto il piano» i test rossi fermano Claude al terzo tentativo, non al primo.
- **Da fare:** nessun intervento sui file. Aggiorna il plugin e lancia `/kit:regole`.

## 3.4.0: sicurezza frontend sempre caricata

- Le regole di sicurezza frontend (ex `security-frontend.md`) sono nella §9 di `frontend.md` e si caricano sui file frontend in ogni profilo, anche senza la «sicurezza estesa».
- **Da fare:** un progetto frontend che non le aveva le riceve per la prima volta; controlla il codice esistente su `innerHTML`, storage e CSP.

## 3.3.0: moduli Git rinominati

- `git.md` e `git-avanzato.md` non esistono più: le regole sono in `git-flusso.md` e in `core.md` §5c. Uscita come minor; secondo l'ADR 0014 oggi sarebbe MAJOR.
- **Da fare:** `/kit:regole` rimuove i due file, con `.bak` e un solo ok. Correggi i rimandi a quei file nel `CLAUDE.md` del progetto.

## 3.1.0: commenti di codice in italiano

- Il default per i commenti di codice, XML `<summary>` compresi, diventa l'italiano; identificatori e messaggi di commit restano in inglese ([ADR 0002](adr/0002-commenti-in-italiano.md)).
- **Da fare:** nulla sui file. Se un progetto deve avere commenti in inglese, chiedilo esplicitamente.

## 3.0.0: comandi accorpati

| Prima | Ora |
|---|---|
| `/kit:consegna` | `/kit:verifica` |
| `/kit:copia-regole`, `/kit:aggiorna-regole` | `/kit:regole` |

## 2.0.0: profili, issue e comandi di revisione

| Prima | Ora |
|---|---|
| `/kit:sicurezza`, `/kit:gdpr-dati`, `/kit:accessi-api`, `/kit:dati-efcore`, `/kit:accessibilita-ui`, `/kit:colori-tema`, `/kit:localizzazione`, `/kit:qualita-test`, `/kit:review-regole` | `/kit:revisione <tema>` |
| `/kit:verifica-frontend` | `/kit:verifica` |
| `/kit:aggiorna-docs` | `/kit:buonasera` |
| `PIANO.md`, `CHECKLIST.md` | issue padre con le sub-issue |

- Arrivano i profili `mini`, `standard` e `strutturato`: un progetto già avviato resta `strutturato` finché non lo cambi nel `CLAUDE.md`.
- **Da fare:** se hai un `PIANO.md` con passi aperti, Claude chiede se migrarlo in issue; non lo cancella da solo.
