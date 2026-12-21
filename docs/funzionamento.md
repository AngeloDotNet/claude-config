# Come funziona

- Claude Code legge il `CLAUDE.md` nella root all'inizio di ogni sessione e carica da solo i moduli di `.claude/rules/` (nessun `@import`): quelli con `paths:` solo quando legge o modifica un file corrispondente. Con `/context` vedi cosa è caricato; un modulo con `paths:` compare con una riga `Loaded <percorso>` quando si attiva.

- Le regole dei moduli sono **globali e generali**. Ciò che è specifico di un progetto sta nel suo `CLAUDE.md`, che **prevale** in caso di conflitto. Una **deroga** a una regola si scrive nella sezione "Eccezioni alle regole globali" del `CLAUDE.md` di quel progetto, con il motivo: vale solo per quel progetto.

- Una deroga a un controllo automatico del plugin si scrive nel codice, sulla stessa riga o su quella sopra: `kit-allow: <id> — <motivo>` (`core.md` §6, punto 23).

- Nei moduli, "sempre", "mai", "vietato", "obbligatorio" sono regole non negoziabili (si derogano solo con la tua approvazione); "preferisci", "preferita", "valuta" sono default modificabili con un motivo dichiarato. Nei moduli `backend*.md` e `frontend*.md` ogni regola ha l'etichetta **Regola** (MUST, oppure PREFER solo se il testo dice «preferisci» o «valuta») e, dove il testo lo diceva già, le righe **Motivo** ed **Eccezione**.

- Nei file del template non vanno mai scritti percorsi assoluti né nomi di altri progetti.

# Ciclo di lavoro

Per ogni richiesta che modifica il progetto, in ogni profilo, Claude segue quattro fasi (`core.md`, «Ciclo di lavoro»). Non le annuncia per nome: ne vedi il contenuto.

1. **Ragiona:** legge richiesta, codice e regole, dice cosa ha capito e chiarisce i dubbi.
2. **Pianifica:** passi, file coinvolti e come verificherà ciascuno.
3. **Esegue:** segue il piano; se non regge, torna a ragionare.
4. **Controlla:** esegue le verifiche e confronta il risultato con la richiesta. Se qualcosa fallisce torna a ragionare; al terzo tentativo fallito si ferma e ti chiede.

Una modifica piccola segue il ciclo in forma ridotta (due righe in chat, senza issue). Il lavoro non piccolo si pianifica con issue padre e sub-issue anche nel profilo `mini`, tranne all'avvio del progetto. Sono escluse le richieste di sola lettura e i progetti solo Git. È una regola scritta: gli hook non possono verificare che sia stata seguita.

# Cosa chiede Claude e cosa fa da solo

**Chiede, sempre una domanda per volta** e attendendo la risposta (`core.md` §6.5):
- All'avvio: tipo di progetto, sicurezza, stato (nuovo o esistente), tecnologia frontend e mobile, ORM, file .NET di root, flusso per entità;

- Per un lavoro non piccolo, prima di chiedere legge richiesta, codice e regole e riassume la richiesta con parole sue, così puoi correggerla;

- Ogni volta che c'è un dubbio, un requisito ambiguo, un refactoring ampio, una licenza copyleft o una best practice nuova;

- Se il progetto non ha ancora la risposta sulla wiki dedicata (voce `sito` in `~/.claude/kit-progetti.json`): una volta per sessione (mai nel profilo `mini`), finché non risponde, chiede se esiste una wiki o un sito di documentazione e, se sì, il percorso assoluto (`core.md` §5b). Un «no» non torna più a chiederlo;

- Le scelte "chiesto, non presunto" del `CLAUDE.md` (architettura, libreria degli errori, database, sicurezza, cache, email, job in background, logging, lingua di `README.md` e `CHANGELOG.md`, ecc.), con le risposte registrate nel `CLAUDE.md` per non richiederle.

**Fa da solo:**
- Apre il piano come issue padre con le sub-issue prima di ogni lavoro sostanzioso; per una modifica piccola e ovvia (un file, pochi punti, nessuna decisione aperta) dice in chat cosa cambia e procede senza piano (se ne hai già uno, lo verifica contro le regole: conflitti e mancanze si chiedono una per volta) ed esegue **un punto alla volta**, con il tuo ok a ogni passo; le issue le assegna al tuo account, e se hai detto sì collega il piano al Project del repository («<nome repository> - Backlog»);

- Verifica build, test e (se toccati) `docker compose config` prima di dichiarare concluso un compito, e riporta gli errori così come sono;

- Dichiara nome, versione e motivo di ogni nuova dipendenza e segnala le richieste che violano le regole proponendo l'alternativa conforme;

- Aggiorna `README.md` e `CHANGELOG.md` a ogni passo del piano e, se il progetto ha una wiki registrata, la aggiorna insieme a loro (`core.md` §5b).

- Apre come issue i bug e i miglioramenti che trova lavorando, senza interrompere il lavoro (`core.md` §6, punti 20-22).

**Riprendere la giornata:** con il plugin, `/kit:buonasera` registra lo stato nelle issue (chiude le sub-issue verificate, lascia la ripartenza sulla issue padre, apre le issue dei problemi nuovi). `/kit:buongiorno` rilegge le issue aperte, riassume dove si è arrivati e propone il primo passo, senza modificare nulla. `/kit:buonasera` aggiorna anche `README.md`, `CHANGELOG.md` e la wiki senza domande, elenca i file inutili (li cancella solo se confermi) e ricorda `/clear` o `/compact`; parte solo se lo lanci tu.

**Git:** segue il git flow completo, con `develop` obbligatorio in ogni progetto (se manca, ti chiede se può crearlo da `main`), crea da solo il branch di lavoro senza chiederti conferma, non committa su `main` o `develop` senza una tua deroga e crea i commit in sequenza senza chiedere un ok per ciascuno, con o senza `/kit:commit-passo`; si ferma solo nei casi anomali (possibile segreto, build o test rossi, file con modifiche per commit diversi). Un worktree si crea solo su tua richiesta o con il tuo sì. Esegue solo commit locali: l'inizializzazione del repository resta a tuo carico. Push e tag li esegue su tua richiesta o con tua conferma; PR e rilasci con `gh` solo se la GitHub CLI è dichiarata installata nel `CLAUDE.md` (riga «GitHub CLI (gh) installata»). Una pipeline la avvia solo dopo una tua domanda di conferma per ogni esecuzione. Con il [plugin `kit`](plugin.md) installato questi divieti e la regola della domanda unica sono applicati anche tecnicamente, non solo scritti. Anche i segreti in configurazione, i pattern vietati nel codice e le pratiche di qualità sono controllati dal plugin: i blocchi fermano l'operazione, gli avvisi e i promemoria restano visibili a Claude e a te.

**Deploy:** Docker è opzionale: `docker.md` non si chiede all'avvio e si attiva solo su richiesta esplicita (per esempio «crea un Dockerfile»); attivato, il deploy è con `Dockerfile` e `docker-compose`. Database (SQL Server o PostgreSQL) e nginx come reverse proxy sono già sul server: Claude non genera configurazioni per loro. I server li gestisci tu; Claude produce gli artefatti (file base, `override`, `prod`, `.env.example`) ma non configura host, rete o TLS.
