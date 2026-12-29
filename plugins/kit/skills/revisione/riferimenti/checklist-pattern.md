# Checklist di accessibilità per pattern

Usata dal tema `accessibilita-ui`. Vale per i **componenti propri**, compresi i wrapper di Angular Material e MudBlazor. Di un componente di libreria usato così com'è si controlla solo l'uso: nome accessibile, etichette, focus.

Ruoli, stati e tasti vengono dall'ARIA Authoring Practices Guide (APG), che è una **guida**: uno scostamento non è da solo una violazione WCAG. Il comportamento si verifica sulla pagina (tastiera e lettore di schermo) o con un test (Playwright, Testing Library, bUnit); dal solo codice una voce può restare «non verificata».

| Pattern | Ruoli e stati attesi | Tasti e focus |
|---|---|---|
| Dialog modale | `dialog`, `aria-modal="true"`, nome da `aria-labelledby` o `aria-label` | il focus entra, `Tab` e `Shift+Tab` restano dentro, `Esc` chiude, il focus torna a chi l'ha aperto |
| Menu a tendina | pulsante con `aria-haspopup` e `aria-expanded`; contenitore `menu` con voci `menuitem` | `Invio` e `Spazio` aprono sulla prima voce, frecce tra le voci, `Esc` chiude e torna al pulsante |
| Tab | `tablist`, `tab` (`aria-selected`, `aria-controls`), `tabpanel` (`aria-labelledby`); `aria-orientation` se verticali | `Tab` entra sulla scheda attiva e passa al pannello; frecce tra le schede; `Invio` o `Spazio` se l'attivazione è manuale |
| Tooltip (pattern APG ancora in lavorazione) | `tooltip`, collegato al controllo con `aria-describedby` | compare anche con il focus, `Esc` lo chiude |
| Combobox / autocomplete | `combobox` con `aria-expanded`, `aria-controls`, `aria-autocomplete`; popup `listbox`, `grid`, `tree` o `dialog`; `aria-activedescendant` se il focus resta nel campo | freccia giù apre o entra nel popup, `Invio` accetta, `Esc` chiude |
| Disclosure / accordion | `button` con `aria-expanded` (e `aria-controls`); nell'accordion il pulsante sta in un'intestazione di livello corretto | `Invio` e `Spazio` aprono e chiudono |
| Switch | `switch` con `aria-checked`, o checkbox nativa; l'etichetta non cambia con lo stato | `Spazio` commuta |
| Messaggi di stato (toast) | `status` per gli esiti, `alert` per ciò che è urgente; la regione live esiste prima del messaggio | il messaggio non prende il focus; se contiene un'azione, resta raggiungibile e non scade da solo |
| Tabella ordinabile | tabella nativa, intestazioni `th`, ordinamento con un `button` nell'intestazione e `aria-sort` sulla colonna ordinata | nessun tasto speciale: `Tab` tra i controlli |
| Griglia interattiva | `grid` con `row`, `columnheader`, `gridcell`; solo se le celle si percorrono o si modificano | una sola fermata di `Tab`, frecce tra le celle, `Home` ed `End`, `Ctrl+Home` e `Ctrl+End` |
| Cambio di rotta (SPA) | titolo della pagina aggiornato e descrittivo (WCAG 2.4.2); non è un pattern APG | il focus va al titolo o al contenuto principale, in un ordine coerente (WCAG 2.4.3) |

Selettore di data, listbox e riepilogo degli errori di un form non sono ancora in elenco: si aggiungono quando servono. Finché mancano li copre il tema `accessibilita-ui` con i controlli generali, verificati a tastiera e con un lettore di schermo.
