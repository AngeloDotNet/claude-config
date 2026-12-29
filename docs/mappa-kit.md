# Mappa del kit: skill, hook e regole

Una pagina sola per vedere cosa fa il plugin `kit`, quando scatta ogni controllo e quali regole si caricano. È una mappa: i dettagli stanno nei file indicati (`docs/skill.md` per le skill, i commenti in testa agli script per gli hook, i moduli in `.claude/rules/` per le regole). Se un dato qui non coincide con il codice, vale il codice.

## 1. Skill (comandi `/kit:...`)

Sempre su richiesta dell'utente; l'unica che Claude può lanciare da sé, dopo il sì dell'utente, è `pull-request` con l'argomento `develop`. Dettagli, argomenti e modelli: [docs/skill.md](skill.md).

| Skill | Cosa fa | Modifica file o repository |
|---|---|---|
| `buongiorno` | Riprende dalle issue aperte (padre e sub-issue) e propone il primo passo | No (sola lettura) |
| `buonasera` | Salva lo stato nelle issue, aggiorna `README.md`, `CHANGELOG.md` e la wiki | Sì |
| `avvia-progetto` | Avvia un progetto nuovo: domande, copia delle regole, `CLAUDE.md` | Sì |
| `regole` | Copia o aggiorna le regole di un progetto dal template | Sì |
| `commit-passo` | Crea i commit locali in sequenza | Sì (commit locali) |
| `pull-request` | Con `develop` apre la PR dal branch di lavoro verso `develop`; con `main` la PR verso il branch principale; con `pulizia`, dopo il merge, cancella i branch mergiati e allinea `main` e `develop` | Sì (push, PR, branch) |
| `consegna` | Dal lavoro finito al rilascio in un solo percorso: build, commit, PR verso `develop`, sincronizzazione, PR verso `main`, tag e release, pulizia, issue chiuse; si ferma solo per i merge dell'utente e per una conferma unica del rilascio; il merge di sincronizzazione lo fa Claude | Sì (commit, push, PR, tag, release, branch, issue) |
| `rilascio` | Bump di versione, tag e GitHub release, un passo alla volta | Sì (commit, tag, release) |
| `verifica` | Checklist di consegna e controlli di build, test, lint e audit | No (sola lettura) |
| `revisione` | Revisione per tema | No (sola lettura) |
| `modelli` | Modelli usati nella sessione | No (sola lettura) |
| `sessione` | Rapporto su una sessione dal registro su disco (durata, token, ripetizioni, errori, pause), con la riga di ogni rilievo | No (sola lettura) |
| `diagnosi` | Diagnostica l'ambiente del kit (Node, template, versione del plugin, profilo, `gh`, configurazione) | No (sola lettura) |

## 2. Hook

Gli script sono in `plugins/kit/scripts/` e sono registrati in `plugins/kit/hooks/hooks.json`. **Blocca** = il comando o la scrittura non avviene e Claude riceve il motivo (exit 2). **Avvisa** = un messaggio o un promemoria, senza fermare nulla. **Approva o chiede** = risponde al prompt dei permessi con `allow` o `ask`, senza mai bloccare (solo `approve-cleanup`). Tutti i controlli sono *fail-open* (un input illeggibile non blocca), tranne dove indicato.

| Evento | Si applica a | Script | Esito | Cosa controlla |
|---|---|---|---|---|
| `SessionStart` | Avvio e ripresa | `session-start.mjs` | Avvisa | Sincronizza le regole del progetto con l'ultimo tag del template. Spento per default: si attiva con `"sincronizzazione": true` nella voce del progetto di `~/.claude/kit-progetti.json` |
| `UserPromptSubmit` | Ogni messaggio dell'utente | `prompt-start.mjs` | Avvisa | Richiama la regola della domanda unica (e, nei progetti con il kit, il piano in ogni profilo e le issue da `standard`); segnala regole cambiate durante la sessione, plugin più vecchio del template e la domanda sulla wiki |
| `PreToolUse` | `AskUserQuestion` | `limit-one-question.mjs` | Blocca | Più di una domanda in una sola chiamata |
| `PreToolUse` | `Bash`, `PowerShell` | `guard-commands.mjs` | Blocca | Comandi vietati dalle regole (vedi sotto) |
| `PreToolUse` | `Bash`, `PowerShell` | `approve-cleanup.mjs` | Approva o chiede | Cancellazione di un branch di lavoro: approva solo se la PR è mergiata (vedi sotto) |
| `PreToolUse` | `Write`, `Edit`, `MultiEdit`, `NotebookEdit` | `guard-write.mjs` | Blocca | Segreti reali e pattern vietati (vedi sotto) |
| `PostToolUse` | `Write`, `Edit`, `MultiEdit` | `check-write.mjs` | Avvisa | Qualità e pratica sul testo appena scritto (vedi sotto) |
| `Stop` | Ogni risposta di Claude | `session-close.mjs` | Avvisa | Promemoria su CHANGELOG, migrazione EF, traduzioni, sito di documentazione, cambio di modello |

**Interruttore:** con `KIT_HOOKS=off` (variabile d'ambiente) o `"hooks": "off"` nella voce del progetto di `~/.claude/kit-progetti.json`, tutti gli otto hook escono subito senza fare nulla, blocchi compresi. Lo imposta solo l'utente; `/kit:diagnosi` lo segnala. Con `KIT_HOOKS=avvisi` (o `"hooks": "avvisi"`) i blocchi diventano avvisi: l'operazione passa e Claude riceve il messaggio come contesto. Dettagli in [plugin.md](plugin.md#sospendere-gli-hook), codice in `scripts/lib/interruttore.mjs`. `node plugins/kit/scripts/tempi.mjs` misura i tempi degli hook.

**Registro dei blocchi:** `guard-commands`, `guard-write` e `limit-one-question` scrivono una riga in `~/.claude/kit-log.jsonl` a ogni blocco (data, hook, regola, esito, cartella del progetto; mai il contenuto). Lo riassume `/kit:diagnosi`; `KIT_LOG=off` lo spegne. Codice in `scripts/lib/blocchi.mjs`; gli id delle regole di `guard-commands` (`push-force`, `git-add-ampio`, `reset-hard`, `rm-ricorsivo`, `gh-vietato`, …) sono ricavati dal motivo del blocco.

### `guard-commands` (blocca)
- **Git che riscrive o salta controlli:** `push --force` e varianti, `reset --hard`, `clean -f`, `checkout -f`, scarto delle modifiche sull'intero albero, `stash drop` e `clear`, `--no-verify`, salto di firma e hook, `rm -rf` e gli equivalenti PowerShell e cmd.
- **Branch e integrazione:** `merge` su `main` o `develop` (salvo `--ff-only`), `commit` mentre si è su `main` o `develop`, `push` verso `main` o `develop`, cancellazione di branch remoti che non siano di lavoro, `tag` che non siano `X.Y.Z` creati da `main`.
- **Contenuto dei commit:** `git add -A`, `.`, `-u` e `commit -a`; file sensibili; messaggio che non rispetta `tipo(scope): descrizione`.
- **Segreti scritti da comando:** segreti riconoscibili scritti su file con `>`, `tee`, `sed -i`, `Set-Content`, `Out-File`.
- **GitHub CLI:** le operazioni che scrivono (issue, PR, release, Project) passano solo se il `CLAUDE.md` ha la riga «GitHub CLI (gh) installata» a `sì`; senza riga sono bloccate. Sempre bloccati: gestione del repository, `gh pr merge` (salvo il merge di sincronizzazione `main` → `develop`, ADR 0018), `review` e `close`, `gh issue delete`, `gh project delete`.
- Non controllati dall'hook (regole scritte): maiuscola e punto finale dell'oggetto, lunghezza, `git init`, il via dell'utente per tag e push.

### `approve-cleanup` (approva o chiede)
- **Cosa riconosce:** solo un comando semplice `git branch -d/-D` o `git push origin --delete` (anche `:branch`) su branch di lavoro (`feature/`, `bugfix/`, `release/`, `hotfix/`, al più cinque), senza concatenazioni, virgolette, sostituzioni o opzioni globali. Tutto il resto non riceve nessuna decisione e valgono i permessi normali.
- **Quando approva (`allow`):** `gh` mostra una PR `MERGED` verso `develop` o `main`, nessuna PR aperta, e il branch punta al commit della PR o a un suo antenato.
- **Quando chiede (`ask`):** PR aperta o assente, `gh` non raggiungibile, branch non trovato, commit successivi a quelli della PR (per esempio un nome riusato dopo il merge).
- **Non blocca mai:** il divieto di cancellare `main`, `develop` o branch non di lavoro resta di `guard-commands`, e un blocco vale più di un `allow`. Come toglierne le conferme senza passare da qui: [permessi.md](permessi.md).

### `guard-write` (blocca)
**Limite:** agisce solo sugli strumenti di scrittura (`Write`, `Edit`, `MultiEdit`, `NotebookEdit`), e `check-write` solo sui primi tre. Un file creato o modificato da un comando (`Bash`, `PowerShell`: redirezioni, `sed -i`, script, generatori) non passa da `guard-patterns`, `check-quality` né `check-practice`; dai comandi restano controllati solo i segreti, nei casi elencati sopra per `guard-commands`.

- **`guard-secrets`:** valori reali in `appsettings*.json`, password in chiaro in compose e Dockerfile, chiavi PEM, chiavi AWS, token GitHub, Slack, Stripe e npm, token JWT completi.
- **`guard-patterns`:** test saltati (`skip`), Angular legacy (`angular-legacy`), librerie vietate (`libreria-vietata`), EF InMemory (`inmemory`), API insicure (`api-vietata`), SQL interpolato (`sql-interpolato`), `npm install` nel Dockerfile (`npm-install`), TLS disattivato (`tls-disattivato`), `catch` vuoto (`catch-vuoto`), `async void` nei `.razor` e `.razor.cs` (`async-void`). Nei `.razor` valgono anche `inmemory`, `api-vietata`, `sql-interpolato` e `catch-vuoto`; commenti e testo tra due tag non contano, ma il testo si riconosce solo sulle righe che iniziano con `<`: la continuazione di un paragrafo su un'altra riga è letta come codice (si va a capo nel tag o si usa la deroga). Non si vedono le lambda asincrone assegnate a un `Action`. Si deroga con `kit-allow: <id> — <motivo>` sulla stessa riga o su quella sopra (`workflow.md`, punto 23). Attivo solo nei progetti con `.claude/rules/core.md`.

### `check-write` (avvisa)
- **`check-quality`:** Docker (tag `latest` o assente, porte host di database e broker), dipendenze (range `*`, `latest`), frontend (`any`, `innerHTML`, `bypassSecurityTrust*`, colori esadecimali).
- **`check-practice`:** scrittura in blocco, soppressioni, attese arbitrarie nei test, `NoWarn` di progetto, `AllowAnonymous`, `Regex` senza timeout, `MarkupString` e `AddMarkupContent`, log diretti, membri pubblici senza `///`, servizi nuovi senza test. Attivo solo nei progetti con il kit.

### `session-close` (avvisa)
Sito di documentazione da aggiornare, codice modificato senza `CHANGELOG.md`, modello EF cambiato senza migrazione, chiavi `it.json` e `en.json` diverse, chiavi diverse tra i `.resx` delle lingue, sequenza dei modelli al primo cambio.

## 3. Regole: dove stanno e quando si caricano

Claude Code carica da solo tutto ciò che sta in `.claude/rules/`: senza `paths:` nell'intestazione il modulo è sempre in contesto, con `paths:` si carica quando Claude tocca un file corrispondente. I moduli in `.claude/rules-optional/` non si caricano. L'elenco, i profili minimi e le descrizioni sono nel manifest `_template/moduli.json`; per verificare cosa è caricato: `/context`.

### Moduli sempre in contesto
`core`, `lavoro`, `security` (in ogni profilo), e nei profili `standard` e `strutturato` anche `workflow`, `qualita`, `git-flusso` e `documentazione`. Con la «sicurezza estesa», scelta all'avvio del progetto, si aggiungono `security-avanzata` (da `standard`, ma con `paths:`: vedi sotto) e `security-strutturato` (solo `strutturato`). Nel profilo `standard`, `workflow`, `qualita`, `git-flusso` e `documentazione` sono le versioni brevi di `_template/rules-standard/` (il testo completo sta in `.claude/rules-optional/dettaglio/`).

### Moduli con `paths:` (caricati sui file corrispondenti)
| Moduli | Si caricano su |
|---|---|
| `contratto` | `**/*.{cs,razor,csproj,props,ts,html,css,scss}`, `appsettings*.json`, `NuGet.config`, `.editorconfig`, `global.json`, `*.sln`, `*.slnx`, `package.json`, `.npmrc`, `.nvmrc`, `eslint.config.*` |
| `backend`, `backend-regole`, `backend-architecture`, `backend-app`, `security-backend` | `**/*.{cs,csproj,props}`, `appsettings*.json`, `NuGet.config`, `global.json`, `*.sln`, `*.slnx` |
| `security-avanzata` | come i moduli backend, più `package.json`, i lock file, `.github/**`, Dockerfile, file compose e `docs/dati-personali.md` |
| `osservabilita` | come i moduli backend, più `Dockerfile`, file compose e `observability/**` |
| `frontend`, `frontend-angular`, `frontend-sicurezza-test` | `**/*.{ts,html,css,scss}`, `angular.json`, `tsconfig*.json`, `.npmrc`, `.nvmrc`, `eslint.config.*` |
| `blazor` | `**/*.{razor,razor.cs,razor.css}` |
| `operativita` | `**/.github/**` |
| `manutenzione-kit` (solo nel repository del template, mai copiato) | `.claude/rules/**`, `.claude/rules-optional/**`, `_template/**`, `docs/fonti.md` |

### Quali moduli ha un progetto
| Modulo | Profilo `mini` | Profilo `standard` | Profilo `strutturato` |
|---|---|---|---|
| `core`, `lavoro`, `security`, `contratto` | `rules` | `rules` | `rules` |
| `workflow`, `qualita`, `git-flusso`, `documentazione`, `operativita` | `rules-optional` | `rules` (i primi quattro in versione breve) | `rules` |
| `security-avanzata` (solo con sicurezza estesa) | `rules-optional` | `rules` | `rules` |
| `security-strutturato` (solo con sicurezza estesa) | `rules-optional` | `rules-optional` | `rules` |
| `security-backend` (solo con sicurezza estesa e backend) | `rules` | `rules` | `rules` |
| `backend`, `backend-regole`, `backend-architecture`, `backend-app`, `osservabilita` (solo con un backend .NET) | `rules` | `rules` | `rules` |
| `frontend`, `frontend-angular`, `frontend-sicurezza-test` (solo con un frontend) | `rules` | `rules` | `rules` |
| `blazor` (solo con un frontend Blazor) | `rules` | `rules` | `rules` |

Moduli opzionali, sempre in `.claude/rules-optional/` finché non si attivano a mano spostandoli in `.claude/rules/` e annotandolo nel `CLAUDE.md`: `feature-workflow`, `backend-email`, `backend-infra`, `mobile`, `docker` (solo su richiesta esplicita). `git-pr-rilascio` resta sempre in `rules-optional` e si legge con `Read` prima di una PR, un tag o un rilascio.

I progetti solo Git ricevono soltanto i moduli con `soloGit` nel manifest (`core`, `lavoro`, `git-flusso`, `workflow`, tutti in `rules`, e `git-pr-rilascio` in `rules-optional`), senza distinzione di profilo.
