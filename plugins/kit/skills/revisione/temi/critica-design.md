# Critica di design

Rispondi in italiano. Una sola domanda per messaggio. Sola lettura: non modificare nessun file.

> Derivato da `critique.md` e `critique-rubric.md` di Impeccable (https://github.com/pbakaus/impeccable, Apache-2.0, copyright 2025 Paul Bakaus): tradotto, abbreviato e adattato al kit. Modifiche e licenza: `NOTICE.md`.

Giudizio di design di una pagina, di un componente o di un flusso, come lo darebbe un direttore creativo: gerarchia, carico cognitivo, usabilità e persone. Non misura l'implementazione (lo fa `audit-frontend`) e non ripete l'accessibilità, i colori e la localizzazione (`accessibilita-ui`, `colori-tema`, `localizzazione`): quando un problema appartiene a quei temi, lo si rimanda lì.

1. **Ambito.** Individua un solo obiettivo concreto: un file, un componente o un flusso (per esempio il form di registrazione), non l'intera applicazione. Se l'obiettivo non è chiaro o è troppo ampio, chiedi una sola domanda. Leggi i file sorgente; se esistono screenshot o riferimenti di regressione visiva (`frontend-sicurezza-test.md` §10), controllane la data rispetto al codice. Se non puoi vedere la pagina renderizzata, dichiaralo nell'esito: un giudizio solo da codice è parziale.
2. **Specificità.** Prima di tutto: l'interfaccia è pensata per questo prodotto, o un prodotto qualunque potrebbe usarla identica? Segnala le scelte interscambiabili (stessa struttura di card ripetuta, intestazioni generiche, icone decorative senza significato) e ciò che manca del carattere del prodotto.
3. **Carico cognitivo.** Valuta otto voci e conta quelle non soddisfatte: un solo scopo in primo piano; informazioni in gruppi di al massimo quattro elementi; elementi correlati raggruppati (vicinanza, bordo, sfondo); gerarchia chiara; una decisione alla volta; al massimo quattro scelte visibili in ogni punto di decisione; nessuna informazione da ricordare da una schermata all'altra; complessità rivelata solo quando serve. 0-1 non soddisfatte = carico basso; 2-3 = moderato; 4 o più = alto. A un punto di decisione, 5-7 scelte sono al limite e 8 o più sovraccaricano: azione primaria una, secondarie una o due, il resto in un menu.
4. **Percorso emotivo.** Cosa prova l'utente all'inizio, nel momento più difficile e alla fine; i momenti ad alto rischio (pagamento, cancellazione, invio definitivo) danno rassicurazione e conferma?
5. **Dieci euristiche di Nielsen.** Dai a ciascuna un punteggio da 0 a 4, con il criterio: 0 = nessuna risposta dell'interfaccia, 1 = rara, 2 = parziale con lacune importanti, 3 = buona con lacune minori, 4 = davvero eccellente (non «abbastanza buona»). Una euristica che non si applica (per esempio l'efficienza per esperti in una pagina informativa) si segna «n/a» con una riga di motivo e il totale si calcola sul massimo applicabile (4 per euristica applicabile, mai «/40» su un insieme parziale).
   - Visibilità dello stato del sistema: caricamenti, conferme di salvataggio, avanzamento, posizione nella navigazione, validazione in linea.
   - Corrispondenza con il mondo reale: linguaggio dell'utente, non quello interno o tecnico.
   - Controllo e libertà: annulla, indietro, uscita da una situazione sbagliata.
   - Coerenza e standard: stessi nomi, stessi pattern, convenzioni di Angular Material rispettate (un componente condiviso invece di varianti).
   - Prevenzione degli errori: vincoli, valori predefiniti sensati, conferma delle azioni distruttive (`frontend.md` §3).
   - Riconoscimento invece di ricordo: opzioni e contesto visibili, non da memorizzare.
   - Flessibilità ed efficienza: scorciatoie e percorsi rapidi per chi usa spesso, senza complicare il percorso base.
   - Estetica e design minimale: ogni elemento serve a qualcosa; niente rumore visivo.
   - Aiuto a riconoscere, diagnosticare e superare gli errori: messaggi chiari, con causa e azione, vicino al punto dell'errore.
   - Aiuto e documentazione: aiuto contestuale dove serve.
   Per ogni euristica sotto il 4, indica quali rilievi (`F3, F7`) la porterebbero al punteggio successivo, partendo dai bloccanti.
6. **Persone.** Percorri l'azione principale con le figure adatte al tipo di interfaccia (tra parentesi i tipi):
   - Utente esperto e impaziente (cruscotti, amministrazione, dati): cerca scorciatoie, tastiera, azioni in blocco.
   - Principiante confuso (pagine di benvenuto, registrazione, moduli lunghi): non conosce il lessico, ha bisogno di orientamento e di un primo successo rapido.
   - Utente che dipende dall'accessibilità (cruscotti, moduli): solo tastiera e lettore di schermo; i dettagli stanno in `accessibilita-ui`.
   - Collaudatore ostile (pagamento, pagine pubbliche): input strani, doppi clic, indietro a metà flusso, dati enormi o vuoti.
   - Utente distratto da telefono (pagamento, benvenuto, moduli): una mano, connessione lenta, interruzioni.
   Aggiungi una o due figure del progetto, ricavate dal `CLAUDE.md` («Scopo») o dai requisiti della issue, se descrivono utenti non coperti. Per ogni figura nomina gli elementi e le interazioni precisi che la bloccano, non tratti generici.
7. **Gravità.** Ogni rilievo (`F1`, `F2`, ...) è un problema a sé, senza accorpare, con la gravità di `lavoro.md` («Gravità dei rilievi»): bloccante (impedisce di completare l'attività o viola una regola MUST), importante (difficoltà o confusione significativa, da correggere prima del rilascio), suggerimento (rifinitura). Regola pratica: se un utente scriverebbe all'assistenza, è almeno importante. I suggerimenti siano pochi: una lunga coda di dettagli nasconde i problemi che contano.
8. **Esito.** Un solo messaggio, nell'ordine:
   - **Verdetto di specificità** (punto 2).
   - **Punteggio delle euristiche:** tabella con numero, euristica, punteggio, rilievo chiave e punteggio successivo; totale sul massimo applicabile con la fascia (90% o più eccellente, 70% buono, 50% accettabile, 30% scarso, sotto il 30% critico). Un punteggio onesto: la maggior parte delle interfacce reali sta tra il 50% e l'80%.
   - **Impressione generale:** cosa funziona, cosa no, l'opportunità più grande.
   - **Cosa funziona:** due o tre punti di forza, con il motivo.
   - **Rilievi prioritari:** da tre a cinque, ordinati per impatto, ciascuno con gravità, cosa, perché conta, correzione concreta e file.
   - **Carico cognitivo, percorso emotivo e persone** (punti 3, 4 e 6).
   - **Domande da porsi:** due o tre, che sbloccano soluzioni più forti.
   - **Tutti i rilievi:** tabella `ID | gravità | euristica | dove | cosa | correzione`.
   Sii diretto e specifico: nomina gli elementi, dichiara l'impatto sull'utente, dai correzioni concrete («valuta di esplorare» non è una correzione) e non attenuare le critiche. Le modifiche si applicano solo con una richiesta separata.

Riferimenti: `frontend.md` §3 (stati, feedback, gerarchia, azioni distruttive); `accessibilita-ui`, `colori-tema`, `localizzazione` per i temi collegati; `audit-frontend` per la qualità tecnica.
