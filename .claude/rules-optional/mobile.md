# Sviluppo mobile: sicurezza e ciclo di vita dell'app (opzionale)

> Versione 1.1 — ultima revisione: 2026-12-16.
> Modulo opzionale, da `.claude/rules-optional/`: si attiva solo se il progetto ha un client mobile (`CLAUDE.md`, «Sviluppo mobile»), spostandolo in `.claude/rules/` e annotandolo nel `CLAUDE.md`. Richiede `core.md` e `security.md`; per la sicurezza backend, `security-backend.md`.

## Regole di base
Queste sono le regole di base per un'app mobile che parla con il backend; il riferimento completo è OWASP MASVS (gruppi di controlli: storage, crittografia, autenticazione, rete, piattaforma, codice, resilienza, privacy; elenco e versione da verificare alla fonte al primo uso, non a memoria).
- **Storage:** token e segreti solo nel contenitore sicuro della piattaforma (Keychain su iOS, Keystore su Android, tramite il plugin del framework scelto), mai in preferenze, file o database in chiaro; nessun segreto del backend nell'app (il pacchetto è decompilabile).
- **Rete:** solo HTTPS con verifica del certificato; il pinning del certificato o della chiave pubblica è una scelta da concordare per progetto (aumenta la sicurezza ma richiede un piano di rotazione, altrimenti l'app smette di funzionare).
- **Autenticazione:** Authorization Code con PKCE tramite browser di sistema (mai credenziali in una WebView incorporata); token a vita breve e rinnovabili come da «Autenticazione e Autorizzazione» in `security-backend.md`; sblocco biometrico solo come comodità locale, mai come unico fattore lato server.
- **Dati e log:** nessun dato personale o token nei log, negli screenshot di sistema o negli appunti; backup del dispositivo e anteprime dell'app valutati per i dati sensibili.
- **Link e piattaforma:** deep link validati come ogni input esterno (`Open redirect` compreso); permessi richiesti al minimo.
- **Build:** debug disattivato e codice offuscato dove la piattaforma lo prevede, build di release firmate. Il rilevamento di root o jailbreak non è un controllo di sicurezza affidabile: non si introduce di iniziativa.
- **Test:** si estendono i test di input ostili alla superficie mobile; le regole dedicate alla tecnologia scelta si chiedono al progetto (`CLAUDE.md`, «Sviluppo mobile»).

## Scelta della tecnologia
La tecnologia si decide una volta per progetto con l'utente (`CLAUDE.md`, «Sviluppo mobile»): Claude non la sceglie e propone le opzioni con pro, contro e una raccomandazione motivata (`core.md` §6.5).
- **Criteri:** riuso del frontend Angular esistente (PWA o Ionic + Capacitor), bisogno di funzioni native (sensori, Bluetooth, background), competenze del team, costo di manutenzione e aggiornamenti dei framework.
- **Licenza (MUST):** framework, plugin e SDK solo open source con licenza permissiva (`core.md` §3); un plugin con funzioni essenziali a pagamento o con SDK proprietario si segnala prima di usarlo.
- **PWA:** si valuta per prima se bastano installazione, offline e notifiche; i suoi limiti su iOS (notifiche, funzioni native, archiviazione) si verificano alla fonte prima di promettere una funzione.
- **Versioni e licenze:** si verificano alla fonte ufficiale al primo uso (`core.md` §3), non a memoria; la decisione presa si scrive in un ADR (`documentazione.md` §5b).

## Store e firma
- **Account sviluppatore:** l'iscrizione agli store è a pagamento e a carico dell'utente: Claude non la esegue e non la dà per presente, e chiede se esiste prima di preparare una pubblicazione. Costi e condizioni si verificano alla fonte.
- **Chiavi di firma:** mai nel repository (`security.md`); custodite fuori dal repository, con copia di riserva e scadenza annotata nel `CLAUDE.md` («Scadenza/rotazione segreti»). Una chiave di firma persa può impedire di aggiornare l'app esistente: il ripristino si decide prima del primo rilascio. Dove lo store gestisce la firma, la scelta si dichiara.
- **Build di release:** firma e pubblicazione solo da CI o dalla macchina dell'utente, con segreti da variabili d'ambiente; il caricamento sullo store e l'invio in revisione restano all'utente.
- **Canali di test:** prima della produzione, una distribuzione interna o beta; le dichiarazioni sui dati richieste dagli store e l'informativa privacy coincidono con l'inventario dei dati personali (`security-avanzata.md`, «GDPR operativo lato server»).

## Aggiornamenti dell'app
- **Versione minima supportata:** il backend dichiara la versione minima dell'app e risponde alle versioni non più supportate con un errore riconoscibile (`ProblemDetails`); l'app mostra allora una schermata di aggiornamento. Un'app installata non si aggiorna da sola in modo affidabile: le versioni API (`contratto.md`) restano compatibili finché la dismissione non è concordata con l'utente.
- **Ordine di rilascio:** prima il backend (solo aggiunte, `contratto.md`), poi l'app; mai il contrario.
- **Aggiornamenti senza store (over-the-air):** solo per contenuti e codice web, dove le regole degli store lo ammettono; mai per cambiare lo scopo dell'app o eludere la revisione. La scelta si dichiara nel `CLAUDE.md` e il canale verifica la firma dell'aggiornamento.

## Funzionamento offline
Cosa deve funzionare senza rete si decide con l'utente: «non previsto» è una risposta valida.
- **Dati locali:** solo ciò che serve, cifrati se sensibili con la chiave nel contenitore sicuro (sezione «Regole di base»); al logout o alla revoca dell'accesso si cancellano.
- **Operazioni in coda:** ogni scrittura offline ha un identificativo idempotente, così un invio ripetuto non crea duplicati; i tentativi usano backoff e hanno un limite.
- **Conflitti:** la strategia (ultima scrittura, fusione per campo, scelta dell'utente) si decide per ogni tipo di dato e si prova con un test; il server resta l'autorità e ricontrolla i permessi alla sincronizzazione (anti-IDOR).
- **Stato di rete:** l'interfaccia mostra se i dati sono locali o aggiornati; un errore di rete non è un errore di accesso.

## Notifiche push
- **Servizi di piattaforma:** le notifiche passano dai servizi dei produttori dei sistemi operativi, esterni e non self-hosted: è una dipendenza inevitabile, da concordare con l'utente (`core.md` §3, servizi cloud). Condizioni e costi si verificano alla fonte; una libreria o un servizio terzo di invio si valuta come ogni dipendenza.
- **Contenuto:** nessun dato personale né segreto nel payload (transita da servizi esterni e compare sullo schermo bloccato): solo un riferimento che l'app risolve dopo l'autenticazione. Il servizio entra nell'elenco dei destinatari esterni (`security-avanzata.md`, «GDPR operativo lato server»).
- **Consenso e token:** il permesso si chiede quando serve, con una spiegazione; il token del dispositivo si associa all'utente solo dopo il login, si aggiorna e si cancella al logout o alla revoca, e il server rimuove i token rifiutati dal servizio.
- **Invio:** dal backend, con credenziali del servizio da variabili d'ambiente; con job in background o broker se previsti nel `CLAUDE.md`, con retry limitati.

## Test su dispositivo
- **Livelli:** i test unitari restano quelli del framework (`qualita.md` §4); in più, prove su emulatore o simulatore e su dispositivi reali prima di ogni rilascio.
- **Matrice minima:** la versione minima e quella più recente di ciascun sistema supportato, uno schermo piccolo e uno grande; si dichiara nel `CLAUDE.md` e si aggiorna quando cambia il supporto.
- **Da provare sempre:** installazione pulita e aggiornamento da una versione precedente, perdita e ritorno della rete, scadenza del token, revoca dei permessi, rotazione e tema scuro, notifica con app chiusa, accessibilità con lettore di schermo.
- **E2E mobile:** strumento scelto per progetto con la tecnologia (se ne verifica la licenza); i test non dipendono dall'ordine né da dati reali (`qualita.md` §4).
- **Ciò che non si prova:** se un controllo richiede un dispositivo che Claude non ha, lo dichiara «non verificato» invece di darlo per riuscito (`core.md` §6.7).


