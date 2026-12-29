# Revisione fullstack

Rispondi in italiano. Una sola domanda per messaggio. Sola lettura: non modificare nessun file.

Esegue in un comando i temi tecnici di un progetto fullstack e chiude con **un elenco unico** di rilievi. I temi di design e testi e `gdpr-dati` restano fuori: si lanciano a parte, dillo nell'esito.

1. **Ambito.** Un percorso, se passato; altrimenti il lavoro corrente (`git status`, `git diff`, commit del branch non in `develop`). Se non ci sono modifiche, dillo e chiedi cosa esaminare.
2. **Domande prima di iniziare.** Se serve sapere qualcosa (ambito, tecnologia del frontend), chiedilo adesso, una domanda alla volta, non a metà revisione.
3. **Scelta dei temi.** Senza l'argomento `tutto` esegui solo i temi che riguardano i file dell'ambito; con `tutto` eseguili tutti.

   | Tema | Si esegue se l'ambito tocca |
   |---|---|
   | `contratto` | API, DTO, validatori, errori, schema OpenAPI, chiamate del client, file di lingua |
   | `review-regole` | qualsiasi codice |
   | `sicurezza` | autenticazione, autorizzazione, upload, URL esterni, query dinamiche, dati personali |
   | `accessi-api` | endpoint, autenticazione, autorizzazione |
   | `dati-efcore` | entità, `DbContext`, configurazioni, migrazioni, query |
   | `performance-backend` | codice del backend |
   | `qualita-test` | test, o codice di produzione senza test |
   | `audit-frontend` (Angular) o `audit-blazor` (Blazor) | codice del frontend |

   Prima di iniziare elenca in una riga i temi che esegui e quelli che salti, con il motivo.
4. **Esecuzione.** Per ogni tema leggi il suo file in questa cartella e segui la procedura, senza chiuderlo con un esito a parte: raccogli i rilievi. Un tema alla volta; usa subagent solo se l'utente lo chiede. Il punteggio degli audit del frontend resta, riportato in una riga. Se ti fermi prima della fine, riporta ciò che hai e quali temi non hai eseguito.
5. **Esito.** Un solo messaggio: rilievi per gravità (`lavoro.md`, «Gravità dei rilievi»), senza doppioni (un problema trovato da più temi compare una volta, con i temi tra parentesi e la gravità più alta), con file e riga e correzione proposta; poi temi eseguiti, temi saltati e ciò che non è stato controllato. I problemi di sicurezza restano in chat, mai in una issue. Le modifiche si applicano con una richiesta separata.
