# 0008. Database e reverse proxy esclusi dal compose

**Stato:** accettata. Decisione già in vigore nelle regole, registrata a posteriori il 2026-12-11 (issue #217).

## Contesto
Il database (SQL Server o PostgreSQL) e il reverse proxy nginx sono già configurati sul server che ospita i container: il compose non deve ridefinirli (CHANGELOG e `docker.md`).

**Motivazione ricostruita** (non risulta registrata, da correggere se non è questa):
- dati e certificati restano in carico a chi gestisce il server, con backup e aggiornamenti indipendenti dal ciclo di vita dell'applicazione.

## Decisione
- Il compose contiene l'applicazione e i soli servizi di supporto concordati (per esempio Redis e RabbitMQ), mai database né reverse proxy.
- Claude non genera per essi immagini, volumi, configurazioni o script; la stringa di connessione arriva da variabili d'ambiente valorizzate da `.env`.

## Conseguenze
- L'ambiente locale richiede un database già esistente.
- Header di sicurezza, HTTPS e proxy fidati dipendono da una configurazione che sta fuori dal repository (`security-backend.md`, «Dietro un reverse proxy»).
