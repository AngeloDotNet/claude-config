# Note di verifica delle fonti

Questo file non è caricato da Claude: raccoglie le date di lettura e di verifica delle fonti citate nelle regole, così che i moduli restino più corti. Le regole stanno nei moduli di `.claude/rules/`; qui c'è solo la storia della verifica. Quando una fonte cambia, si aggiorna la nota e si verifica di nuovo la regola. Chi mantiene il file e ogni quanto: `.claude/rules/manutenzione-kit.md` (scadenza 6 mesi).

## Versione e licenza di pacchetti e strumenti
La regola è in `core.md` §3: si verificano versione e licenza sulla fonte ufficiale prima dell'uso.

- **Strumenti di osservabilità** (`osservabilita.md`): licenze verificate il 2026-10-25 sui repository ufficiali. Prometheus, OpenTelemetry Collector e Jaeger sono Apache-2.0; Grafana è AGPL-3.0-only.
- **Strumenti di sicurezza e licenze** (`security-avanzata.md`, «Supply chain»): licenze verificate il 2026-10-25 per `license-checker-rseidelsohn` e `nuget-license`.
- **OWASP ZAP** (`security-strutturato.md`, «Scansione dinamica»): Apache-2.0, verificato il 2026-11-04.
- **Skill di `superpowers`** (clone locale `E:\Disco_E\Progetti\superpowers`, versione 7.0.2, commit `22f0b46` del 2026-11-03): licenza MIT, copyright Jesse Vincent, dal file `LICENSE`, letta il 2026-12-11. Il testo non è copiato: è riadattato in italiano e abbreviato in `lavoro.md` (indagine, review), `core.md` §6.7 e `qualita.md` (prove fresche, test visto fallire), `workflow.md` §6.15 e §6.18, `git-flusso.md` (worktree), `manutenzione-kit.md` (prova delle skill) e nella skill `sessione` (da `diagnosing-superpowers`). I `SKILL.md` delle 15 skill sono stati letti il 2026-12-11 e il 2026-12-12 solo in parte (di norma le prime 30-120 righe; per `systematic-debugging` fino alla riga 209, per `writing-skills` anche le righe 93-104 e 163-312).

## Fonti di sicurezza
- **OWASP ASVS 5.0.0** (`security-strutturato.md`, «Mappa ASVS»): elenco dei titoli letto il 2026-11-04 su `github.com/OWASP/ASVS/tree/v5.0.0/5.0/en`. Il livello di ogni requisito (L1, L2, L3) non è stato letto requisito per requisito: il testo dell'ASVS va consultato per il livello scelto.

## Fonti tecniche
- **Strategia di identificatori** (`backend-regole.md`, «Identificatori»): `CreateVersion7()` su SQL Server, dopo benchmark sullo schema reale. Le fonti web non ufficiali sono discordi; verificato il 2026-11-13.
- **Gli ID e le impostazioni del Roslyn e dei SDK** (`security-avanzata.md`, «Crittografia»): si verificano al primo uso sulla versione del SDK installata. Non sono stati riletti dalla documentazione nella sessione che ha scritto la regola.

- **Versioni supportate di Angular** (`frontend-angular.md`, «Versione supportata»): sorgente di `angular.dev/reference/releases` (`adev/src/content/reference/releases.md` in `angular/angular`), letta il 2026-12-14: 22 attiva, 21 LTS fino a giugno 2027, versioni fino alla 20 non più supportate.
- **Licenza di PrimeNG** (`core.md` §3, `frontend.md` §1): il 2026-12-14 registro npm (`primeng@22.1.6` e la serie 21 dichiarano `SEE LICENSE IN LICENSE.md`), `primeui.dev/nextchapter` (dalla 22 licenza PrimeUI), repository `primefaces/primeng` (solo correzioni di sicurezza) e `LICENSE.md` dentro il pacchetto `primeng@21.1.10`: versioni *community* MIT, versioni `-lts` con licenza commerciale; richiede `@angular/core` ^21.0.7. Stesso giorno, file di licenza dentro i pacchetti: `primeicons` 8.0.0 e `@primeuix/themes` 3.0.0 hanno la licenza PrimeUI, `@primeuix/themes` 2.0.3 è MIT; `primeicons` 7.0.0 è dichiarato MIT dal registro npm.
- **Angular Material e CDK** (`frontend.md`, `frontend-angular.md`, `security-backend.md`, `frontend-sicurezza-test.md`, `docs/migrazione-primeng-material.md`): licenza MIT e peer dependency dal registro npm (22.3.3, Angular ^22 o ^23); guide `theming.md`, `getting-started.md`, `icon.md`, `table.md`, `datepicker.md`, `select.md`, `snack-bar.md`, `form-field.md`, `input.md` e `paginator-intl.ts` di `angular/components` (ramo `main`); dai pacchetti: componenti presenti (21.2.14 e 22.3.3), `CSP_NONCE` nel CDK 22.3.3, collegamenti a Google Fonts aggiunti dallo schematic `ng add` 22.3.3, classe predefinita delle icone (21: `material-icons`; 22: in base ai font caricati). Lette il 2026-12-14; nessuna prova su un'applicazione.
- **Material Symbols** (`frontend.md` §3): licenza Apache-2.0 nel file `LICENSE` di `google/material-design-icons` e nel pacchetto npm `material-symbols` (0.51.0), lette il 2026-12-14.
- **CSP nella guida Angular alla sicurezza** (`security-backend.md`, «Protezione dell'API»): `adev/src/content/guide/security.md` in `angular/angular`, letta il 2026-12-14: nonce con `ngCspNonce` o `CSP_NONCE`, limiti di `autoCsp`, `style-src 'unsafe-inline'` senza nonce.
- **Nomi generati dalla CLI Angular** (`frontend-angular.md`, «Cartella per elemento»): `schema.json` e `index.ts` di `schematics/angular/service` nel ramo `main` di `angular/angular-cli`, letti il 2026-12-12: senza `--type` non si aggiunge il suffisso `.service`.
- **Lighthouse, INP e TBT** (`frontend-angular.md`, «Misura dei Core Web Vitals»): `web.dev/articles/vitals` e `web.dev/articles/tbt`, letti il 2026-12-12.

- **GDPR, Regolamento (UE) 2016/679** (`security-avanzata.md`, «GDPR operativo lato server»): artt. 7, 28, 30, 35 e 44 letti il 2026-12-12 su `eur-lex.europa.eu/eli/reg/2016/679/oj` (testo della Gazzetta ufficiale, in inglese; la versione consolidata non è stata letta).
- **Politica di supporto di .NET** (`backend.md`, «Fine supporto»): `dotnet.microsoft.com/en-us/platform/support/policy/dotnet-core`, letta il 2026-12-14: LTS tre anni, STS due; supportati .NET 10 (LTS) e .NET 11 (STS), entrambi fino al 2028-11-14; .NET 8 e 9 fuori supporto dal 2026-11-10.
- **Attestazione di provenienza** (`operativita.md`, «Rilascio e continuous delivery»): README di `github.com/actions/attest-build-provenance` e `github.com/actions/attest`, letti il 2026-12-14: con i piani Free, Pro e Team solo nei repository pubblici, nei privati serve Enterprise Cloud; per i progetti nuovi si usa `actions/attest`.
- **GitHub Actions di `_template/ci/release.yml`**: il 2026-12-14 verificati SHA (`git ls-remote`) e nomi degli input (`action.yml` al tag) di checkout, setup-dotnet, attest, upload-artifact, build-push-action, login-action, setup-buildx-action e sbom-action. Licenze lette sui repository: Apache-2.0 per le tre action `docker/*` e `anchore/sbom-action`, MIT per `upload-artifact`; le altre non sono state controllate. Il workflow non è stato eseguito.

## Date riprese da CHANGELOG, ADR e CI
Riportate il 2026-12-11 (issue #223) dalle registrazioni indicate, senza ricontrollare le fonti. La scadenza dei 6 mesi si conta dalla data della lettura.

| Fonte | Regola che la usa | Letta il | Da dove viene la data |
|---|---|---|---|
| OWASP CSP e HTML5 Security Cheat Sheet; guida Angular alla sicurezza (nonce, Trusted Types) | `frontend-sicurezza-test.md` §9 | 2026-11-04 | `changelog/2026-11.md` |
| OWASP Top 10 2025 (A03, A06, A10) | `security-avanzata.md` | 2026-11-04 | `changelog/2026-11.md` |
| Dependabot (`cooldown`), package source mapping di NuGet (Microsoft Learn), hardening delle GitHub Actions | `security-avanzata.md`, «Supply chain» | 2026-11-04 | `changelog/2026-11.md` |
| OWASP File Upload, Forgot Password e Password Storage Cheat Sheet; `PasswordHasherOptions` (.NET 10) | `security-backend.md` | 2026-11-04 | `changelog/2026-11.md` |
| Licenze commerciali di MediatR (dalla 13) e AutoMapper (dalla 15): post di Jimmy Bogard, raggiunto con una ricerca web | `backend.md` §1 | 2026-11-13 | `changelog/2026-11.md` |
| GitHub Actions di `_template/ci/ci.yml` (versioni e SHA) | `operativita.md` §5 | 2026-11-10 | intestazione di `ci.yml` |
| Migrazioni di EF Core («Applying Migrations», Microsoft Learn) | `backend-app.md` §4.4 | 2026-11-27 | ADR 0003 |
| CSP e nonce di PrimeNG (primeng.dev) | `security-backend.md` | 2026-12-02 | `CHANGELOG.md` |
| Documentazione di Claude Code (comandi di disinstallazione, sistemi supportati, `claude --debug`) | `README.md`, `installazione.md` | 2026-12-09 | `CHANGELOG.md` |
| `amannn/action-semantic-pull-request` (licenza, versione, SHA) | `_template/ci/pr-title.yml` | 2026-12-09 | `CHANGELOG.md` |
| Documentazione di Claude Code, manifest di plugin e marketplace (letta in parte) | `plugin.json`, `marketplace.json` | 2026-12-11 | lettura per la #219 |

## Non verificate
Citate nelle regole, senza una lettura registrata. Da controllare prima di un rilascio (`manutenzione-kit.md`).

| Fonte da leggere | Regola che la usa | Stato |
|---|---|---|
| Guida angular.dev su zoneless | `frontend.md`, `frontend-angular.md` | non verificato |
| Nome dell'opzione CSP per il nonce in PrimeNG 21 | `security-backend.md` | non verificato |
| CodeQL e gitleaks (licenza e uso) | `operativita.md`, `git-flusso.md` | non verificato |
| OpenTelemetry (comportamento delle API .NET) | `osservabilita.md` | non verificato |
| File di approfondimento delle skill di `superpowers` (`root-cause-tracing.md`, `defense-in-depth.md`, `references/*` di `writing-skills`, `code-reviewer.md`, `session-discovery.md`) e la parte non letta dei `SKILL.md` | `lavoro.md`, `workflow.md`, `manutenzione-kit.md`, skill `sessione` | non letto |
| Playwright (`toHaveScreenshot`, differenze tra sistemi), requisiti di accessibilità di PDF ed Excel, obbligo di dichiarazione di accessibilità, pseudolocalizzazione e RTL in Angular | `frontend.md` (§1, §3, §4.2), `frontend-sicurezza-test.md` §10 | non verificato |
| Condizioni e costi degli store (Apple, Google), servizi di notifiche push dei sistemi operativi, limiti delle PWA su iOS, firma e aggiornamenti over-the-air | `mobile.md` (store e firma, aggiornamenti, notifiche push, scelta della tecnologia) | non verificato |
