// Controlli del comando /kit:diagnosi: raccolgono in un colpo solo i dati che servono a capire perché
// un hook non scatta o una skill si ferma. Sola lettura: nessun file scritto, nessun comando che modifichi
// qualcosa. Ogni controllo è isolato e non lancia eccezioni verso il chiamante.

import { execFileSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { riconosciutoDalKit, sincronizzazioneAttiva } from "./avvio.mjs";
import { fileRegistro, riassuntoBlocchi } from "./blocchi.mjs";
import { soloAvvisi, sospesoDaAmbiente, sospesoDaConfigurazione } from "./interruttore.mjs";
import { EXTRA, MANIFEST, RULES } from "./layout.mjs";
import { pluginRoot, pluginVersion } from "./plugin-version.mjs";
import { projectKey } from "./rules.mjs";
import { configFile, readConfig } from "./sito.mjs";
import { compareVersions, ruleVersion, templateDir, templateOrigine } from "./template.mjs";
import { SOGLIE, stimaToken } from "./misura.mjs";
import { kitRoot, projectProfile } from "./text.mjs";

/** Riga della GitHub CLI nel CLAUDE.md: stessa espressione di guard-commands.mjs (un test le tiene allineate). */
export const GH_LINE = /^- \*\*GitHub CLI \(gh\) installata:\*\* (s[ìi]|no)(?: \(\d{4}-\d{2}-\d{2}\))?\s*$/im;
const GH_LINE_ANY = /GitHub CLI \(gh\) installata/i;
const GH_PROJECT_LINE = /^- \*\*GitHub Project del repository:\*\* (s[ìi]|no)(?=\s|$)/im;

export const OK = "OK";
export const INFO = "INFO";
export const AVVISO = "AVVISO";
export const ERRORE = "ERRORE";

const riga = (stato, voce, testo) => ({ stato, voce, testo });

/** Stato della GitHub CLI sul PC: presente e autenticata. Sola lettura (`gh auth status`). */
export function ghDalSistema() {
  try {
    execFileSync("gh", ["auth", "status"], { stdio: "pipe", timeout: 15000 });
    return { presente: true, autenticata: true };
  } catch (error) {
    if (error?.code === "ENOENT") return { presente: false, autenticata: false };
    return { presente: true, autenticata: false };
  }
}

function controlloNode() {
  return riga(INFO, "Node.js", `${process.version} (gli hook sono script Node lanciati con il comando «node»)`);
}

/** Interruttore degli hook (lib/interruttore.mjs): variabile KIT_HOOKS o "hooks": "off" nella voce del progetto. */
function controlloInterruttore(cwd) {
  const motivi = [];
  if (sospesoDaAmbiente()) motivi.push(`variabile d'ambiente KIT_HOOKS=${process.env.KIT_HOOKS}`);
  try {
    if (sospesoDaConfigurazione(cwd)) motivi.push(`\"hooks\": \"off\" nella voce del progetto di ${configFile()}`);
  } catch {
    // configurazione illeggibile: vale come non sospesi
  }
  if (!motivi.length && soloAvvisi(cwd)) {
    return riga(AVVISO, "Hook del kit", "in modalità SOLO AVVISI (KIT_HOOKS=avvisi o \"hooks\": \"avvisi\" nella voce del progetto): i divieti non bloccano, Claude li riceve come avvisi. Per riattivare i blocchi: togli la variabile o la voce");
  }
  return motivi.length
    ? riga(AVVISO, "Hook del kit", `SOSPESI (${motivi.join("; ")}): nessun blocco, avviso o promemoria è attivo, e i divieti restano solo regole scritte. Per riattivarli: togli la variabile o la voce`)
    : riga(OK, "Hook del kit", "attivi (interruttore KIT_HOOKS non impostato)");
}

function controlloPlugin(root) {
  let versione = null;
  try {
    versione = pluginVersion(root);
  } catch {
    versione = null;
  }
  return versione
    ? riga(OK, "Plugin kit", `versione ${versione} (${root})`)
    : riga(AVVISO, "Plugin kit", `versione non leggibile in ${root}/.claude-plugin/plugin.json`);
}

/** Registro dei blocchi (lib/blocchi.mjs): quanti negli ultimi sette giorni e i più frequenti. */
function controlloBlocchi() {
  const r = riassuntoBlocchi({ giorni: 7 });
  if (r.totale === 0) return riga(INFO, "Blocchi degli hook", `nessuno negli ultimi ${r.giorni} giorni (registro: ${fileRegistro()})`);
  const primi = r.perRegola.slice(0, 5).map(([chiave, n]) => `${chiave} ×${n}`).join(", ");
  return riga(INFO, "Blocchi degli hook", `${r.totale} negli ultimi ${r.giorni} giorni; più frequenti: ${primi} (registro: ${fileRegistro()}, senza il contenuto dei comandi)`);
}

/** Righe sul template e sul confronto di versione del plugin; `template` è il percorso o "". */
function controlliTemplate(template, installata) {
  if (template && templateOrigine() === "incluso") {
    const valido = existsSync(path.join(template, MANIFEST));
    return [
      valido
        ? riga(OK, "Template", `incluso nel plugin (${template}): KIT_CONFIG_TEMPLATE_DIR non serve; per usare una copia del repository impostala`)
        : riga(ERRORE, "Template", `la copia inclusa nel plugin (${template}) non contiene ${MANIFEST}: reinstalla il plugin`),
    ];
  }
  if (!template) {
    return [riga(AVVISO, "KIT_CONFIG_TEMPLATE_DIR", "non impostata e il plugin non porta un template incluso: /kit:regole, /kit:avvia-progetto, la sincronizzazione e gli avvisi di versione non possono leggere il template (docs/installazione.md del template, «Cartella del template»)")];
  }
  if (!existsSync(template)) {
    return [riga(ERRORE, "KIT_CONFIG_TEMPLATE_DIR", `impostata su «${template}», che non esiste`)];
  }
  const righe = [];
  const manifest = existsSync(path.join(template, MANIFEST));
  righe.push(
    manifest
      ? riga(OK, "KIT_CONFIG_TEMPLATE_DIR", template)
      : riga(ERRORE, "KIT_CONFIG_TEMPLATE_DIR", `«${template}» non sembra il template: manca ${MANIFEST}`),
  );
  let ultima = null;
  try {
    ultima = pluginVersion(path.join(template, "plugins", "kit"));
  } catch {
    ultima = null;
  }
  if (installata && ultima) {
    const confronto = compareVersions(ultima, installata);
    righe.push(
      confronto > 0
        ? riga(AVVISO, "Versione del plugin", `installato ${installata}, il template ha ${ultima}: /plugin marketplace update claude-config, /plugin update kit@claude-config, /reload-plugins`)
        : confronto < 0
          ? riga(INFO, "Versione del plugin", `installato ${installata}, più recente del template (${ultima})`)
          : riga(OK, "Versione del plugin", `${installata}, uguale a quella del template`),
    );
  }
  return righe;
}

/**
 * Peso delle regole del progetto rispetto alle soglie del kit (`lib/misura.mjs`, calcolate sul caso più pesante del profilo:
 * fullstack con sicurezza estesa). I token sono una stima (caratteri / 4). Sopra soglia è un avviso: per il resto il progetto
 * ha regole proprie o moduli in più, e conviene spostarne qualcuno in .claude/rules-optional.
 */
export function controlloPeso(caratteri, profilo) {
  const sogliaSempre = SOGLIE.sempre[profilo] ?? SOGLIE.sempre.strutturato;
  const testo = `sempre in contesto ${caratteri.sempre} caratteri (~${stimaToken(caratteri.sempre)} token, soglia del profilo ${profilo}: ${sogliaSempre}); sui file corrispondenti ${caratteri.conPaths} (~${stimaToken(caratteri.conPaths)} token, soglia ${SOGLIE.conPaths})`;
  const sopra = [];
  if (caratteri.sempre > sogliaSempre) sopra.push("le regole sempre caricate");
  if (caratteri.conPaths > SOGLIE.conPaths) sopra.push("quelle con paths");
  return sopra.length
    ? riga(AVVISO, "Peso delle regole", `${testo}: superata la soglia per ${sopra.join(" e ")}. più regole si caricano, meno contesto resta al lavoro: sposta i moduli che non servono in .claude/rules-optional o accorcia le regole proprie`)
    : riga(OK, "Peso delle regole", testo);
}

/** Elenco dei moduli di .claude/rules: sempre in contesto (senza `paths:`) e caricati sui file (con `paths:`). */
function moduli(root) {
  const dir = path.join(root, RULES);
  const sempre = [];
  const conPaths = [];
  const caratteri = { sempre: 0, conPaths: 0 };
  for (const nome of existsSync(dir) ? readdirSync(dir).sort() : []) {
    if (!nome.endsWith(".md")) continue;
    let testo = "";
    try {
      testo = readFileSync(path.join(dir, nome), "utf8");
    } catch {
      continue;
    }
    const frontmatter = /^---\r?\n([\s\S]*?)\r?\n---/.exec(testo);
    const conPath = Boolean(frontmatter && /^paths:/m.test(frontmatter[1]));
    (conPath ? conPaths : sempre).push(nome.replace(/\.md$/, ""));
    caratteri[conPath ? "conPaths" : "sempre"] += testo.replace(/\r\n/g, "\n").length;
  }
  const extraDir = path.join(root, EXTRA);
  const opzionali = existsSync(extraDir) ? readdirSync(extraDir).filter((n) => n.endsWith(".md")).length : 0;
  return { sempre, conPaths, opzionali, caratteri };
}

function controlliProgetto(cwd, template) {
  const root = kitRoot(cwd);
  if (!root) {
    return {
      root: null,
      righe: [riga(INFO, "Progetto", `${path.resolve(cwd)} non usa le regole del kit (manca .claude/rules/core.md): gli hook di scrittura, di qualità e di fine risposta non scattano`)],
    };
  }
  const righe = [riga(OK, "Progetto", `${root} usa le regole del kit`)];
  righe.push(
    riconosciutoDalKit(root)
      ? riga(OK, "Profilo", projectProfile(root))
      : riga(AVVISO, "Profilo", "il CLAUDE.md non ha una riga «Profilo» valida: vale `strutturato` e la sincronizzazione non riconosce il progetto"),
  );
  const m = moduli(root);
  righe.push(
    riga(
      INFO,
      "Moduli caricati",
      `${m.sempre.length + m.conPaths.length} in .claude/rules; sempre in contesto: ${m.sempre.join(", ") || "nessuno"}; sui file corrispondenti (paths): ${m.conPaths.join(", ") || "nessuno"}; ${m.opzionali} in .claude/rules-optional (non caricati)`,
    ),
  );
  righe.push(controlloPeso(m.caratteri, projectProfile(root)));
  if (template && existsSync(path.join(template, RULES, "core.md"))) {
    const nostra = ruleVersion(path.join(root, RULES, "core.md"));
    const loro = ruleVersion(path.join(template, RULES, "core.md"));
    if (nostra && loro) {
      const confronto = compareVersions(loro, nostra);
      righe.push(
        confronto > 0
          ? riga(AVVISO, "Regole del progetto", `core.md v${nostra}, il template ha la v${loro}: /kit:regole le aggiorna`)
          : riga(OK, "Regole del progetto", `core.md v${nostra}${confronto < 0 ? ` (più recente del template, v${loro})` : ", uguale al template"}`),
      );
    }
  }
  return { root, righe };
}

/** Righe su gh: riga del CLAUDE.md, installazione e autenticazione sul PC, e la loro coerenza. */
function controlliGh(root, gh) {
  let testo = "";
  try {
    testo = root ? readFileSync(path.join(root, "CLAUDE.md"), "utf8") : "";
  } catch {
    testo = "";
  }
  const match = GH_LINE.exec(testo);
  const dichiarata = match ? (/^s/i.test(match[1]) ? "si" : "no") : GH_LINE_ANY.test(testo) ? "malformata" : "assente";
  const sistema = gh();
  const righe = [];
  righe.push(
    sistema.autenticata
      ? riga(OK, "GitHub CLI sul PC", "installata e autenticata (gh auth status)")
      : sistema.presente
        ? riga(AVVISO, "GitHub CLI sul PC", "installata ma non autenticata: gh auth login (a cura dell'utente)")
        : riga(INFO, "GitHub CLI sul PC", "non trovata nel PATH"),
  );
  if (!root) return righe;
  if (dichiarata === "si") {
    righe.push(
      sistema.autenticata
        ? riga(OK, "Riga gh nel CLAUDE.md", "«sì»: issue, PR e rilasci passano da gh")
        : riga(ERRORE, "Riga gh nel CLAUDE.md", "dice «sì» ma gh non è utilizzabile su questo PC: le operazioni gh falliranno"),
    );
  } else if (dichiarata === "no") {
    righe.push(
      riga(INFO, "Riga gh nel CLAUDE.md", `«no»: le operazioni gh che scrivono sono bloccate e il piano va in .claude/piano-locale.md${sistema.autenticata ? " (gh invece è utilizzabile: si può cambiare in «sì»)" : ""}`),
    );
  } else if (dichiarata === "malformata") {
    righe.push(riga(AVVISO, "Riga gh nel CLAUDE.md", "presente ma con formato non valido: vale come «no» (formato: «- **GitHub CLI (gh) installata:** sì (AAAA-MM-GG)»)"));
  } else {
    righe.push(riga(AVVISO, "Riga gh nel CLAUDE.md", "assente: le operazioni gh che scrivono sono bloccate (fail closed); alla prima operazione Claude pone la domanda e scrive la riga"));
  }
  const progetto = GH_PROJECT_LINE.exec(testo);
  righe.push(riga(INFO, "Riga GitHub Project nel CLAUDE.md", progetto ? `«${/^s/i.test(progetto[1]) ? "sì" : "no"}»` : "assente (nessun collegamento al Project)"));
  return righe;
}

/** Righe sulla voce del progetto in ~/.claude/kit-progetti.json. */
function controlliConfig(root, template) {
  const file = configFile();
  if (!root) return [riga(INFO, "kit-progetti.json", `${file}: ${existsSync(file) ? "presente" : "assente"}`)];
  const config = readConfig();
  const voce = config[projectKey(root)];
  if (!voce || typeof voce !== "object") {
    return [riga(INFO, "Voce del progetto", `nessuna voce per ${projectKey(root)} in ${file}: sincronizzazione spenta, priorità spenta, domanda sulla wiki ancora da porre`)];
  }
  const righe = [];
  const sync = sincronizzazioneAttiva(config, root);
  righe.push(
    sync && !template
      ? riga(ERRORE, "Sincronizzazione", "attiva per il progetto ma KIT_CONFIG_TEMPLATE_DIR non è impostata: all'avvio non parte")
      : riga(INFO, "Sincronizzazione", sync ? "attiva: le regole si allineano all'ultimo tag del template a ogni avvio o ripresa" : "spenta (default): si usa /kit:regole"),
  );
  righe.push(riga(INFO, "Priorità", voce.priorita === true ? "attiva (P1, P2, P3 in /kit:buongiorno)" : "spenta"));
  const sito = voce.sito;
  if (sito && sito.esiste === true) {
    righe.push(
      sito.percorso && existsSync(sito.percorso)
        ? riga(OK, "Sito di documentazione", sito.percorso)
        : riga(AVVISO, "Sito di documentazione", `dichiarato ma la cartella «${sito.percorso ?? ""}» non esiste`),
    );
  } else if (sito && sito.esiste === false) {
    righe.push(riga(INFO, "Sito di documentazione", sito.chiesto ? "nessuno (domanda già posta)" : "nessuno, ma la domanda non è ancora stata posta"));
  } else {
    righe.push(riga(INFO, "Sito di documentazione", "voce assente: la domanda sulla wiki verrà posta"));
  }
  return righe;
}

/**
 * Esegue tutti i controlli. `gh` è la funzione che legge lo stato della GitHub CLI (si sostituisce nei test).
 * Ritorna l'elenco delle righe nell'ordine in cui vanno mostrate.
 */
export function diagnosi({ cwd = process.cwd(), gh = ghDalSistema } = {}) {
  const righe = [controlloNode(), controlloInterruttore(cwd)];
  const radicePlugin = pluginRoot();
  righe.push(controlloPlugin(radicePlugin));
  const template = templateDir();
  let installata = null;
  try {
    installata = pluginVersion(radicePlugin);
  } catch {
    installata = null;
  }
  righe.push(...controlliTemplate(template, installata));
  const progetto = controlliProgetto(cwd, template);
  righe.push(...progetto.righe);
  righe.push(...controlliGh(progetto.root, gh));
  righe.push(...controlliConfig(progetto.root, template));
  righe.push(controlloBlocchi());
  return righe;
}

/** Testo finale: una riga per controllo e il riepilogo con il numero di errori e di avvisi. */
export function formatta(righe) {
  const conta = (stato) => righe.filter((r) => r.stato === stato).length;
  const corpo = righe.map((r) => `[${r.stato}] ${r.voce}: ${r.testo}`);
  const errori = conta(ERRORE);
  const avvisi = conta(AVVISO);
  return [
    "Diagnosi del kit (sola lettura)",
    ...corpo,
    `Esito: ${errori} ${errori === 1 ? "errore" : "errori"}, ${avvisi} ${avvisi === 1 ? "avviso" : "avvisi"}.`,
  ].join("\n");
}
