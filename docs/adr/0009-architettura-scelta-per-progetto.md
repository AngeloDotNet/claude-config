# 0009. Vertical Slice o Clean Architecture, scelta per progetto

**Stato:** accettata. Decisione già in vigore nelle regole, registrata a posteriori il 2026-12-11 (issue #217).

## Contesto
Le regole backend descrivono due architetture, Vertical Slice (`backend-architecture.md` §2a) e Clean (§2b), alla pari (`backend.md` §1).

**Motivazione ricostruita** (non risulta registrata, da correggere se non è questa):
- i progetti hanno dimensioni e complessità di dominio diverse, e nessuna delle due architetture è la migliore per tutti.

## Decisione
- L'architettura si decide una volta per progetto e si scrive nel `CLAUDE.md` (`core.md` §6.4). Non c'è un default.
- In un progetto esistente si rileva dal codice e si conferma con l'utente.

## Conseguenze
- Le regole vanno mantenute per due architetture, comprese le strutture dei test (`qualita.md` §4).
- Cambiare architettura a progetto avviato è un refactoring ampio: richiede un piano e la conferma.
