---
description: Prepara e, passo per passo, esegue il rilascio di un progetto secondo git-pr-rilascio.md («Rilascio»). Tre passi con argomento: bump X.Y.Z (commit di bump su release/X.Y.Z, con voce del CHANGELOG), tag X.Y.Z (annotato, solo sul merge commit su main dopo la PR), gh (GitHub release con le note della voce di rilascio). Ogni passo che scrive o pubblica chiede un sì prima di agire. Richiede la GitHub CLI installata e autenticata per il passo gh. Si lancia solo su richiesta.
model: sonnet
argument-hint: bump X.Y.Z | tag | gh
disable-model-invocation: true
---

# Rilascio

Rispondi in italiano. Una sola domanda per messaggio e attendi la risposta. Non fare mai `push --force`, non fare merge di PR, non cancellare branch, non creare tag o rilasci senza la conferma unica dopo il merge su `main` (sotto): il lancio della skill non è il via al tag o alla release. Fa eccezione `/kit:consegna`: quella skill legge i passi di questa e la sua conferma unica (passo 6) vale come sì per bump, tag, push del tag e GitHub release di quella consegna, quindi non si rifanno le domande; lanciata da sola, chiede la conferma del `bump` e, dopo il merge, la conferma unica.

**Conferma unica dopo il merge su `main`** (`tag` o `gh`): fatte le verifiche dei passi 1 e 2 di «tag», chiedi una sola volta: «Creo il tag annotato `X.Y.Z` sul commit `<hash>` (<oggetto>), faccio il push del tag (se c'è una pipeline di release parte con il push), creo la GitHub release con queste note e pulisco i branch mergiati. Procedo?», mostrando le note. Senza GitHub CLI installata e autenticata, o con la riga del `CLAUDE.md` a «no», la domanda nomina solo tag e push, e si saltano la riga con `gh pr edit`, la release e la pulizia. Con il sì aggiungi in fondo alla descrizione della PR mergiata (`gh pr edit`) la riga `Rilascio X.Y.Z confermato dall'utente il AAAA-MM-GG` ed esegui in sequenza, senza altre domande; la pulizia è la skill `pull-request` con `pulizia`. La conferma vale solo per quella versione: se una verifica non torna, fermati.

**Regole di riferimento:** `git-pr-rilascio.md`, «Rilascio», e `core.md` §5c. Prima di tutto leggi con `Read` il file `.claude/rules-optional/git-pr-rilascio.md` del progetto (se manca, quello del template), che contiene le regole di questa skill e non è caricato in automatico. Il tag è `X.Y.Z` senza `v`, annotato, e si crea solo su `main`: l'hook `guard-commands` lo impone già.

## Passo 0 · Lettura dello stato (sempre, sola lettura)

1. `git rev-parse --show-toplevel` e `git branch --show-current`. Se il repository non c'è, dillo e fermati.
2. Leggi la versione dal file di versione indicato nel `CLAUDE.md` del progetto (sezione «File della versione e changelog»); se non è indicato, da `Directory.Build.props`. Se nemmeno quello esiste, chiedi con una domanda sola quale file contiene la versione.
3. Cerca in `CHANGELOG.md` la voce `### Rilascio X.Y.Z` con la **versione esatta** da rilasciare (l'argomento di `bump`; per `tag` e `gh` la versione del file di versione), mai «l'ultima voce»: l'ordine del file non garantisce che la prima sia la più recente. Se la voce non c'è, dillo (con `bump` la scrivi al passo 3); se ce n'è più d'una con la stessa versione, fermati e chiedi.
4. Riporta in tre righe: versione attuale, branch corrente, ultimo tag di rilascio (`git tag --list '[0-9]*.[0-9]*.[0-9]*' --sort=-v:refname | head -1`: i tag di rilascio sono `X.Y.Z` senza `v`, e un filtro mancante metterebbe davanti i vecchi tag con `v`).

## Argomento `bump X.Y.Z` · commit di bump

1. Verifica che `X.Y.Z` sia maggiore dell'attuale in SemVer e dillo (minor per `feat`, patch per `fix`, major per breaking change). Se l'utente ha dato una versione che non rispetta SemVer rispetto alle modifiche, chiedi con una domanda sola.
2. Il bump si fa su `release/X.Y.Z`, mai su `main` o `develop`. Guarda il branch corrente:
   - già `release/X.Y.Z`: prosegui lì;
   - `develop` (il caso normale): dillo e crea `release/X.Y.Z` da `develop` con `git switch -c release/X.Y.Z`, senza chiedere conferma; se ci sono modifiche non committate, segnalale e chiedi prima come procedere;
   - `main`, un altro branch di lavoro o un altro `release/*`, oppure `release/X.Y.Z` esiste già ma non è il branch corrente: fermati e chiedi con una domanda sola.
3. Verifica che `CHANGELOG.md` abbia la sottosezione `### Rilascio X.Y.Z` nel titolo del giorno del rilascio; se manca, scrivila con le categorie **Aggiunto:**, **Modificato:**, **Corretto:**, **Sicurezza:** (solo quelle che servono), come da `git-flusso.md`.
4. Modifica la versione nel file di versione del progetto.
5. Mostra `git diff` e la voce di rilascio, poi chiedi: «Confermi il commit `chore(release): bump version to X.Y.Z`?». Solo con il sì, crea il commit aggiungendo i file per nome (mai `git add -A`), con il trailer `Co-Authored-By`.

## Argomento `tag` · tag annotato su main

1. Verifica che il merge di rilascio sia su `main`. Se il branch corrente non è `main`, dillo e chiedi: «Passo su `main` e lo aggiorno con `git pull --ff-only`?». Solo con il sì: `git switch main` (se c'è lavoro non committato, fermati e dillo), poi `git pull --ff-only`. Poi controlla che HEAD sia un merge commit: `git rev-list --parents -n 1 HEAD` deve mostrare due genitori. Se HEAD non è un merge commit, fermati e riporta l'esito reale: il tag non si crea su un altro commit.
2. Verifica che il file di versione letto in HEAD (su `main`) dichiari `X.Y.Z` e che in `CHANGELOG.md` esista la voce `### Rilascio X.Y.Z` con la versione esatta. Se la versione o la voce non coincidono con il tag richiesto, fermati: HEAD non è il merge di questo rilascio.
3. Con la conferma unica: `git tag -a X.Y.Z -m "<riga di rilascio>"`.
4. `git push origin X.Y.Z`, poi prosegui con «gh» se la GitHub CLI è disponibile, e con la pulizia.

## Argomento `gh` · GitHub release

1. Verifica `gh --version` e `gh auth status` (sola lettura). Verifica nel `CLAUDE.md` del progetto la riga «GitHub CLI (gh) installata: sì». Se manca o dice no, fermati e dillo.
2. Verifica che il tag `X.Y.Z` esista su origin (`git ls-remote --tags origin X.Y.Z`).
3. Prepara titolo `X.Y.Z` e note dalla sola sottosezione `### Rilascio X.Y.Z` del CHANGELOG, cercata con la versione esatta (dal titolo escluso).
4. Se la conferma unica non è già stata data (né la riga è nella PR), chiedila. Poi: `gh release create X.Y.Z --title "X.Y.Z" --notes-file <file temporaneo>`. Il file temporaneo sta nella cartella scratchpad, non nel repository.

## Cosa non fa mai

- Non fa il merge della PR di rilascio: è dell'utente.
- Non cancella branch se non con `pull-request` `pulizia` dopo la conferma unica, e non sposta tag esistenti.
- Non avvia pipeline (`gh workflow run`): quelle richiedono una conferma separata per ogni esecuzione.

## Auto-miglioramento (sempre attivo)
- Se l'utente corregge il tuo output durante questa skill, o un risultato gli piace in modo particolare, **non modificare questo file di tua iniziativa**. Poni una sola domanda, «Vuoi che questo diventi una regola permanente di questa skill?», riassumendo in una riga la correzione o l'esempio.
- Solo con un sì esplicito aggiorna il file con lo strumento `anthropic-skills:skill-creator`: inserisci la correzione, la regola o l'esempio nel `SKILL.md` o nel file di riferimento pertinente.
- Senza un sì esplicito non modificare la skill, nemmeno in parte. Una risposta ambigua non vale come sì: chiedi di nuovo, una domanda per volta.
