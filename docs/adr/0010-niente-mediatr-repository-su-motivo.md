# 0010. Niente MediatR né AutoMapper; repository solo se motivato

**Stato:** accettata. Decisione già in vigore nelle regole, registrata a posteriori il 2026-12-11 (issue #217).

## Contesto
MediatR (dalla versione 13) e AutoMapper (dalla 15) hanno una licenza commerciale, in contrasto con `core.md` §3 (`backend.md` §1; licenze verificate sul post di Jimmy Bogard, vedi CHANGELOG). Sul repository la regola dice che il `DbContext` di EF Core è già repository e Unit of Work, e che ogni astrazione in più deve avere un motivo dichiarato (`backend-architecture.md` §2c).

**Motivazione ricostruita** (non risulta registrata, da correggere se non è questa):
- il divieto di mediator e mapper di terze parti è anche una scelta del kit, indipendente dalla licenza: un handler o un service chiamato direttamente e un mapping con metodi di estensione si leggono e si seguono nel codice.

## Decisione
- Non si propongono MediatR, mediator di terze parti né AutoMapper. La forma di handler o service la sceglie il progetto; il mapping usa metodi di estensione.
- Il repository non si introduce di default, in nessuna architettura: Claude lo propone con motivazione, se ricorre un criterio di §2c, e aspetta conferma.

## Conseguenze
- Validazione, log e transazioni trasversali si realizzano con i mezzi del framework, non con una pipeline di mediator.
- `guard-patterns` blocca MediatR e AutoMapper, con deroga solo tramite `kit-allow`.
