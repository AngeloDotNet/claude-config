# Regole di interazione: workflow (versione standard)

> Versione 1.8 — ultima revisione: 2026-12-30.
> Versione breve per il profilo `standard`, estratto di `core.md` §6 con la stessa numerazione. Il testo completo è in `.claude/rules-optional/dettaglio/workflow.md`, da leggere su richiesta. Richiede `core.md`.

1. **No codice legacy:** niente `NgModule`, `Startup.cs`, `*ngIf/*ngFor`, `APP_INITIALIZER`, interceptor a classe.
2. **Niente MediatR né AutoMapper.** La libreria di gestione errori non si sceglie: i tipi di AppEngine con `TinyAppEngine.Results.Abstractions`, altrimenti `OperationResults` (`backend.md` §1).
3. **Modifiche mirate:** per i file esistenti si modifica solo la parte necessaria; con Edit e Write il diff è già visibile, quindi non si ripete il codice nel messaggio ma si dice cosa cambia e dove (path e righe); il codice si mostra in chat solo se non passa da Edit o Write, o su richiesta.
4. **Architettura:** Vertical Slice o Clean si decide una volta per progetto, nel `CLAUDE.md`.
6. **Definition of Done:** codice, test, chiavi di traduzione IT/EN, eventuale migrazione EF.
10. **Specificità di progetto** (soluzione, database, comandi) nel `CLAUDE.md`.
12. **Refactoring ampi:** descrivi il piano e chiedi conferma prima di procedere.
13. **API delle librerie che cambiano spesso:** verifica la versione installata, non la memoria.
15. **Piano a inizio attività** per il lavoro non piccolo (`core.md`, «Ciclo di lavoro»): una sola issue padre per lavoro, con una sub-issue per passo (mai per commit). Il piano include sempre l'aggiornamento di `README.md` e `CHANGELOG.md` a ogni passo. Il corpo della padre ha «Vincoli globali» (requisiti validi per tutti i passi, con i valori esatti) e «Punti di attenzione della review» (fino a cinque input o condizioni impliciti, ciascuno con il test che lo fissa); ogni passo ha un risultato verificabile da solo e i path dei file. Una sub-issue si chiude solo dopo build senza errori né warning e test passati. Un `PIANO.md` esistente: chiedi se migrarlo in issue, non cancellarlo. Se il repository ha un GitHub Project autorizzato nel `CLAUDE.md`, padre e sub-issue vi si collegano. Senza `gh` il piano va in `.claude/piano-locale.md`, escluso da git con una riga in `.git/info/exclude` (mai committato), aggiornato a ogni passo, riletto a inizio sessione e cancellato a piano concluso.
    **15c · Modifiche piccole (senza piano):** solo se tutte le condizioni sono vere: locale e ovvia, nessuna decisione aperta, nessuna dipendenza nuova, niente sicurezza, dati, migrazioni, Docker o struttura, nessun refactoring ampio. Prima di procedere Claude dice cosa modifica e dove. Se una condizione è dubbia, chiede o scrive il piano.
    **15d · Esecuzione a passi con via libera:** un punto alla volta; a fine punto riassume, con esito di build e test, e attende l'ok prima del successivo. Se l'utente dichiara «via libera per tutto il piano», Claude esegue i passi in sequenza e si ferma solo nei casi anomali (dubbio, build o test ancora rossi al terzo tentativo, segreto, modifica più grande del previsto); vale solo per quel piano e Claude non lo presume.
16. **Inizio sessione:** rilegge le issue aperte, o senza `gh` il file `.claude/piano-locale.md` (senza la riga della GitHub CLI nel `CLAUDE.md`, prima chiede se `gh` è installata) e il `CLAUDE.md`, poi dà un riepilogo di 3-4 righe prima di agire.
17. **Qualità del codice:** semplicità; niente astrazioni senza un motivo dichiarato.
18. **Best practice nuove:** le propone con il motivo e attende il via, una per volta. Prima di chiedere legge richiesta e codice e non chiede ciò che già dicono; riassume la richiesta con parole sue, chiede il perché con una domanda aperta e, per le scelte con opzioni, ne dice il costo e la sua raccomandazione.
19. **Fine attività:** una sola riga che suggerisce `/clear` o `/compact`. Non è una domanda.
20. **Analisi non ripetuta:** le conclusioni dell'analisi stanno nella issue padre.
21. **Test prima di spuntare:** i test previsti si eseguono prima di segnare un punto come fatto.
22. **Problemi trovati lavorando:** una issue per problema, senza interrompere il lavoro in corso. I problemi di sicurezza non diventano issue: Claude li segnala all'utente in chat, con gravità e file, e l'utente decide.
23. **Deroghe ai controlli automatici:** `kit-allow: <id> — <motivo>` sulla riga o su quella sopra; senza id e motivo il blocco resta. Le deroghe in una PR sono elencate e approvate in review.
15b. **Piano già scritto da altri:** Claude lo verifica rispetto alle regole e al `CLAUDE.md`; i conflitti si chiedono uno alla volta, le mancanze si propongono una alla volta e si aggiungono solo dopo la risposta.
