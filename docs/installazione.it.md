# Installazione, aggiornamento e problemi

🇮🇹 Italiano · [🇬🇧 English](installazione.md)

Prerequisiti e installazione del plugin `kit` sono nel [README](../README.it.md#prerequisiti). Il funzionamento degli hook è in [plugin.md](plugin.md), le azioni richieste tra una versione e l'altra in [migrazione.md](migrazione.md).

## Cartella del template

`/kit:regole`, `/kit:avvia-progetto` e la sincronizzazione delle regole leggono il template. **Il plugin lo porta già con sé** (`plugins/kit/template/`, una copia dei moduli di regole, di `_template/` e del `CLAUDE.md` modello): installato il plugin non serve clonare nulla né impostare variabili, e `/kit:diagnosi` lo conferma con «Template: incluso nel plugin».

### Usare invece una copia del repository (`KIT_CONFIG_TEMPLATE_DIR`)

Serve a chi lavora sul repository del kit o vuole regole più recenti dell'ultimo rilascio. Se la variabile `KIT_CONFIG_TEMPLATE_DIR` è impostata, ha la precedenza sulla copia inclusa. Serve anche per l'avviso di versione del plugin (una copia inclusa non contiene il manifest del plugin con cui confrontare).

1. Clona il repository: `git clone https://github.com/AngeloDotNet/claude-config`.
2. Imposta la variabile con il percorso della cartella clonata:
   - Windows (PowerShell): `setx KIT_CONFIG_TEMPLATE_DIR "C:\percorso\claude-config"`
   - macOS e Linux: `export KIT_CONFIG_TEMPLATE_DIR="$HOME/percorso/claude-config"` nel file di avvio della shell.
3. Riapri il terminale e riavvia Claude Code: una variabile nuova non arriva alle sessioni già aperte. Si imposta a livello di sistema o di shell; il blocco `env` di `settings.json` non è stato verificato per gli hook.

Senza la variabile, `/kit:regole` e `/kit:avvia-progetto` si fermano e ti chiedono il percorso (non cercano altrove di loro iniziativa), mentre i controlli di versione restano in silenzio. Il kit non fa `fetch` né `pull`: per aggiornare il template aggiorna tu il clone.

## Aggiornare il plugin

**Dopo ogni rilascio il plugin non si aggiorna da solo**: ogni macchina resta sulla versione installata finché non la aggiorni, e le skill nuove o modificate (per esempio il campo `model`) non hanno effetto. Da una sessione Claude Code qualsiasi (sono comandi slash, non di shell), con la cartella del marketplace su `develop` o `main` se è registrato come `directory`:

1. `/plugin marketplace update claude-config`
2. `/plugin update kit@claude-config`
3. `/reload-plugins` (o riavvia la sessione)
4. `/plugin` per verificare che la versione sia quella del rilascio.

Con `KIT_CONFIG_TEMPLATE_DIR` impostata, il plugin lo ricorda da solo: una volta per sessione e per progetto, se la versione installata è più vecchia di quella nel template, Claude suggerisce questi comandi. Funziona solo dal primo aggiornamento che contiene il controllo, quindi il primo si fa a mano.

## Disinstallazione

1. `claude plugin uninstall kit@claude-config` (da shell) oppure `/plugin uninstall kit` (da una sessione). Con l'ultimo scope si cancellano anche i dati del plugin.
2. `claude plugin marketplace remove claude-config`. Rimuovere il marketplace può disinstallare anche i plugin installati da lì.

Senza plugin le regole in `.claude/rules/` restano caricate da Claude Code, ma non sono più verificate dagli hook. I file già copiati nei progetti (`.claude/rules/`, `CLAUDE.md`) e le preferenze in `~/.claude/kit-progetti.json` non vengono toccati: si cancellano a mano. Rimuovi anche la variabile `KIT_CONFIG_TEMPLATE_DIR`, se non ti serve più.

## Se qualcosa non funziona

- **«Template delle regole non configurato»:** né la variabile `KIT_CONFIG_TEMPLATE_DIR` né la copia inclusa nel plugin sono disponibili: reinstalla il plugin (la copia è in `plugins/kit/template/`) oppure imposta la variabile; con la variabile, la sessione dev'essere aperta dopo averla impostata (vedi sopra).
- **Gli hook non agiscono (nessun blocco, nessun avviso):** controlla che `node --version` risponda nello stesso terminale da cui parte Claude Code, poi apri `/plugin` (scheda **Errors**) o avvia `claude --debug` per vedere gli errori degli hook.
- **Il plugin è di una versione vecchia:** non si aggiorna da solo, vedi [Aggiornare il plugin](#aggiornare-il-plugin).
- **Un'operazione `gh` viene bloccata:** la riga «GitHub CLI (gh) installata» nel `CLAUDE.md` del progetto manca o dice «no» (`git-flusso.md`, «Integrazione GitHub»).
