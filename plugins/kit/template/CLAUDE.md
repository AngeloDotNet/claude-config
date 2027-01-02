# CLAUDE.md — [NOME PROGETTO]

<!-- blocco:no-mini -->
<!--
Copia questo file nella radice del progetto come `CLAUDE.md` e compila i campi tra [parentesi].
I moduli e il loro caricamento sono descritti nella sezione «Regole». I moduli opzionali restano in `.claude/rules-optional/` finché non servono (`docker` solo su richiesta esplicita, `feature-workflow` solo fullstack e su conferma, `backend-email` e `backend-infra` quando servono invio email o messaggistica, cache o eventi).
Il modulo non scelto all'avvio si sposta in `.claude/rules-optional/` (es. `frontend.md` in un progetto solo API), poi si compilano i campi tra [parentesi].
In modalità "solo Git" (progetto esistente) restano solo le sezioni "Regole", "Progetto", "Git" ed "Eccezioni alle regole globali", con i moduli `core` e `git`.
Questo file PREVALE sulle regole globali in caso di conflitto. Tienilo breve: solo ciò che è specifico del progetto.
-->
<!-- /blocco:no-mini -->
<!-- blocco:solo-mini -->
<!--
Compila i campi tra [parentesi]. Questo file PREVALE sulle regole globali in caso di conflitto. Tienilo breve: solo ciò che è specifico del progetto.
-->
<!-- /blocco:solo-mini -->

## Scheda di avvio (compila questi, il resto viene dopo)
Bastano otto campi: Profilo, Scopo, Tipo, Stato, Architettura backend, Database, i comandi di build e di test, Branch principale. Gli altri «chiesto, non presunto» restano a segnaposto (non è un errore) finché non servono: allora Claude li chiede, uno alla volta, e scrive qui la risposta.

## Regola inviolabile (prevale su tutto, sempre attiva)
Nel dubbio Claude **non decide in autonomia**: pone **una sola domanda alla volta** e **attende la risposta**, anche in plan mode e con `AskUserQuestion` (una domanda per chiamata). Il testo completo, con le eccezioni, è in `core.md` (sezione in testa e §6, punto 5), che prevale su questo riepilogo solo per i dettagli.

## Regole
<!-- blocco:no-mini -->
I moduli sono in `.claude/rules/` e Claude Code li carica da solo. Sempre caricati: `core.md` (con le regole minime di Git, §5c), `lavoro.md` e `security.md`; nei profili standard e strutturato anche `workflow.md`, `qualita.md`, `git-flusso.md` e `documentazione.md`; `operativita.md` solo sui file `.github/**` (il profilo `mini` li sposta in `.claude/rules-optional/`; lo `standard` usa per quattro moduli le versioni brevi di `_template/rules-standard/`, con il testo completo in `.claude/rules-optional/dettaglio/`); `security-strutturato.md` solo nel profilo `strutturato`. Caricati solo sui file corrispondenti (`paths:` nell'intestazione): `contratto.md` (backend e frontend), `frontend.md`, `frontend-angular.md` e `frontend-sicurezza-test.md` (`**/*.{ts,html,css,scss}`, `angular.json`, `tsconfig*.json`), `blazor.md` (`**/*.{razor,razor.cs,razor.css}`; solo frontend Blazor), `backend.md`, `backend-regole.md`, `backend-architecture.md` e `backend-app.md` (`**/*.{cs,csproj,props}`), `operativita.md` (`**/.github/**`), `osservabilita.md` (`**/*.{cs,csproj,props}`, Dockerfile, compose, `observability/`), `security-backend.md` (come i moduli backend), `security-avanzata.md` (come i moduli backend, più `package.json`, i lock file, `.github/**`, Dockerfile, compose e `docs/dati-personali.md`) e le regole di sicurezza frontend sono nella §9 di `frontend.md`. I moduli opzionali stanno in `.claude/rules-optional/` (non si caricano) e si attivano spostandoli in `.claude/rules/` e annotandolo qui: `feature-workflow.md`, `backend-email.md`, `backend-infra.md`, `mobile.md` (solo se il progetto ha un client mobile), `docker.md` (solo su richiesta esplicita). Fa eccezione `git-pr-rilascio.md` (pull request, rilascio, skill), che resta sempre in `.claude/rules-optional/` e si legge con `Read` prima di una PR, un tag o un rilascio. Per verificare cosa è caricato: `/context`. Non aggiungere altri `.md` in `.claude/rules/` se non sono regole: vengono caricati tutti.
<!-- /blocco:no-mini -->
<!-- blocco:solo-mini -->
I moduli sono in `.claude/rules/` e Claude Code li carica da solo. Sempre caricati: `core.md` (con le regole minime di Git, §5c), `lavoro.md` e `security.md`. Solo sui file corrispondenti (`paths:`): `contratto.md`, i moduli frontend o `blazor.md`, i moduli `backend*`, `osservabilita.md` e `security-backend.md`. Il profilo `mini` tiene in `.claude/rules-optional/` (non si caricano) `workflow.md`, `qualita.md`, `git-flusso.md`, `documentazione.md`, `operativita.md`, `security-avanzata.md` e `security-strutturato.md`: si leggono con `Read` quando servono, come `git-pr-rilascio.md` prima di una PR, un tag o un rilascio. Gli opzionali (`feature-workflow.md`, `backend-email.md`, `backend-infra.md`, `mobile.md`; `docker.md` solo su richiesta esplicita) si attivano spostandoli in `.claude/rules/` e annotandolo qui. Per verificare cosa è caricato: `/context`. Non aggiungere in `.claude/rules/` altri `.md` che non sono regole.
<!-- /blocco:solo-mini -->

Con la sincronizzazione attiva per il progetto (`"sincronizzazione": true` nella sua voce di `~/.claude/kit-progetti.json`, spenta per default) le regole si allineano da sole all'avvio della sessione; le domande in sospeso si risolvono una alla volta con `/kit:regole` (caso C).

- **Versione delle regole copiate:** `core.md` v[x.y] del [data]
- **Moduli rimossi o non attivati (fuori ambito):** [nessuno | sicurezza estesa | docker | frontend | backend | feature-workflow | backend-email | backend-infra]

## Progetto
- **Profilo:** [standard (consigliato per i progetti nuovi) | strutturato | mini] — `mini` (script, tool interno, prototipo) sposta in `.claude/rules-optional/` `workflow.md`, `qualita.md`, `git-flusso.md`, `documentazione.md`, `operativita.md`, `security-avanzata.md` e `security-strutturato.md`; `standard` sposta `security-strutturato.md`; `strutturato` tiene tutto in `.claude/rules/` (vedi `docs/adr/0001-profili.md`). Chiesto una volta; per un progetto nuovo si consiglia `standard` (ADR 0015); un progetto senza dichiarazione resta `strutturato`.
<!-- blocco:no-mini -->
- **Default del profilo `mini`** (approvati dall'utente, `core.md` §6.5): con `mini` le voci marcate «chiesto, non presunto» prendono il default qui sotto, senza domanda, e il campo nel `CLAUDE.md` riporta il default. Restano da chiedere: Architettura backend, Database, Tecnologia frontend, Sviluppo mobile.
<!-- /blocco:no-mini -->
<!-- blocco:solo-mini -->
- **Default del profilo `mini`** (approvati dall'utente, `core.md` §6.5): con `mini` le voci qui sotto prendono questo valore senza domanda e non hanno un campo a parte; se il progetto si discosta, Claude aggiunge il campo nella sua sezione con il nuovo valore. Restano da chiedere: Architettura backend, Database, Tecnologia frontend, Sviluppo mobile.
<!-- /blocco:solo-mini -->
  - Sicurezza backend: nessuna (endpoint pubblici) · Esposizione OpenAPI: solo Development · ORM: EF Core · Validazione: FluentValidation · Database nei test: nessuno · Mock EF nei test unitari: no · Multi-tenancy: no · Soft delete: no · Cache: nessuna · File storage: non usato · Invio email: non previsto · Messaggistica: non usata · Job in background: non usati · Logging: provider standard .NET · Osservabilità: nessuna · Backup, RPO/RTO, DAST e SLO: nessuno (fuori ambito) · Registro immagini: non applicabile finché non si produce un'immagine · Retention dei log applicativi: rotazione predefinita · Eccezioni, CSP, JWT, sessione SPA, micro frontend, SSR, Tailwind: no/default · Preferenze, lingue, temi, browser: default delle regole.
- **Scopo:** [una frase: cosa fa l'applicazione e per chi]
- **Tipo:** [fullstack | solo API | solo frontend | solo Git (progetto esistente)] — le voci che non riguardano il tipo si compilano con `non applicabile (tipo)` all'avvio, senza domanda (`avvio-progetto.md` §1b)
- **Stato:** [nuovo progetto | esistente] — se esistente, NON migrare a zoneless né ristrutturare senza chiedere.

## Scelte architetturali (decise una volta per progetto)
- **Architettura backend:** [Vertical Slice | Clean Architecture] (chiesta una volta per progetto; in un progetto esistente rilevata dal codice e confermata)
<!-- blocco:no-mini -->
- **Livelli Clean Architecture (se Clean):** [Domain, Application, Infrastructure, Api | nomi diversi come deroga: .. (rinomina pianificata nel piano del progetto, cioè nella issue padre: sì/no)]
- **Entità di riferimento (solo se si usa `feature-workflow.md`):** [nessuna ancora | `NomeEntità`] — spunto di configurazione per le nuove entità, **non un modello da clonare**: se ne riprendono le convenzioni (interfaccia/classe base per l'id, audit, soft delete, tenant, configurazione EF, forma di DTO/endpoint/UI), non campi né regole di business; vedi `feature-workflow.md` §1.
- **Modello del dominio (se Clean):** [anemico per i CRUD (default) | ricco: entità/aggregati: ..] (valutato a ogni progetto, non presunto; vedi `backend-architecture.md` §2b)
- **Repository (Clean e Vertical Slice):** [no (default) | sì: per aggregato o generico `IRepository<T>`, motivo, ambito] (valutato a ogni progetto, non presunto; vedi `backend-architecture.md` §2b e §2c)
- **Forma di handler/servizio:** [handler dedicato alla feature | service con interfaccia registrata nella DI | altra firma: ..] (decisa una volta per progetto; vedi `backend-architecture.md` §2a)
- **Specification pattern:** [no (default: metodi di estensione su `IQueryable<T>`) | sì: motivo, ambito] (valutato a ogni progetto, non presunto; vedi `backend-architecture.md` §2c)
- **Gestione errori/risultati:** tipi di AppEngine (`TinyAppEngine.Results.Abstractions` e `TinyAppEngine.Results`) — non si chiede (vedi `backend.md` §1)
- **Validazione backend:** [FluentValidation (default, preferita alle Data Annotation) | deroga: .. (motivo)]
- **Esposizione del documento OpenAPI:** [solo build (nessun endpoint) | solo Development | anche produzione: protezione ..] (chiesto ogni volta, non presunto; la UI Swagger resta solo in Development)
- **Versioni API:** [una sola (`v1`) | corrente `v..` e precedente `v..`, data di dismissione ..] (la data si concorda quando nasce la seconda versione; vedi `contratto.md` §1)
<!-- /blocco:no-mini -->
- **Tecnologia frontend:** [Angular (regole in `frontend.md`) | Blazor (regole in `blazor.md`)] (chiesto, non presunto)
- **Sviluppo mobile:** [no | PWA | Ionic + Capacitor | .NET MAUI | Flutter | React Native | altro: ..] (chiesto, non presunto)
<!-- blocco:no-mini -->
- **ORM:** [EF Core (default) | Dapper | EF Core + Dapper per: ..] (chiesto, non presunto; Dapper si valuta ogni volta)
<!-- /blocco:no-mini -->
- **Database:** [SQL Server | PostgreSQL] — versione [..] (chiesto, non presunto)
<!-- blocco:no-mini -->
- **Database nei test:** [nessuno | progetto `IntegrationTests` con database reale di prova (stesso motore, istanza: ..., un database per esecuzione) | SQLite] (chiesto, non presunto)
- **Struttura degli unit test:** [Clean: un progetto per livello `[Solution].UnitTests.<Livello>` + `Architecture` (+ `Shared` se serve) | Vertical Slice: unico `[Solution].UnitTests`] (vedi `qualita.md` §4)
- **Mock EF nei test unitari:** [no (default) | sì: mock di `DbContext` e `DbSet` solo per la logica che non tocca il `DbContext`; i servizi che lo usano restano sul database reale] (chiesto, non presunto; vedi `backend-app.md` §4.5)
- **Multi-tenancy:** [no | sì, per colonna `TenantId` con global query filter] — Row-Level Security sul database: [no | sì] (vedi `security-backend.md`)
- **Retention dei dati personali per categoria:** [nessun dato personale | categoria: durata, cancellazione o anonimizzazione (job o procedura)] (vedi `security-avanzata.md`, «GDPR operativo lato server»)
- **Soft delete:** [no | sì]
- **Sicurezza backend:** [da chiedere a Claude | nessuna (endpoint pubblici) | ASP.NET Core Identity | Keycloak o altro IdP self-hosted gratuito]
- **Livello ASVS:** [1 | 2 | 3 | non applicato (profilo `standard` o `mini`)] (chiesto, non presunto, solo nel profilo `strutturato`; vedi `security-strutturato.md`)
- **Indirizzo pubblico e host ammessi:** `App:PublicBaseUrl` [dominio pubblico], `AllowedHosts` [elenco] (chiesto, non presunto; valori reali da variabile d'ambiente; vedi `security-backend.md`, «Host header e URL assoluti»)
- **Utenti del database:** [utenti separati: applicativo (senza DDL) e utente per le migrazioni (`ConnectionStrings:Migrations`) | deroga `sa`/`postgres`: motivo, «da rivalutare prima della produzione»], valori solo da variabili d'ambiente valorizzate da `.env`, elencati in `.env.example`; connessione cifrata [Encrypt=True | SslMode=VerifyFull], CA fidata [..] (chiesto, non presunto; vedi `backend-app.md` §4.4)
- **Upload di file:** [non previsto | previsto: tipi ammessi, limiti, antivirus/disarmo dei contenuti sì/no] (chiesto, non presunto; vedi `security-backend.md`, «Upload e parsing di file»)
- **Eccezioni a `npm ci --ignore-scripts`:** [nessuna | pacchetto: motivo e script lanciato a parte] (vedi `security-avanzata.md`, «Supply chain»)
- **Limiti e rate limiting:** `pageSize` predefinito e massimo [20 / 100 | ..], limiti per IP e per utente [..], timeout database e HTTP [..] (concordati, non presunti; vedi `security-backend.md`, «Abuso di risorse»)
- **Allerta sugli eventi di sicurezza:** [solo log strutturati, controllati da: .. | alert su Grafana/Prometheus, canale: ..]; retention dei log di audit [..] (concordata, non presunta; vedi `security-strutturato.md`, «Log di sicurezza e allerta»)
- **DAST (OWASP ZAP baseline):** [no | sì, in CI su istanza di prova] (opzionale; vedi `security-strutturato.md`, «Scansione dinamica, segnalazioni e risposta agli incidenti»); `SECURITY.md` e `docs/runbook-sicurezza.md` [presenti | da creare]
- **CSP della SPA statica:** [hash alla build con `autoCsp` (default) | nonce inserito dal server | deroga: ..] — `style-src`: [`'unsafe-inline'` solo per gli stili (deroga motivata, con la SPA statica) | nonce per richiesta (con `index.html` dinamico)] (vedi `security-backend.md`, «Protezione dell'API»)
- **Token JWT (se Identity e solo API):** [no | sì — ciclo di vita: solo creazione e verifica | anche rinnovo | anche rinnovo e revoca; algoritmo, durata access token]
- **Granularità (se Identity):** [solo autenticazione | ruoli | policy/claim | permessi granulari] — extra: [registrazione, conferma email, reset password, MFA, login esterni, lockout, multi-tenancy, UI amministrativa]
- **Sessione SPA (se c'è un frontend con autenticazione):** [cookie HttpOnly | BFF]
- **Cache:** [nessuna | FusionCache solo L1 (preferita) | memory cache nativa `IMemoryCache` | con L2 Redis (istanza singola, volume e sola password) o altra configurazione avanzata: ..] (chiesto ogni volta, non presunto; L2 e configurazioni complesse valutati di volta in volta; vedi `backend-infra.md`)
- **File storage:** [non usato | da chiedere a Claude | disco su volume Docker | MinIO | altro self-hosted]
- **Invio email:** [non previsto | MailKit (confermato) | altra libreria: ..] — sezione `Smtp` in appsettings, valori reali solo da variabili d'ambiente valorizzate da `.env`
- **Messaggistica:** [non usata | RabbitMQ]
- **Job in background:** [non usati | BackgroundService | hosted service | Coravel] — tipo di job: [ricorrente | a richiesta | avvio/arresto | ..] (chiesto, non presunto) — retry: [no | sì: tentativi, backoff] (chiesto, non presunto)
- **Disaccoppiamento invio email:** [n/a | RabbitMQ | job in background (vedi sopra)]
- **Outbox/retry email:** [n/a | nessuno | solo retry | outbox + retry: tentativi, backoff] (chiesto, non presunto)
- **Logging:** provider dietro `ILogger` [nessuno | Serilog | provider standard .NET | OpenTelemetry | combinazione: ..] (concordato, non presunto); se Serilog: sink [console | file | database | OTLP | ..], formato [template testuale | JSON | ..], livelli minimi [..], rotazione/retention file [..] (concordati, non presunti)
- **SMTP di prova (test/sviluppo):** [nessuno | Mailpit (default per i test che richiedono un mail server; istanza già presente nell'infrastruttura, host/porta forniti dall'utente) | altro: ..]
- **Preferenze utente (tema, fuso orario, consenso cookie):** [profilo a database | altra sede: .. (chiesta, non presunta)]
- **Lingue supportate:** [it, en] — lingua di default: [it]
- **Temi disponibili:** [light, dark, ...]
- **Tailwind:** [non usato | usato]
- **SSR / PWA:** [no | sì: motivo]
- **Browser supportati:** [default delle regole globali | diverso: ...]
<!-- /blocco:no-mini -->
<!-- blocco:solo-mini -->
- **Da chiedere quando diventano rilevanti, poi da aggiungere qui:** Livelli Clean Architecture, Entità di riferimento, Modello del dominio, Repository, Forma di handler/servizio, Specification pattern, Struttura degli unit test, Versioni API, Retention dei dati personali, Indirizzo pubblico e host ammessi, Utenti del database, Upload di file, Limiti e rate limiting, Granularità (se Identity), Allerta sugli eventi di sicurezza, SMTP di prova, Disaccoppiamento e outbox/retry dell'invio email.
<!-- /blocco:solo-mini -->

## Nomi e struttura
- **Solution:** `[Azienda.Progetto].sln`
- **Namespace radice:** `[Azienda.Progetto]`
- **Cartelle:** backend in `[src/Api]`, frontend in `[src/web]`
- **File di configurazione .NET:** `.editorconfig` e `NuGet.config` valgono solo per il backend .NET e sono nella root del template; se il progetto non ha backend .NET (solo frontend) vanno rimossi. `NuGet.config` [tenuto | rimosso | deroga: ..], `.editorconfig` [tenuto | rimosso | deroga: ..] (chiesto, non presunto). Per il frontend non c'è un file nel template: lint e formattazione si decidono nel progetto Angular.
- **Prefisso selettori Angular:** `[app]`
- **Naming file Angular:** componenti con suffisso `.component` e file separati `.ts`/`.html`/`.css`/`.spec.ts`, senza template o stili inline (regola fissa di `frontend-angular.md` §2; qui solo un'eventuale deroga motivata: ..)
<!-- blocco:no-mini -->
- **Micro frontend:** [no (default) | sì: motivo (team/rilasci indipendenti), Native Federation, ADR: ..] (chiesto, non presunto; vedi `frontend.md` §12)
<!-- /blocco:no-mini -->

## Comandi
| Azione | Comando |
|---|---|
| Avvio ambiente locale (Redis, RabbitMQ; il DB è preesistente) | [`docker compose up -d` (solo con Docker, `docker.md` attivo) | nessuno: servizi già disponibili | altro: ..] |
| Build backend | `dotnet build` |
| Test backend | `dotnet test` |
| Formattazione backend | `dotnet format --verify-no-changes --no-restore` |
| Audit pacchetti NuGet | `dotnet list package --vulnerable --include-transitive` |
| Avvio backend | `dotnet run --project [src/Api]` |
| Installazione frontend | `npm ci --ignore-scripts` |
| Avvio frontend | `npm start` |
| Lint frontend | `npm run lint` |
| Test unitari frontend | `npm test` |
| Test frontend con copertura | `npm run test:coverage` |
| Build di produzione frontend | `npm run build` |
| Formattazione frontend | `npx prettier --check .` |
| Audit pacchetti npm | `npm audit --audit-level=high` |
| Controllo licenze | `[npx license-checker-rseidelsohn ... | dotnet nuget-license ...]` (licenze ammesse: ..; vedi `security-avanzata.md`, «Supply chain») |
| Test E2E | `npx playwright test` |
| Generazione client API | `[comando NSwag / OpenAPI Generator]` |
| Nuova migrazione EF | `dotnet ef migrations add [Nome] --project [..] --startup-project [..]` |

## Operatività
<!-- Le voci su Docker, compose, reverse proxy, backup e osservabilità valgono solo se `docker.md` è stato attivato su richiesta esplicita dell'utente; altrimenti si omettono. -->
- **Deploy:** [non Docker | Dockerfile + docker-compose, solo se l'utente lo ha chiesto esplicitamente: regole in `docker.md`, attivato]. Server gestiti dall'utente.
- **Ambienti:** [dev + prod | dev + staging + prod] — file compose: base, `override` (dev), `prod`
- **Reverse proxy / TLS:** nginx preconfigurato sul server, gestito dall'utente (nessuna configurazione nginx generata da Claude) [note]
- **Porta applicazione nel container:** [8080]
- **Database:** preesistente sul server (SQL Server o PostgreSQL), mai nel compose; host/porta/rete forniti dall'utente
- **Servizi nel compose:** [Redis, RabbitMQ, ...] (mai database né reverse proxy)
<!-- blocco:no-mini -->
- **Osservabilità:** [nessuna | stack OpenTelemetry + Prometheus/Jaeger/Grafana (`docker-compose.observability.yml`) | altro: ..] (concordata, non presunta; i log seguono la voce "Logging")
- **Backup:** [da valutare in ogni progetto: servizio `db-backup` generato (dump pianificato (default) | PITR con pgBackRest) | già coperto sul server, nessun servizio generato] — frequenza [..], pianificazione e copia fuori host a cura dell'utente
- **RPO / RTO e retention backup:** [..]
- **Registro immagini:** [non applicabile (nessuna immagine) | registro: .., costo e limiti verificati il ..] (chiesto, non presunto; vedi `operativita.md`, «Rilascio e continuous delivery»)
- **SLO:** [nessuno | indicatore, soglia, finestra: ..] (chiesto, non presunto; vedi `osservabilita.md`)
- **Retention dei log applicativi:** [durata: ..] (chiesta, non presunta; vedi `osservabilita.md`)
<!-- /blocco:no-mini -->
- **Scadenza/rotazione segreti:** [..]
- **Monitor esterno e health check:** [no | sì: `/health/live` e `/health/ready`, monitor: ..] (concordato, non presunto; vedi `backend-regole.md` §2 e, con Docker, `docker.md`)
- **Soglie di performance diverse dal default:** [nessuna | ...]
- **Prestazioni critiche:** [no (default) | sì: test di carico prima del rilascio, scenari e strumento ..] (lo decide l'utente; vedi `backend.md` §8)

## Git
- **Modello branch (git flow):** git flow completo con `develop`, obbligatorio in ogni progetto (`feature`/`bugfix`/`release` da `develop`, `hotfix` da `main`; vedi `git-flusso.md`) — Claude crea da solo il branch di lavoro quando serve, senza chiederti conferma; se `develop` manca, chiede se crearlo
- **Branch principale:** [main]
- **Strategia di merge:** come da `git-flusso.md` (squash verso `develop`, merge commit per ogni PR che coinvolge `main`)
- **Ticket nei branch/commit:** [no | sì, formato `ABC-123`]
- **Scope Conventional Commits ammessi:** [liberi | elenco: ..]
- **File della versione e changelog:** [`Directory.Build.props` + `CHANGELOG.md` | ...] — `CHANGELOG.md` e `README.md` si aggiornano a ogni step del piano (`core.md` §5b)
- **Lingua della documentazione (README.md, CHANGELOG.md):** [italiano | inglese | altro: ..] (chiesta, non presunta)
- **Fine riga:** [`.gitattributes` con `* text=auto` | altro: .. | nessuno: motivo] (valutato caso per caso, non presunto)
- **Hook pre-commit:** [nessuno | husky + lint-staged | `.githooks/`] — attivazione a cura dell'utente
- **Push, PR, tag, release ed esecuzione delle pipeline:** come da `git-flusso.md` («Integrazione GitHub»); issue, sub-issue, PR e rilasci con `gh` solo se installata (riga in «Eccezioni alle regole globali»).
- **Review prima della PR:** [obbligatoria per il lavoro non piccolo (default; nel profilo `mini` consigliata) | facoltativa: motivo] (`lavoro.md`)
- **Attribuzione Claude nei commit:** [no | trailer Co-Authored-By]

## Eccezioni alle regole globali
<!-- Ogni deroga va motivata. Se vuota, vale tutto il resto. -->
- [nessuna]
<!-- GitHub CLI: riga fissa letta dal hook guard-commands (git-flusso.md, «Integrazione GitHub»). Si scrive con la risposta dell'utente alla domanda unica per progetto, aggiungendo la data tra parentesi. Push e tag non la richiedono. -->
- **GitHub CLI (gh) installata:** sì (2026-11-08)
- **GitHub Project del repository:** sì (2026-12-03)

## Note per Claude
- [Particolarità del dominio, termini di business, vincoli del cliente, aree del codice delicate]
