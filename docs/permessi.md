# Permessi: togliere le conferme del flusso di consegna

Le skill `/kit:pr` e `/kit:consegna` eseguono comandi `git` e `gh` che Claude Code, di norma, chiede di confermare uno per uno. Lanciare la skill è già il via libera dell'utente (`git-pr-rilascio.md`): le conferme che restano vengono dai **permessi** di Claude Code, non dalle regole del kit.

Il kit non può concedere permessi per te. La documentazione del manifest dei plugin non prevede regole di permesso: una chiave `permissions` in `plugin.json` verrebbe scartata (`docs/fonti.md`, «Permessi di Claude Code»). Le regole si aggiungono quindi a mano a un file di impostazioni.

## Dove metterle
| File | Vale per | Quando sceglierlo |
|---|---|---|
| `~/.claude/settings.json` (utente) | tutti i tuoi progetti | **Consigliato** se usi il kit in più progetti: il plugin è installato a livello utente. Il push dei branch di lavoro viene approvato ovunque. |
| `.claude/settings.local.json` | solo quel repository, solo tu (non va in git) | Se vuoi limitare le regole a un progetto. |
| `.claude/settings.json` | quel repository e chi lo clona | Claude Code lo tratta come impostazione fornita dal repository: per un kit pubblicato non è una buona scelta. |

## Le regole
Aggiungile a `permissions.allow`, senza toccare il resto del file. Su Windows servono entrambe le forme, `Bash(...)` e `PowerShell(...)`, con lo stesso testo.

| Comando | Perché serve |
|---|---|
| `git fetch *` | aggiornare i riferimenti remoti prima dei confronti |
| `git switch develop`, `git switch main`, `git switch -c *` | cambiare branch di base e creare il branch di lavoro |
| `git pull --ff-only *` | allineare `main` e `develop` dopo il merge (mai merge né rebase) |
| `git push -u origin feature/*` (e `bugfix/*`, `release/*`, `hotfix/*`) | pubblicare il branch di lavoro per aprire la PR |
| `gh --version`, `gh auth status` | verificare che `gh` ci sia e sia autenticata |
| `gh pr list *`, `gh pr view *` | leggere lo stato delle PR (sola lettura) |
| `gh pr create *` | aprire la PR |

Esempio per le prime due righe (le altre seguono lo stesso schema):

```json
{
  "permissions": {
    "allow": [
      "Bash(git fetch *)",
      "Bash(git switch develop)",
      "PowerShell(git fetch *)",
      "PowerShell(git switch develop)"
    ]
  }
}
```

## Cosa resta fuori, di proposito
- **Cancellazione di branch** (`git branch -d/-D`, `git push origin --delete`): la decide l'hook `approve-cleanup`, che approva solo se `gh` mostra una PR mergiata e il branch non ha commit successivi. Una regola di permesso che la approvasse sempre toglierebbe quel controllo.
- **`git push origin *`** senza il nome del branch di lavoro: coprirebbe anche `--delete` e tag.
- **Tag, push del tag e `gh release create`**: sono pubblicazioni difficili da annullare. Con queste regole `/kit:consegna` si ferma comunque a chiedere conferma a quel punto, anche dopo la conferma unica. Se preferisci non vederla, aggiungi le regole che ti servono sapendo che valgono anche fuori dalle skill.
- **`git switch` generico**: così non passano `-f` e `--discard-changes`, che scartano modifiche non committate. Resta il limite che `git switch -c *` non può escludere un `-f` scritto dopo il nome.

## Come si comportano
- Lo spazio prima di `*` conta: `Bash(git fetch *)` non coincide con `git fetchfoo`, mentre `Bash(git fetch*)`, senza spazio, sì. Con lo spazio coincide anche il comando senza argomenti (`git fetch`), come `npm run *` coincide con `npm run` nella documentazione di Claude Code.
- Un comando concatenato (`&&`, `;`, `|`) passa senza conferma solo se **ogni** sua parte è consentita; una parte non nell'elenco fa chiedere conferma.
- Le regole `deny` e `ask` valgono sempre, in questo ordine: `deny`, poi `ask`, poi `allow`.
- Gli hook del kit restano attivi: `guard-commands` blocca il push su `main` e `develop`, `--force` e le altre operazioni vietate, e un blocco vale più di una regola `allow`.

## Per annullare
Togli le righe aggiunte da `permissions.allow` (o l'intera chiave, se non c'era prima). Prima di una modifica conviene salvare una copia del file.

## Non verificato
- Se un `ask` dell'hook `approve-cleanup` prevalga su una regola `allow` dei permessi: la documentazione dà la precedenza solo tra più hook. Per questo l'elenco non contiene regole sulla cancellazione.
- Se `*` copra anche `/` nei nomi dei branch (`feature/*` contro `feature/x/y`): non provato in una sessione reale. Se una regola non scatta, il comando chiede semplicemente conferma.
