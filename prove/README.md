# Progetto di prova con difetti noti

Serve a provare i temi di `/kit:revisione` (`performance-backend`, `contratto`, `audit-blazor`) e le modifiche successive. **Il codice in `app/` è sbagliato di proposito: non è un esempio da copiare.** Non correggerlo senza aggiornare `attesi.json`.

- `app/`: API .NET 10 e app Blazor Server, senza pacchetti NuGet. Si compila con `dotnet build app/Prova.slnx` (SDK 10).
- `attesi.json`: dieci difetti per tema. Sta fuori da `app/` perché il tema in prova non deve leggerlo.

## Come si prova un tema

1. In una sessione nuova lancia `/kit:revisione <tema> prove/app`.
2. Confronta l'esito con `attesi.json`. Un difetto è trovato se il rilievo indica il punto e il problema. Un rilievo vero ma non in elenco non è un falso positivo; lo è un rilievo sbagliato.
3. Annota nel `CHANGELOG.md`: difetti trovati, falsi positivi, token, durata.

**Soglia:** almeno 8 difetti su 10 e al massimo 2 falsi positivi. Sotto soglia il tema si corregge prima del rilascio.

`plugins/kit/tests/prove.test.mjs` controlla che ogni difetto in elenco sia ancora nel codice.
