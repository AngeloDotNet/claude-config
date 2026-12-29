#!/usr/bin/env node
// Hook PreToolUse su Write, Edit, MultiEdit e NotebookEdit: unisce due controlli bloccanti (exit 2, motivo su stderr).
// I messaggi restano quelli dei singoli controlli, con il loro nome logico: guard-secrets e guard-patterns.
// - guard-secrets (security.md «Dati e Segreti», qualita.md §0b): blocca la scrittura di segreti reali.
//   appsettings*.json: valori reali in chiavi come Password, Secret, Token, ApiKey, Key (es. Jwt:Key) o
//   password in una stringa di connessione; docker-compose*/compose* (.yml e .yaml) e Dockerfile: password o chiavi in chiaro;
//   qualunque file: chiavi private PEM, chiavi AWS (AKIA…), token GitHub, Slack, Stripe di produzione e npm,
//   AccountKey, token JWT completi (esclusi i .md) (lib/secrets.mjs).
//   Una chiave conta come segreto se la parola sensibile è in fondo al nome (Password, ClientSecret, SigningKey;
//   non TokenLifetime o PasswordMinLength). Un segnaposto è valido solo se il valore intero ha una forma nota
//   (vedi PLACEHOLDER_FULL); ${VAR:-predefinito} vale come segnaposto solo se il predefinito è vuoto o un segnaposto.
// - guard-patterns (core.md §6, punto 23): blocca i pattern che le regole vietano senza eccezioni.
//   Una deroga legittima si dichiara nel codice, sulla stessa riga o su quella sopra:
//   `kit-allow: <id> — <motivo>`. Con Edit vale anche la riga del file sopra il testo modificato. Nei file di codice
//   i commenti non contano; catch vuoto e SQL raw si cercano anche su più righe. Attivo solo nei progetti con
//   .claude/rules/core.md, anche da una loro sottocartella (lib/text.mjs). Nei .razor valgono le regole del C#;
//   il testo tra due tag sulle righe di markup non conta. Limite: non si vedono le lambda asincrone assegnate a un
//   Action (blazor.md §2), che richiederebbero un analyzer.
// - interruttore degli hook (lib/autoprotezione.mjs): solo l'utente spegne gli hook del kit.
// Ogni controllo è isolato: un errore interno in uno non disattiva l'altro. Fail-open: input
// illeggibile -> nessun blocco.
//
// Registrato in hooks/hooks.json del plugin `kit`. Richiede Node.js.

import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { scritturaInterruttore } from "./lib/autoprotezione.mjs";
import { strongSecretFindings } from "./lib/secrets.mjs";
import { isWaived, projectUsesKit, writtenText } from "./lib/text.mjs";

// --- guard-secrets ---

/**
 * Nome di chiave che contiene un segreto: la parola sensibile è in fondo all'ultimo segmento del nome
 * (Password, DbPassword, ClientSecret, AccessToken, ApiKey, SigningKey, API_KEY). Non lo sono TokenLifetime,
 * PasswordMinLength o Monkey: la parola sensibile non è in fondo, o "key" non è una parola a sé.
 */
function isSecretKeyName(name) {
  const last = name.split(/[:.]/).pop();
  return /(password|passwd|pwd|secret|token|apikey|api_key)$/i.test(last) || /(^|_)key$/i.test(last) || /(^|[a-z0-9])Key$/.test(last);
}
// Il valore deve corrispondere per intero: un segreto reale che contiene "example" non passa.
const PLACEHOLDER_FULL =
  /^(change[-_]?me[\w-]*|placeholder[\w-]*|replace[\w-]*|your[-_ ][\w -]*|example|\$\{[^}]*\}|\$\{?\w+\}?|%\w+%|<[^>]*>|\*+|x+)$/i;
const DOCKER_SECRET_ASSIGN = /([A-Za-z_][\w.]*(?:PASSWORD|PASSWD|PWD|SECRET|TOKEN|APIKEY|API_KEY|_KEY))\s*[:=]\s*["']?(\$\{[^}]*\}|[^\s"',}#]+)/gi;

/** Valore vuoto o segnaposto (corrispondenza intera): non è un segreto reale. */
function isPlaceholder(value) {
  const v = value.trim();
  // ${VAR:-predefinito} o ${VAR-predefinito}: conta il predefinito, che finisce nel file come valore reale.
  const withDefault = /^\$\{\w+:?-(.*)\}$/.exec(v);
  if (withDefault) return isPlaceholder(withDefault[1]);
  return v === "" || PLACEHOLDER_FULL.test(v);
}

/** Motivi per cui il testo scritto nel file contiene segreti reali (lista vuota = nessun problema). */
function secretFindings(file, text) {
  const reasons = [];
  const base = path.basename(file);

  if (/^appsettings(\.[\w.-]+)?\.json$/i.test(base)) {
    for (const m of text.matchAll(/"([^"]*)"\s*:\s*"((?:[^"\\]|\\.)*)"/g)) {
      const [, name, value] = m;
      if (isSecretKeyName(name) && !isPlaceholder(value)) reasons.push(`valore reale nella chiave "${name}"`);
    }
    for (const m of text.matchAll(/(?:password|pwd)\s*=\s*([^;"]*)/gi)) {
      if (!isPlaceholder(m[1])) reasons.push("password reale in una stringa di connessione");
    }
  }

  if (/^(docker-compose|compose)([.\w-]*)\.ya?ml$/i.test(base) || /^Dockerfile/i.test(base)) {
    for (const m of text.matchAll(DOCKER_SECRET_ASSIGN)) {
      if (!isPlaceholder(m[2])) reasons.push(`valore in chiaro per "${m[1]}"`);
    }
  }

  reasons.push(...strongSecretFindings(text, { withJwt: !/\.md$/i.test(base) }));

  return reasons;
}

// --- guard-patterns ---

const TEST_FILE = /(\.(spec|test)\.(ts|tsx|js)|Tests?\.cs|IntegrationTests[\\/][^\n]*\.cs)$/i;

const RULES = [
  {
    id: "skip",
    files: TEST_FILE,
    // fit( e .only( solo come funzioni di test: non fitAddon.fit() né Object.only().
    re: /\[(?:Fact|Theory)\s*\(\s*Skip\b|\[Ignore\b|\b(?:it|test|describe|context)\.(?:skip|only)\s*\(|(?<![.\w$])(?:xit|xdescribe|fit|fdescribe)\s*\(/,
    why: "test saltato o isolato (qualita.md §4: mai skip, Ignore o soglie abbassate)",
  },
  {
    id: "angular-legacy",
    files: /\.(ts|html)$/i,
    re: /@NgModule\b|\*ngIf\b|\*ngFor\b|\*ngSwitch\b|APP_INITIALIZER|HTTP_INTERCEPTORS/,
    why: "codice Angular legacy (core.md §6.1: niente NgModule, *ngIf/*ngFor, APP_INITIALIZER, interceptor a classe)",
  },
  {
    id: "libreria-vietata",
    files: /(package\.json|\.csproj|\.props)$/i,
    re: /"(jest|karma|jasmine|jasmine-core|@types\/jest|@types\/jasmine|karma-[\w-]+|jest-[\w-]+)"\s*:|<Package(?:Reference|Version)[^>]*\bInclude="(MediatR|AutoMapper)[^"]*"/i,
    why: "libreria vietata (core.md §2 e §6.2: niente MediatR, AutoMapper, Jest, Karma, Jasmine)",
  },
  {
    id: "inmemory",
    files: /\.(cs|razor)$/i,
    re: /UseInMemoryDatabase\s*\(/,
    why: "EF Core InMemory (backend-architecture.md §2c: mai; si usa il database di prova)",
  },
  {
    id: "api-vietata",
    files: /\.(cs|razor|ts|js)$/i,
    // eval( come funzione globale: non page.$eval( né metodo di un oggetto.
    re: /AllowAnyOrigin\s*\(|BinaryFormatter|\bMD5\.Create\s*\(|\bSHA1\.Create\s*\(|\bMD5CryptoServiceProvider\b|\bSHA1Managed\b|(?<![.\w$])eval\s*\(/,
    why: "API vietata (security-backend.md: CORS con AllowAnyOrigin, deserializzazione con BinaryFormatter, hash MD5/SHA1, eval)",
  },
  {
    id: "sql-interpolato",
    files: /\.(cs|razor)$/i,
    // Anche Async, l'interpolazione su più righe ($@"", @$"", $""") e la concatenazione con +.
    re: /\b(?:FromSql|ExecuteSql)Raw(?:Async)?\s*\(\s*(?:\$@?"|@\$"|"(?:[^"\\\n]|\\.)*"\s*\+)/,
    multiline: true,
    why: "SQL costruito con interpolazione o concatenazione (security-backend.md: query parametrizzate, mai input concatenato)",
  },
  {
    id: "npm-install",
    files: /(^|[\\/])Dockerfile[^\\/]*$/i,
    re: /\bnpm\s+(?:install|i)\b|\bnpm\s+ci\b(?![^\n]*--ignore-scripts)/,
    why: "installazione npm non conforme (security-avanzata.md, Supply chain: npm ci --ignore-scripts)",
  },
  {
    id: "tls-disattivato",
    files: /(^|[\\/])appsettings[^\\/]*\.json$/i,
    re: /TrustServerCertificate\s*=\s*true|SslMode\s*=\s*(?:Disable|Prefer|Allow)\b|Encrypt\s*=\s*(?:false|no)\b/i,
    why: "connessione al database senza cifratura o senza verifica del certificato (security-avanzata.md, Database, rotazione e dati personali)",
  },
  {
    id: "catch-vuoto",
    files: /\.(cs|razor)$/i,
    // Anche in stile Allman: catch (X e)⏎{⏎}.
    re: /\bcatch\s*(?:\([^)]*\))?\s*\{\s*\}/,
    multiline: true,
    why: "catch vuoto che ingoia l'errore (backend-app.md §4: nessun try/catch che ingoia un'eccezione senza motivo e senza log)",
  },
  {
    id: "async-void",
    files: /\.razor(\.cs)?$/i,
    // Solo una dichiarazione di metodo: la frase «async void» in un testo non conta.
    re: /\basync\s+void\s+[\w.]+\s*(?:<[^>]*>)?\s*\(/,
    multiline: true,
    why: "async void in un componente (blazor.md §2: si usa async Task; un evento che impone void richiede la deroga e un try/catch)",
  },
];

const CODE_FILE = /\.(cs|ts|tsx|js|mjs)$/i;

/**
 * Riga di codice senza i commenti: righe di solo commento (//, /*, *) vuote, e il testo dopo // tolto (non dopo
 * ":" come in https://). Così una regola non scatta su un commento che nomina il pattern vietato.
 */
function codeOnly(file, line) {
  if (!CODE_FILE.test(file)) return line;
  if (/^\s*(\/\/|\/\*|\*)/.test(line)) return "";
  return line.replace(/(^|[^:])\/\/.*$/, "$1");
}

/**
 * Righe di un .razor senza commenti Razor e C# e senza il testo tra due tag sulle righe di markup: così un nome
 * citato come testo non blocca. Le espressioni (@...) e gli attributi restano. Il numero di righe non cambia.
 */
function razorCodeLines(text) {
  return text
    .replace(/@\*[\s\S]*?\*@/g, (comment) => comment.replace(/[^\n]/g, ""))
    .split("\n")
    .map((line) => (/^\s*</.test(line) ? line.replace(/>[^<>@{}]*</g, "><") : line))
    .map((line) => codeOnly("componente.cs", line));
}

/**
 * Violazioni per il file e il testo scritti (lista vuota = nulla da bloccare). `above` è il testo del file prima
 * del punto modificato (solo con Edit): la sua ultima riga, unita all'inizio della prima riga modificata, vale
 * per la deroga kit-allow ma non per la ricerca del pattern.
 */
function violations(file, text, above = null) {
  const lines = text.split("\n");
  const code = /\.razor$/i.test(file) ? razorCodeLines(text) : lines.map((line) => codeOnly(file, line));
  let waiverLines = lines;
  let offset = 0;
  if (above !== null) {
    const before = above.split("\n");
    const partial = before.pop(); // inizio della riga in cui comincia la modifica
    waiverLines = [before.pop() ?? "", partial + lines[0], ...lines.slice(1)];
    offset = 1;
  }
  const waived = (i, id) => isWaived(waiverLines, i + offset, id);
  const out = [];
  for (const rule of RULES) {
    if (!rule.files.test(file)) continue;
    let index = -1;
    if (rule.multiline) {
      const joined = code.join("\n");
      const re = new RegExp(rule.re.source, rule.re.flags.includes("g") ? rule.re.flags : rule.re.flags + "g");
      for (const m of joined.matchAll(re)) {
        const at = joined.slice(0, m.index).split("\n").length - 1;
        if (!waived(at, rule.id)) {
          index = at;
          break;
        }
      }
    } else {
      index = code.findIndex((line, i) => rule.re.test(line) && !waived(i, rule.id));
    }
    if (index >= 0) out.push({ id: rule.id, why: rule.why, line: index + 1 });
  }
  return out;
}

/** Con Edit, il testo del file prima di old_string (per leggere la deroga sulla riga sopra); null se non leggibile. */
function textAbove(input, file) {
  const oldString = input?.tool_input?.old_string;
  if (typeof oldString !== "string" || !oldString || !existsSync(file)) return null;
  const content = readFileSync(file, "utf8");
  const at = content.indexOf(oldString);
  return at < 0 ? null : content.slice(0, at);
}

// --- ingresso ---

/** Regole che hanno bloccato l'ultima scrittura («segreto» o l'id di guard-patterns), per il registro dei blocchi. */
const blockedRules = [];

/** Messaggi di blocco, uno per controllo che ha trovato qualcosa (lista vuota = nessun blocco). */
function blockingMessages(input, file) {
  const messages = [];
  const text = writtenText(input.tool_input);
  const cwd = typeof input?.cwd === "string" && input.cwd ? input.cwd : process.cwd();

  try {
    const reasons = secretFindings(file, text);
    if (reasons.length) {
      blockedRules.push("segreto");
      messages.push(
        `Bloccato dall'hook guard-secrets in ${path.basename(file)}: ${reasons.join("; ")}. ` +
          "Usa un segnaposto (CHANGE-ME-…, ${VAR}); il valore reale va in variabili d'ambiente o secrets ed è elencato in " +
          ".env.example (security.md, «Dati e Segreti»)."
      );
    }
  } catch {
    // controllo isolato: un errore qui non disattiva guard-patterns
  }

  try {
    const reason = scritturaInterruttore(file, input.tool_input, cwd);
    if (reason) {
      blockedRules.push("interruttore-hook");
      messages.push(`Bloccato dall'hook guard-write in ${path.basename(file)}: ${reason}. Se serve, chiedi all'utente di modificarlo a mano.`);
    }
  } catch {
    // controllo isolato
  }

  try {
    if (projectUsesKit(cwd)) {
      let above = null;
      try {
        above = textAbove(input, path.resolve(cwd, file));
      } catch {
        // file non leggibile: si controlla solo il nuovo testo
      }
      const found = violations(file, text, above);
      if (found.length) {
        for (const v of found) blockedRules.push(v.id);
        const msg = found
          .map((v) => `regola "${v.id}" (riga ${v.line}): ${v.why}. Se è un'eccezione legittima, scrivi sulla stessa riga o su quella sopra: kit-allow: ${v.id} — <motivo>`)
          .join("; ");
        messages.push(`Bloccato dall'hook guard-patterns in ${path.basename(file)}: ${msg}.`);
      }
    }
  } catch {
    // controllo isolato
  }

  return messages;
}

import { registraBlocco } from "./lib/blocchi.mjs";
import { concludi, esitoPrevisto } from "./lib/esito.mjs";
import { hooksSospesiDa } from "./lib/interruttore.mjs";

let raw = "";
process.stdin.setEncoding("utf8");
process.stdin.on("data", (chunk) => (raw += chunk));
process.stdin.on("end", () => {
  if (hooksSospesiDa(raw)) process.exit(0); // KIT_HOOKS=off: hook sospesi (lib/interruttore.mjs)
  let messages = [];
  let cwd = process.cwd();
  try {
    const input = JSON.parse(raw);
    cwd = typeof input?.cwd === "string" && input.cwd ? input.cwd : cwd;
    // NotebookEdit indica il file con notebook_path.
    const target = input?.tool_input?.file_path ?? input?.tool_input?.notebook_path;
    const file = typeof target === "string" ? target : "";
    if (file) messages = blockingMessages(input, file);
  } catch {
    process.exit(0);
  }
  if (messages.length) {
    for (const regola of new Set(blockedRules)) registraBlocco({ hook: "guard-write", regola, esito: esitoPrevisto(raw), cwd });
    concludi(messages.join("\n"), raw);
  }
  process.exit(0);
});
