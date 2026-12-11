# 0011. Identificatori: `long` dal database o `Guid` ordinabile secondo il motore

**Stato:** accettata. Decisione già in vigore nelle regole, registrata a posteriori il 2026-12-11 (issue #217).

## Contesto
Un GUID casuale come chiave clusterizzata frammenta l'indice. `Guid.CreateVersion7()` è ordinabile nel tempo, ma SQL Server ordina `uniqueidentifier` con un criterio di byte diverso, e l'ordine si perde nell'indice clusterizzato (`backend-regole.md`, «Identificatori»; fonti web discordi, `docs/fonti.md`, 2026-11-13).

**Motivazione ricostruita** (non risulta registrata, da correggere se non è questa):
- la scelta dipende dal motore perché il comportamento dell'indice è diverso.

## Decisione
- Chiave `long` generata dal database, oppure `Guid`. Mai `Guid.NewGuid()` come chiave clusterizzata su SQL Server.
- PostgreSQL: `Guid.CreateVersion7()` per i `Guid` generati dall'applicazione.
- SQL Server: generatore sequenziale di EF Core, oppure chiave primaria non clusterizzata e indice clusterizzato su un'altra colonna.

## Conseguenze
- La generazione degli identificatori non è identica sui due motori.
- Su SQL Server l'uso di `CreateVersion7()` si decide solo dopo un benchmark sullo schema reale.
