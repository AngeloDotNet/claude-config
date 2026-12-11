# 0012. Plugin come canale di distribuzione di hook e comandi

**Stato:** accettata. Decisione già in vigore nelle regole, registrata a posteriori il 2026-12-11 (issue #217).

## Contesto
Il kit ha controlli automatici (hook) e comandi che valgono per tutti i progetti, mentre le regole si copiano in ciascun progetto. Prima del plugin gli hook si potevano copiare a mano in `~/.claude/` (la wiki ne documenta la migrazione).

**Motivazione ricostruita** (non risulta registrata, da correggere se non è questa):
- la copia a mano non si aggiorna e rischia di far girare due volte lo stesso hook;
- un marketplace nel repository del template tiene insieme regole, hook e versione.

## Decisione
- Hook e comandi `/kit:...` si distribuiscono con il plugin `kit`, dal marketplace `claude-config` del repository; si installa una volta per macchina.
- Le regole non fanno parte del plugin: si copiano nel progetto e si allineano con `/kit:regole` o con la sincronizzazione (ADR 0004).

## Conseguenze
- Chi ha il plugin riceve le modifiche solo quando sale `version` in `plugin.json`, e deve aggiornarlo a mano.
- Il plugin e il template locale possono essere a versioni diverse: il kit lo segnala, non lo corregge.
- Senza plugin le regole restano caricate ma nessun controllo le applica.
