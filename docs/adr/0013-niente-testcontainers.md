# 0013. Integration test senza Testcontainers

**Stato:** accettata. Decisione già in vigore nelle regole, registrata a posteriori il 2026-12-11 (issue #217).

## Contesto
Gli integration test richiedono un database reale. Testcontainers è stato sostituito da un progetto dedicato di integration test con un database reale di prova (CHANGELOG, `core.md` v3.9, 2026-10-29; `backend-app.md` §4.5).

**Motivazione ricostruita** (non risulta registrata, da correggere se non è questa):
- i test non devono dipendere da Docker, che nel kit è opzionale, né orchestrare risorse da codice.

## Decisione
- Niente Testcontainers né strumenti simili.
- Gli integration test usano un'istanza di database di prova dello stesso motore, con un database per esecuzione; mai EF Core InMemory.

## Conseguenze
- Serve un'istanza di database di prova sempre disponibile, anche in CI, che qualcuno deve gestire.
- L'isolamento tra esecuzioni è a carico del progetto di test.
