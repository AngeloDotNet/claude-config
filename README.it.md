<p align="center">
  <img src="docs/assets/banner.svg" alt="Template di progetto per Claude Code: regole di sviluppo per .NET e Angular, flusso git e sicurezza" width="100%">
</p>

# Template di progetto per Claude Code

🇮🇹 Italiano · [🇬🇧 English](README.md)

Repository di partenza per i nuovi progetti sviluppati con [Claude Code](https://claude.com/claude-code).

Contiene le regole di sviluppo (stack .NET + Angular, oppure Blazor per il frontend, git flow, sicurezza, Docker come modulo opzionale) già organizzate nel formato che Claude Code carica da solo, più un `CLAUDE.md` da compilare per il progetto.

Le regole sono in italiano; i commenti di codice sono in italiano per default, mentre identificatori e messaggi di commit sono in inglese.

> [!WARNING]
> Questo `README.md` descrive il template. In un progetto nuovo va **sostituito** con il README del progetto.

## Cosa ottieni in 5 minuti

Installa il plugin (due comandi, vedi [Come si usa, in breve](#come-si-usa-in-breve)) e apri Claude Code in una cartella di progetto. Tre cose che vedi subito:

1. **I comandi git pericolosi sono bloccati, non solo sconsigliati.** Se Claude prova `git push --force`, l'hook `guard-commands` lo ferma prima che parta e gli dice perché:

   ```
   Bloccato dall'hook guard-commands: git push forzato (riscrive la storia remota). Le regole (core.md §6.11, git-flusso.md) vietano a Claude questa operazione: la esegue l'utente.
   ```

   Lo stesso vale per `reset --hard`, `--no-verify`, `git add -A` e pochi altri.
2. **`/kit:buongiorno` riprende da dove avevi lasciato.** Legge le issue aperte del repository (la issue padre e le sue sub-issue, con `gh`), il branch corrente e le modifiche non committate, riassume a che punto è il lavoro in 3-4 righe e propone il primo passo da cui ripartire. Non modifica nulla.
3. **`/kit:avvia-progetto` avvia un progetto.** Pone le domande una per messaggio (prima se il progetto è solo Git, poi profilo, tipo e stack), mostra un riepilogo e, dopo il tuo ok, copia le regole nel progetto e compila il `CLAUDE.md`. Prima della tua conferma non scrive nulla.

### Come Claude affronta una modifica

In ogni profilo, una richiesta che modifica il progetto passa dallo stesso ciclo: **ragiona** (legge richiesta, codice e regole, chiede se ha un dubbio), **pianifica**, **esegue**, **controlla** (lancia le verifiche e confronta il risultato con la richiesta). Un controllo fallito riporta a ragionare; al terzo tentativo fallito Claude si ferma e chiede. Le modifiche piccole seguono una forma ridotta (due righe in chat, senza issue); il lavoro più grande si pianifica con issue padre e sub-issue. Le richieste di sola lettura e i progetti solo Git restano fuori dal ciclo. È una regola scritta (`core.md`): gli hook non possono verificare che sia stata seguita.

### Non usi .NET e Angular? Usa la modalità solo Git

La modalità solo Git è l'ingresso per **qualsiasi altro stack**. Copia solo le regole che non dipendono da un linguaggio: `core`, `lavoro`, `git-flusso` e `workflow` (git flow con `develop`, Conventional Commits, una domanda alla volta, piano come issue), più le regole di PR e rilascio su richiesta. Non aggiunge moduli di backend, frontend o sicurezza. Serve per i progetti esistenti: lancia `/kit:avvia-progetto` o `/kit:regole` e rispondi **sì** alla prima domanda («il progetto è solo Git?»), oppure scrivi *«Integra solo le regole Git in questo progetto esistente»*. Solo Git richiede un repository remoto su GitHub per il piano di avvio, che Claude non crea al posto tuo.

## Documentazione

<!--
Le pagine `uso` e `funzionamento` della wiki sono portate in `docs/`. Le altre (`intro`, `contenuto`, `plugin`, `manutenzione`) restano nella wiki [wiki.aepserver.it](http://wiki.aepserver.it/claude-config/intro), servita solo in HTTP (HTTPS verrà aggiunto in seguito; sorgenti nella cartella `docs/claude-config` del repository `wiki`).
-->

| Documento | Contenuto |
|---|---|
| [Cosa contiene](http://wiki.aepserver.it/claude-config/contenuto) | Struttura del repository, moduli delle regole, cartella `_template/` e plugin |
| [Plugin `kit`](http://wiki.aepserver.it/claude-config/plugin) | Hook personali (domanda unica, comandi vietati, regole aggiornate) e comandi `/kit:...`: installazione, aggiornamento, migrazione |
| [Come si usa, nei dettagli](docs/uso.md) | Quale caso è il tuo (progetto nuovo, esistente senza regole, esistente con regole), il template come cartella a parte, `/kit:regole`, moduli da tenere per tipo di progetto |
| [Come funziona](docs/funzionamento.md) | Caricamento delle regole, deroghe, cosa chiede Claude e cosa fa da solo |
| [Manutenzione](http://wiki.aepserver.it/claude-config/manutenzione) | Verifiche periodiche, risoluzione dei problemi, punti aperti, aggiornamento del template |

La documentazione completa è disponibile [qui](http://wiki.aepserver.it/claude-config/intro)

Nel repository: [installazione, aggiornamento e problemi](docs/installazione.it.md), [funzionamento del plugin](docs/plugin.md), la [mappa di skill, hook e regole](docs/mappa-kit.md) (cosa blocca o avvisa ogni hook, quando si carica ogni modulo per profilo), il [riepilogo dei comandi](docs/skill.md), la [guida di migrazione tra versioni](docs/migrazione.md) e la [guida per passare da PrimeNG ad Angular Material](docs/migrazione-primeng-material.md).

## Prerequisiti

- **Claude Code**, sui sistemi che supporta (macOS 13+, Windows 10 1809+ o Server 2019+, Ubuntu 20.04+, Debian 10+, Alpine 3.19+, secondo la documentazione ufficiale). Il kit è sviluppato e provato su Windows 11; macOS e Linux non sono stati provati.
- **Node.js nel `PATH`** (`node --version`). Gli hook del plugin e lo script `regole.mjs` sono script Node lanciati con il comando `node`, anche se Claude Code è installato con il programma nativo, che non richiede Node. Usano solo moduli integrati; sono provati con Node 24, e si consiglia una versione LTS ancora supportata. Senza `node` gli hook non partono e i divieti non vengono applicati.
- **git**, per i comandi git, per leggere i tag del template e per i branch di lavoro. I tag del kit sono `X.Y.Z`, senza prefisso `v` ([ADR 0014](docs/adr/0014-politica-semver-del-kit.md)); `v1.9.0`–`v1.11.0` sono storici e non si cambiano.
- **GitHub CLI (`gh`)**, solo per issue, PR e rilasci: `gh auth status` deve risultare autenticata. Per il GitHub Project del repository serve anche lo scope `project` (`gh auth refresh -h github.com -s read:project,project`, da eseguire tu). Senza `gh` il piano di lavoro va in un file locale (`.claude/piano-locale.md`).
- **Repository remoto su GitHub già creato**, per `/kit:avvia-progetto` nei profili `standard` e `strutturato` e per i progetti solo Git: il piano di avvio è una issue padre con le sub-issue. Se manca, la skill si ferma e ti chiede di crearlo (non lo crea lei). Con il profilo `mini` non serve.

## Come si usa, in breve

Le regole non si "installano": si **copiano nel progetto** e Claude Code le legge da solo. Per un progetto nuovo, con il plugin `kit`, apri Claude Code nella cartella del progetto e lancia `/kit:avvia-progetto` (senza plugin, nella copia del template scrivi *"Avvia un nuovo progetto"*); negli altri casi (progetto esistente, solo regole Git, aggiornamento) vedi [Come si usa, nei dettagli](docs/uso.md).

Il [plugin `kit`](http://wiki.aepserver.it/claude-config/plugin) rende tecnici i divieti (per esempio `push --force`, `reset --hard`, `--no-verify`) e la regola della domanda unica; si installa una volta per macchina:

```
claude plugin marketplace add AngeloDotNet/claude-config
claude plugin install kit@claude-config
```

Il plugin non si aggiorna da solo dopo un rilascio e porta con sé il template (non serve clonare il repository né impostare variabili; `KIT_CONFIG_TEMPLATE_DIR`, se impostata, ha la precedenza): i passi sono in [Installazione, aggiornamento e problemi](docs/installazione.it.md).

## Comandi del plugin

Prima della PR di un lavoro non piccolo `/kit:consegna` e `/kit:pull-request develop` lanciano `/code-review`: un rilievo bloccante ferma la PR. A lavoro finito Claude chiede «Lancio la consegna?»; dopo il merge su `main` basta una conferma per tag e release, e la PR di sincronizzazione la unisce Claude. Il plugin aggiunge sedici comandi `/kit:...` e quattro guide: tre per i progetti Blazor (componenti wrapper, test bUnit, test Playwright) e una per le librerie TinyAppEngine; per iniziare bastano `/kit:avvia-progetto` (progetto nuovo), `/kit:regole` (progetto esistente), `/kit:buongiorno` (riprendere il lavoro) e `/kit:diagnosi` (quando qualcosa non va). L'elenco completo è nel [riepilogo dei comandi](docs/skill.md), i dettagli nella pagina [Plugin `kit`](http://wiki.aepserver.it/claude-config/plugin#comandi) della wiki.

`/kit:revisione <tema>` ha venti temi in sola lettura; `fullstack` esegue insieme quelli tecnici e dà un elenco unico. Per il backend c’è l’audit delle prestazioni, e un tema controlla che backend e frontend rispettino il contratto comune (chiavi e codici di errore, paginazione, date, schema OpenAPI). Per il frontend (Angular o Blazor), oltre ad accessibilità, colori e localizzazione, ci sono la critica di design, l'audit tecnico, la rifinitura prima della PR, i casi limite, tipografia e layout, l'adattamento a schermi e input e i testi dell'interfaccia.

## Progetto di prova con difetti noti

[`prove/`](prove/README.md) contiene un’API .NET 10 e un’app Blazor **sbagliate di proposito**, con l’elenco dei rilievi attesi: serve a misurare i temi di revisione del kit.

## Controlli sulle pull request

Ogni pull request verso `develop` o `main` esegue [il workflow della CI](.github/workflows/ci.yml) su Windows: i test del plugin (`node --test "plugins/kit/tests/*.test.mjs"`), i test di `_template/ci/`, l'elenco delle deroghe `kit-allow` e, verso `develop`, il controllo del titolo (Conventional Commits).

## Licenza e attribuzioni

Il kit è distribuito con licenza MIT (`LICENSE`). Sette temi di `/kit:revisione` (da `critica-design` a `testi-ui`) derivano da [Impeccable](https://github.com/pbakaus/impeccable) di Paul Bakaus, con licenza Apache-2.0: sono tradotti, abbreviati e adattati al kit. Origine, versione letta, modifiche e testo della licenza sono in `NOTICE.md` e in `LICENSES/`; le fonti verificate sono in `docs/fonti.md`.
