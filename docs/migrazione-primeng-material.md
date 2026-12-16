# Migrazione di un progetto da PrimeNG ad Angular Material

Guida per un progetto esistente su PrimeNG 21 e Angular 21. La migrazione si concorda con l'utente, non si avvia di iniziativa (`core.md` §6.12). Non è ancora stata provata su un progetto reale: nomi e versioni vengono dai pacchetti `primeng@21.1.10`, `@angular/material@21.2.14` e `22.3.3` e da `@angular/cdk@22.3.3`.

## Perché e entro quando

- PrimeNG dalla 22 non è open source. Le versioni *community* della 21 sono MIT (`LICENSE.md` dentro il pacchetto); le versioni con suffisso `-lts` hanno una licenza commerciale e non si usano.
- Fino alla rimozione, `primeicons` resta sulla 7 e `@primeuix/themes` sulla 2: dalla 8 e dalla 3 hanno la licenza PrimeUI, non open source. Blocca quelle major anche in Dependabot/Renovate.
- `primeng@21` richiede `@angular/core` 21: finché è installato, il progetto non passa ad Angular 22.
- Angular 21 è in LTS (sole correzioni critiche e di sicurezza) fino a giugno 2027: entro quella data la migrazione va conclusa.

## Ordine

Prima Material su Angular 21, poi l'aggiornamento ad Angular 22: così ogni problema ha una sola causa possibile.

### 0. Preparazione

1. Branch di lavoro e piano come issue padre, con **una sub-issue per area** dell'applicazione.
2. Inventario: import da `primeng/`, selettori `p-`, direttive `p…` (per esempio `pTooltip`, `pInputText`), classi `pi pi-`, servizi (`MessageService`, `ConfirmationService`, `DialogService`) e stili che puntano alle classi `p-`.
3. Build e test verdi **prima** di cominciare. I test che cercano classi `p-` si riscrivono per ruolo, etichetta o testo (`frontend-sicurezza-test.md` §10), così valgono prima e dopo.

### 1. Base di Material accanto a PrimeNG

1. `ng add @angular/material@21`. Poi togli da `index.html` i collegamenti a Google Fonts e i `preconnect` aggiunti dal comando, e servi i font dall'applicazione.
2. Tema con `mat.theme` in un solo file (`frontend.md` §4.1), con gli stessi chiaro e scuro di prima.
3. Icone Material Symbols servite dall'applicazione (per esempio il pacchetto npm `material-symbols`, Apache-2.0, da dichiarare come dipendenza). Material 21 usa di default la classe `material-icons`: imposta `MatIconRegistry.setDefaultFontSetClass('material-symbols-outlined', 'mat-ligature-font')`.
4. Servizi `*Intl` e formato delle date alimentati dal `TranslationService` (`frontend.md` §4.2).
5. Componenti condivisi in `shared/` e `core/`, ciascuno con i suoi test: tabella lato server con filtri e conversione della paginazione, dialogo di conferma, scheletro di caricamento, servizio di notifica su `MatSnackBar` (`frontend-angular.md` §2, «Gestione errori HTTP»).

### 2. Un'area alla volta

Ogni area è un passo del piano: si sostituiscono tutti i suoi componenti, si eseguono i controlli (sotto) e si attende l'ok. Finché le due librerie convivono, gli stili restano isolati e nessuna pagina ne mescola i temi.

### 3. Rimozione di PrimeNG

Solo quando l'inventario del punto 0 non trova più nulla: togli `primeng`, `primeicons`, `@primeuix/*` e gli altri pacchetti PrimeTek installati, `providePrimeNG`, temi e stili collegati, poi aggiorna il lock file. Se la CSP passava un nonce a PrimeNG, togli quella configurazione (`security-backend.md`, «Protezione dell'API»).

### 4. Angular 22

È un compito a sé, in un branch dedicato (`frontend-angular.md` §2, «Aggiornamenti di Angular»): `ng update @angular/core@22 @angular/cli@22 @angular/material@22`. Poi verifica il tema, le icone (Material 22 sceglie la classe predefinita in base ai font caricati) e ripeti i controlli.

## Corrispondenza dei componenti

| PrimeNG | Material o CDK | Note |
|---|---|---|
| `p-button` | `matButton`, `matIconButton` | |
| `p-table`, `p-paginator` | `mat-table`, `mat-paginator`, `matSort` | filtri non inclusi; `onLazyLoad` diventa gli eventi di paginazione e ordinamento; selezione con `SelectionModel` (`@angular/cdk/collections`) |
| `p-select`, `p-multiselect` | `mat-select` (con `multiple`) | |
| `p-autocomplete` | `mat-autocomplete` | |
| `pInputText`, `pTextarea`, `p-password` | `matInput` in `mat-form-field` | mostra/nascondi password da aggiungere |
| `p-inputnumber` | `matInput` | la formattazione dei numeri secondo la lingua si scrive nell'app |
| `p-checkbox`, `p-radiobutton`, `p-toggleswitch`, `p-slider` | `mat-checkbox`, `mat-radio-group`, `mat-slide-toggle`, `mat-slider` | |
| `p-selectbutton`, `p-togglebutton` | `mat-button-toggle` | |
| `p-datepicker` | `mat-datepicker`, `mat-date-range-input`, `mat-timepicker` | fuso orario: `frontend.md` §4.3 |
| `p-dialog`, `DialogService` | `MatDialog` | |
| `p-confirmdialog`, `ConfirmationService` | dialogo condiviso su `MatDialog` | |
| `p-drawer` | `mat-sidenav` | |
| `p-toast`, `MessageService` | servizio di notifica su `MatSnackBar` | un messaggio alla volta |
| `p-menu`, `p-tieredmenu` | `mat-menu` | |
| `p-contextmenu` | CDK menu (`cdkContextMenuTriggerFor`) | |
| `p-toolbar`, `p-menubar` | `mat-toolbar` con `mat-menu` | |
| `p-tabs` | `mat-tab-group`, `mat-tab-nav-bar` | |
| `p-stepper` | `mat-stepper` | |
| `p-accordion`, `p-panel` | `mat-expansion-panel` | |
| `p-card`, `p-divider`, `p-chip` | `mat-card`, `mat-divider`, `mat-chip` | |
| `p-badge`, `pTooltip` | `matBadge`, `matTooltip` | |
| `p-progressbar`, `p-progressspinner` | `mat-progress-bar`, `mat-progress-spinner` | |
| `p-tree` | `mat-tree` | |
| `p-listbox` | CDK listbox | senza stile |
| `p-orderlist`, `p-picklist` | CDK drag-drop con `mat-list` | da comporre; serve anche un'alternativa da tastiera (`frontend.md` §3) |
| `p-scroller` | CDK virtual scroll | |
| `pi pi-…` | `mat-icon` con Material Symbols | i nomi delle icone cambiano |

## Cosa Material non ha

Nessun equivalente diretto per upload di file, grafici, editor di testo ricco, tabella ad albero, selettore di colore, carosello e galleria; il ridimensionamento delle colonne esiste solo in `material-experimental`, da non usare in produzione. Per ciascuno che il progetto usa davvero si **chiede** prima di sostituirlo: libreria gratuita e permissiva, componente proprio sul CDK o rinuncia alla funzione. Vale anche per ogni altro componente che non è nella tabella.

## Controlli per ogni area

- Build senza warning, lint e test verdi.
- Flussi principali in E2E, con tema chiaro e scuro e con le due lingue.
- Paginazione, ordinamento e filtri: la richiesta all'API è identica a prima.
- Form: errori di validazione del client e del server visibili sul campo.
- Date: nessun giorno spostato con almeno due fusi orari.
- Accessibilità: axe e prova da tastiera (`frontend.md` §3).
- Responsive a 360, 768 e 1280 px; budget dei bundle rispettati.
- Licenze: finché `primeng` è installato il controllo automatico legge `SEE LICENSE IN LICENSE.md` e va verificato a mano; dopo la rimozione non deve restare.
