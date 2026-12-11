# 0005. Punto d'ingresso del backend senza top-level statements

**Stato:** accettata (2026-12-09), decisione dell'utente.

## Contesto
`backend-regole.md` («Punto di ingresso senza top-level statements», MUST) impone un `Program.cs` con una classe `Program` e un metodo `Main` esplicito, e l'`.editorconfig` del template ha `csharp_style_prefer_top_level_statements = false:warning`, quindi con `TreatWarningsAsErrors` una violazione fa fallire la build.

La regola va contro il modello standard dei template .NET (`dotnet new webapi` genera top-level statements) e, letta insieme a «funzioni del linguaggio correnti» (C# 14 / .NET 10), poteva sembrare una contraddizione. Emersa dall'analisi di revisione del kit (punto 11 di `ANALISI-MIGLIORAMENTI-2.md`), senza che fosse mai stata registrata una motivazione.

## Decisione
Il divieto resta un **MUST**. Il `Program.cs` di ogni progetto backend ha una classe `Program` con un `Main` esplicito (`static async Task Main(string[] args)` o `static void Main`) che costruisce e avvia l'host; servizi e pipeline stanno in metodi di estensione richiamati da `Main`. L'`.editorconfig` resta invariato.

La scelta riguarda solo il punto d'ingresso: non limita le altre funzioni di C# 14, che si usano come prima.

## Motivi
Motivi tecnici che sostengono la regola (la motivazione originale non era stata scritta):
- **Un solo punto d'ingresso, uguale in ogni progetto.** Il flusso di avvio è visibile come codice normale e non dipende da una trasformazione del compilatore.
- **Composizione in metodi di estensione.** Con `Main` esplicito la configurazione si spezza naturalmente in metodi con nome, invece di crescere come un unico blocco di istruzioni.
- **`WebApplicationFactory<Program>` senza ritocchi.** Con i top-level statements la classe `Program` è generata dal compilatore e interna: per i test di integrazione serve aggiungere a mano `public partial class Program { }`. Con `Main` esplicito basta dichiarare `Program` accessibile ai test (pubblica o `InternalsVisibleTo`), come dice la regola.

## Conseguenze
- Un progetto creato con `dotnet new` va corretto dopo la creazione: il template produce top-level statements, che l'`.editorconfig` segnala a `warning` (errore con `TreatWarningsAsErrors`).
- Chi preferisce il modello standard deve chiedere una deroga all'utente: la regola è MUST (`core.md` §0) e una soppressione richiede approvazione.
- Nessuna modifica a regole, `.editorconfig` o script: la decisione conferma lo stato attuale e lo documenta.
- I motivi sopra sono tecnici e da verificare sulla documentazione di ASP.NET Core della versione in uso (`core.md` §6.13) se la regola viene rivista.
