#!/usr/bin/env node
// Hook PreToolUse su Bash e PowerShell: blocca (exit 2, motivo su stderr) i comandi che
// le regole vietano a Claude (core.md §6.11, git-flusso.md). Il blocco è assoluto: se serve
// davvero, il comando lo esegue l'utente (prefisso "!") oppure si disattiva l'hook.
// Sempre bloccati: git push --force (e varianti), cancellazione di branch remoti che non siano di lavoro
// (consentita solo per feature/, bugfix/, release/, hotfix/: mai main, develop o altro; la conferma dell'utente
// non è verificabile dall'hook ed è una regola scritta, vedi /kit:pull-request, passo 10),
// git reset --hard, git clean -f, git checkout -f e lo scarto delle modifiche sull'intero albero
// (git checkout -- . / git restore . senza --staged; un file indicato per nome resta consentito), git stash drop/clear,
// git merge su main o develop (salvo --ff-only e la chiusura di un merge in corso),
// git commit con branch corrente main/develop (il messaggio dice a Claude di proporre un
// branch di lavoro da develop con una sola domanda, o di chiedere se creare develop se
// manca; un git switch / git checkout precedente nella stessa riga vale come branch corrente),
// --no-verify (anche git commit -n; non come testo di echo o Write-Host), salto della firma o degli hook
// (--no-gpg-sign, git -c commit.gpgsign=false, git -c core.hooksPath=...), git branch -d/-D di main o develop,
// rm -rf (e gli equivalenti: Remove-Item -Recurse -Force, anche -Force:$true; rmdir /s /q e del /s /q di cmd),
// git add -A / --all / . / * / :/ / -u e git commit -a (e i file sensibili: .env,
// secrets.json, credentials.json, chiavi SSH private, chiavi e certificati, keystore, stato di Terraform), segreti
// riconoscibili (lib/secrets.mjs) scritti su file da un comando (>, tee, sed -i, Set-Content, Out-File),
// l'interruttore degli hook azionato da comando (lib/autoprotezione.mjs), query GraphQL di gh api non leggibili
// (da file, da stdin o da variabile), git commit con messaggio non Conventional Commits
// (git-flusso.md: tipo(scope): descrizione con tipo ammesso; letto da -m o da heredoc). Maiuscola, punto finale e
// lunghezza dell'oggetto restano regole scritte, non controllate dall'hook; git init non è bloccato (regola scritta).
// git tag (creazione): solo con nome X.Y.Z (senza v) e dal branch main (git-pr-rilascio.md, «Rilascio»); il via
// dell'utente non è verificabile dall'hook ed è una regola scritta. git push verso main o develop (refspec, HEAD,
// --all, o senza refspec dal branch main/develop): bloccato, si aggiornano solo con una PR. Consentiti: git push
// (normale) dei branch di lavoro e dei tag,
// elenco e cancellazione dei tag. gh issue create/edit/close/reopen/comment, gh pr create/ready, gh release
// create/delete/upload/edit e gh project create/edit/close/link/item-* passano solo se la GitHub CLI è installata sul PC: lo dice la riga
// «GitHub CLI (gh) installata» nel CLAUDE.md della radice del repository (git-flusso.md), scritta una volta
// per progetto dopo la domanda dell'utente. Fuori da un repository, vale il CLAUDE.md della cartella del comando.
// Senza riga, o con riga non valida, queste operazioni sono bloccate (fail closed).
// Sempre bloccati (git-flusso.md, «Integrazione GitHub»): gestione del repository (gh repo create/delete/edit/...,
// gh repo deploy-key, gh secret, gh variable, gh ruleset, gh workflow disable/enable), gh pr merge (salvo la sincronizzazione main in develop, lib/sync-merge.mjs)/review/close, gh issue delete,
// gh auth diverso da status, e gh api in scrittura su impostazioni e accessi, merge, repository e ref (anche con
// mutation GraphQL). gh workflow run non è bloccato: la regola è la conferma per ogni esecuzione.
// Consentiti i comandi di sola lettura (git status/log/diff, git tag -l, gh issue view, gh pr view...).
// Il comando è cercato solo in posizione di comando: testo dentro virgolette, heredoc, here-string di PowerShell
// (@'...'@) o commenti non conta (es. git commit -m "docs: git push" passa). Fanno eccezione le sostituzioni
// $(...) dentro le virgolette doppie, che bash e PowerShell eseguono: il loro contenuto si analizza come comando.
// Il messaggio di commit si legge solo dall'heredoc del segmento del commit, non da altri heredoc della riga.
// Per git e per i comandi di rimozione le virgolette non nascondono un'opzione ("--force" vale --force), salvo il
// testo del messaggio (-m, -F). I wrapper (env, sudo, nice, timeout, xargs...) si saltano con le loro opzioni, e
// eval, iex e Invoke-Expression controllano il testo che eseguono.
// Le continuazioni di riga di PowerShell (backtick a fine riga) si analizzano anche unite. Un comando annidato oltre
// tre livelli è bloccato (fail closed). Fail-open: input illeggibile o errore interno -> nessun blocco.
//
// Registrato in hooks/hooks.json del plugin `kit`.
// Richiede Node.js e, per il controllo del branch, git nel PATH.

import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import path from "node:path";
import { comandoInterruttore } from "./lib/autoprotezione.mjs";
import { gitOptions } from "./lib/io.mjs";
import { strongSecretFindings } from "./lib/secrets.mjs";
import { syncMergeProblem } from "./lib/sync-merge.mjs";

const PROTECTED_BRANCHES = new Set(["main", "develop"]);
const WRAPPERS = new Set(["sudo", "command", "env", "time", "exec", "nohup", "call", "builtin", "nice", "timeout", "xargs", "doas", "stdbuf"]);
// Opzioni dei wrapper che consumano il valore successivo (es. sudo -u utente, nice -n 10, xargs -I {}).
const WRAPPER_VALUE_FLAGS = {
  sudo: ["-u", "-g", "-h", "-p", "-C", "-D", "-r", "-t", "-U", "--user", "--group", "--chdir"],
  doas: ["-u", "-C"],
  nice: ["-n", "--adjustment"],
  env: ["-u", "-C", "-S", "--unset", "--chdir", "--split-string"],
  timeout: ["-s", "-k", "--signal", "--kill-after"],
  xargs: ["-n", "-I", "-P", "-L", "-s", "-d", "-E", "-a", "--max-args", "--max-procs", "--max-lines", "--delimiter", "--arg-file", "--replace"],
  stdbuf: ["-i", "-o", "-e"],
};
// Argomenti posizionali dei wrapper prima del comando (timeout DURATA comando).
const WRAPPER_POSITIONAL = { timeout: 1 };
// Comandi che eseguono il testo ricevuto come un comando.
const EVALUATORS = new Set(["eval", "iex", "invoke-expression"]);
// Rimozione ricorsiva senza conferma in cmd di Windows: rmdir /s /q, del /s /q.
const CMD_REMOVERS = new Set(["rmdir", "rd", "del", "erase"]);
// Opzioni di git che prendono come valore un testo libero (messaggio o file): il valore resta opaco.
const GIT_TEXT_VALUE_FLAGS = /^(-m|--message|-F|--file|-[aenqsv]*m)$/;
const SHELLS = new Set(["bash", "sh", "zsh", "dash", "pwsh", "powershell", "cmd"]);
const REMOVERS = new Set(["rm", "rmdir", "remove-item", "ri", "del", "erase", "rd"]);
// Comandi che si limitano a stampare il testo: un --no-verify tra i loro argomenti non salta nessun hook.
const PRINTERS = new Set(["echo", "printf", "write-host", "write-output"]);
// File che non devono entrare nel repository (git-flusso.md, «Cosa non entra mai»). .env.example è consentito.
// Anche chiavi SSH private, credenziali di servizio, keystore e stato di Terraform (contiene segreti in chiaro).
const SENSITIVE_PATH =
  /(^|[\\/])(\.env(\.(?!example$)[\w.-]+)?|secrets\.json|credentials\.json|id_(rsa|dsa|ecdsa|ed25519))$|\.(pfx|p12|key|pem|jks|keystore|tfstate|tfstate\.backup)$/i;
// Branch remoti che si possono cancellare con git push --delete (git-flusso.md, «Branch»).
const WORK_BRANCH = /^(feature|bugfix|release|hotfix)\/\w[\w./-]*$/;
const COMMIT_TYPES = "feat|fix|refactor|perf|test|docs|build|ci|chore|revert";
// Pathspec che indicano l'intero albero: git checkout / git restore con questi scartano tutte le modifiche.
const WHOLE_TREE = new Set([".", "./", ":/", ":/.", "*", ":/*", ":(top)"]);

const baseName = (text) => text.split(/[\\/]/).pop().replace(/\.exe$/i, "");
const isFlag = (t) => !t.quoted && t.text.startsWith("-");
// Flag corta che contiene la lettera `ch` (es. -f, -fu): `--long` non conta.
const shortHas = (t, ch) => !t.quoted && /^-[A-Za-z]+$/.test(t.text) && t.text.includes(ch);

// Riga della GitHub CLI (git-flusso.md, «Integrazione GitHub»). Formato fisso; la data è facoltativa.
// Una riga con altro formato non vale come «sì».
const GH_LINE = /^- \*\*GitHub CLI \(gh\) installata:\*\* (s[ìi]|no)(?: \(\d{4}-\d{2}-\d{2}\))?\s*$/im;

/** Radice del repository che contiene `dir`; se `dir` non è in un repository, `dir` stessa. */
function repoRoot(dir) {
  try {
    const top = execFileSync("git", ["-C", dir, "rev-parse", "--show-toplevel"], gitOptions()).trim();
    return top || dir;
  } catch {
    return dir;
  }
}

/** La GitHub CLI è dichiarata installata nel CLAUDE.md della radice del repository in `dir`. File assente o riga assente/malformata: no (fail closed). */
function ghInstalled(dir) {
  let text;
  try {
    text = readFileSync(path.join(repoRoot(dir), "CLAUDE.md"), "utf8");
  } catch {
    return false;
  }
  const m = GH_LINE.exec(text);
  return m ? /^s/i.test(m[1]) : false;
}

// Heredoc bodies found while analysing the command (one list for the whole run, so nested strings and
// substitutions keep valid indexes): the opener in the command text becomes the marker <<KITHEREDOC<n>, so a
// commit reads only the heredoc that belongs to its own segment.
let heredocs = [];
// Comando intero ricevuto dall'hook: il merge di sincronizzazione è ammesso solo se è l'unico comando.
let rootCommand = "";
const HEREDOC_MARKER = /<<KITHEREDOC(\d+)/;

/** Replaces each heredoc (opener and body) with a numbered marker and stores its body in `heredocs`. */
function stripHeredocs(cmd) {
  return cmd.replace(
    /<<-?\s*(['"]?)([A-Za-z_]\w*)\1([^\n]*)\n([\s\S]*?)\n[ \t]*\2[ \t]*(?=\n|$)/g,
    (m, quote, delimiter, tail, body) => {
      heredocs.push(body);
      return `<<KITHEREDOC${heredocs.length - 1}${tail}`;
    }
  );
}

/** Joins PowerShell line continuations (backtick at end of line) into a single line. */
const joinContinuations = (cmd) => cmd.replace(/`[ \t]*\r?\n/g, " ");

/** End of the `$( ... )` that starts at `open` (index of "$"), honouring nested parentheses and quotes; -1 if unclosed. */
function substitutionEnd(cmd, open) {
  let depth = 0;
  for (let k = open + 1; k < cmd.length; k++) {
    const c = cmd[k];
    if (c === "'") {
      const j = cmd.indexOf("'", k + 1);
      if (j < 0) return -1;
      k = j;
    } else if (c === "(") depth++;
    else if (c === ")" && --depth === 0) return k;
  }
  return -1;
}

/**
 * Splits a command line into segments of tokens {text, quoted}, honouring quotes, comments and PowerShell
 * here-strings (@'...'@, @"..."@). Command substitutions `$( ... )` inside double quotes are run by both bash and
 * PowerShell: their text is collected in `subs`, to be analysed as commands of their own.
 */
function split(cmd, subs = []) {
  const segments = [];
  let tokens = [];
  let cur = null;
  const endToken = () => {
    if (cur) tokens.push(cur);
    cur = null;
  };
  const endSegment = () => {
    endToken();
    if (tokens.length) segments.push(tokens);
    tokens = [];
  };
  let i = 0;
  while (i < cmd.length) {
    const c = cmd[i];
    const hereString = !cur && c === "@" ? /^@(['"])[ \t]*\r?\n/.exec(cmd.slice(i, i + 64)) : null;
    if (hereString) {
      // PowerShell here-string: the text runs to a line that starts with the closing quote followed by @.
      const start = i + hereString[0].length;
      const close = new RegExp(`\\r?\\n${hereString[1]}@`, "g");
      close.lastIndex = start - 1;
      const m = close.exec(cmd);
      const end = m ? m.index : cmd.length;
      tokens.push({ text: cmd.slice(start, end).replace(/\r\n/g, "\n"), quoted: true });
      i = m ? m.index + m[0].length : cmd.length;
    } else if (c === "'") {
      cur ??= { text: "", quoted: false };
      cur.quoted = true;
      const j = cmd.indexOf("'", i + 1);
      const end = j < 0 ? cmd.length : j;
      cur.text += cmd.slice(i + 1, end);
      i = end + 1;
    } else if (c === '"') {
      cur ??= { text: "", quoted: false };
      cur.quoted = true;
      i++;
      while (i < cmd.length && cmd[i] !== '"') {
        if (cmd[i] === "\\" && (cmd[i + 1] === '"' || cmd[i + 1] === "\\")) {
          cur.text += cmd[i + 1];
          i += 2;
        } else if (cmd[i] === "$" && cmd[i + 1] === "(") {
          const end = substitutionEnd(cmd, i);
          const stop = end < 0 ? cmd.length : end;
          subs.push(cmd.slice(i + 2, stop));
          cur.text += cmd.slice(i, stop + 1);
          i = stop + 1;
        } else {
          cur.text += cmd[i++];
        }
      }
      i++;
    } else if (c === "#" && !cur) {
      while (i < cmd.length && cmd[i] !== "\n") i++;
    } else if ("\n;|&()`{}".includes(c)) {
      endSegment();
      i++;
    } else if (c === " " || c === "\t" || c === "\r") {
      endToken();
      i++;
    } else {
      cur ??= { text: "", quoted: false };
      cur.text += c;
      i++;
    }
  }
  endSegment();
  return segments;
}

// Branch su cui si troverà il comando dopo un git switch / git checkout precedente nella stessa riga (null: nessun
// cambio, si legge da git). Serve per "git switch main && git commit": il commit va letto su main.
let assumedBranch = null;

function currentBranch(dir) {
  if (assumedBranch !== null) return assumedBranch;
  try {
    return execFileSync("git", ["branch", "--show-current"], gitOptions({ cwd: dir, timeout: 3000 })).trim();
  } catch {
    return "";
  }
}

function developExists(dir) {
  try {
    execFileSync("git", ["rev-parse", "--verify", "--quiet", "refs/heads/develop"], gitOptions({ cwd: dir, timeout: 3000, stdio: ["ignore", "ignore", "ignore"] }));
    return true;
  } catch {
    return false;
  }
}

// Instruction for Claude when a commit is blocked on a protected branch (git-flusso.md: git flow with develop).
let blockHint = null;

function isForcedRecursiveRemove(args) {
  let recurse = false;
  let force = false;
  for (const t of args.filter(isFlag)) {
    const raw = t.text.replace(/:\$true$/i, "");
    if (raw === "--recursive") recurse = true;
    else if (raw === "--force") force = true;
    else if (/^-[A-Za-z]+$/.test(raw)) {
      const s = raw.slice(1);
      if (/^[rRf]+$/.test(s)) {
        if (/[rR]/.test(s)) recurse = true;
        if (s.includes("f")) force = true;
      } else {
        const lower = s.toLowerCase();
        if ("recurse".startsWith(lower)) recurse = true;
        if ("force".startsWith(lower)) force = true;
      }
    }
  }
  return recurse && force;
}

/** git add -A / --all / . aggiunge anche i file non voluti; un file sensibile non entra mai nel repository. */
function analyzeGitAdd(rest) {
  const paths = rest.filter((t) => !isFlag(t)).map((t) => t.text);
  const broad = rest.some((t) => !t.quoted && (t.text === "--all" || shortHas(t, "A"))) || paths.some((p) => WHOLE_TREE.has(p));
  if (broad) return "git add -A / --all o git add . (aggiungi i file per nome: git-flusso.md)";
  if (rest.some((t) => !t.quoted && (t.text === "--update" || shortHas(t, "u")))) {
    return "git add -u (aggiunge tutti i file tracciati modificati: aggiungi i file per nome, git-flusso.md)";
  }
  const sensitive = paths.find((p) => SENSITIVE_PATH.test(p));
  return sensitive ? `git add di un file sensibile (${sensitive}): segreti e chiavi non entrano nel repository (git-flusso.md)` : null;
}

/**
 * Oggetto del messaggio di commit, se leggibile: heredoc del segmento del commit (`-m "$(cat <<'EOF' ...)"` o
 * `-F - <<'EOF'`), poi -m / --message / -m"...". Un heredoc di un altro comando della stessa riga non conta.
 */
function commitSubject(rest, segment) {
  const marker = segment.map((t) => HEREDOC_MARKER.exec(t.text)).find(Boolean);
  if (marker) return heredocs[Number(marker[1])]?.split("\n").find((line) => line.trim())?.trim() ?? null;
  const firstLine = (text) => text.split("\n")[0].trim();
  // -m, --message, o un gruppo di flag booleane corte che finisce con m (-am, -sm, -asm; non -S<chiave>): il valore è il token successivo.
  const i = rest.findIndex((t) => !t.quoted && (t.text === "--message" || /^-[aenqsv]*m$/.test(t.text)));
  if (i >= 0 && i + 1 < rest.length) return firstLine(rest[i + 1].text);
  const long = rest.find((t) => t.text.startsWith("--message="));
  if (long) return firstLine(long.text.slice("--message=".length));
  // Valore attaccato: -m"..." o -am"...".
  const inline = rest.map((t) => /^-[aenqsv]*?m([\s\S]+)$/.exec(t.text)).find(Boolean);
  return inline ? firstLine(inline[1]) : null;
}

/** Controllo Conventional Commits (git-flusso.md). Restituisce il problema, o null se il messaggio è valido o non leggibile. */
function analyzeCommitMessage(rest, segment) {
  const subject = commitSubject(rest, segment);
  if (!subject) return null;
  let problem = null;
  const m = new RegExp(`^(${COMMIT_TYPES})(\\([a-z0-9][a-z0-9._/-]*\\))?!?: (\\S.*)$`).exec(subject);
  if (!m) problem = `"${subject}" non segue tipo(scope): descrizione`;
  if (!problem) return null;
  blockHint =
    "Riscrivi il messaggio in inglese, Conventional Commits (git-flusso.md): tipo(scope): descrizione, minuscolo, senza punto finale, " +
    "oggetto di al massimo 72 caratteri; nel corpo spiega il perché.";
  return `messaggio di commit non conforme: ${problem}`;
}

// Opzioni di git tag che non creano un tag (elenco, cancellazione, verifica): sempre consentite.
const TAG_READ_FLAGS = new Set([
  "-l", "--list", "-d", "--delete", "-v", "--verify", "-n", "--contains", "--no-contains",
  "--merged", "--no-merged", "--points-at", "--sort", "--format", "--column", "--no-column",
]);
// Opzioni di git tag che consumano il valore successivo.
const TAG_VALUE_FLAGS = new Set(["-m", "--message", "-F", "--file", "-u", "--local-user", "--cleanup"]);

/** Creazione di un tag (git-pr-rilascio.md, «Rilascio»): nome X.Y.Z senza `v`, solo dal branch main (dopo il merge). */
function analyzeGitTag(rest, dir) {
  if (rest.some((t) => !t.quoted && (TAG_READ_FLAGS.has(t.text) || t.text.startsWith("--sort=") || t.text.startsWith("--format=")))) return null;
  let name = null;
  for (let k = 0; k < rest.length; k++) {
    if (!rest[k].quoted && TAG_VALUE_FLAGS.has(rest[k].text)) k++;
    else if (!isFlag(rest[k])) {
      name = rest[k].text;
      break;
    }
  }
  if (name === null) return null;
  if (!/^\d+\.\d+\.\d+$/.test(name)) {
    blockHint =
      "Il tag di rilascio ha il formato X.Y.Z, senza prefisso v (git-pr-rilascio.md, «Rilascio»), uguale alla versione nel file di versione e " +
      "nel CHANGELOG.md. Chiedi all'utente il via con UNA SOLA domanda prima di crearlo.";
    return `nome del tag "${name}" non nel formato X.Y.Z`;
  }
  const branch = currentBranch(dir);
  if (branch !== "main") {
    blockHint =
      "Il tag si crea solo dopo il merge su main, dal branch main e sul commit di merge (git-pr-rilascio.md, «Rilascio»). " +
      "Chiedi all'utente il via con UNA SOLA domanda dopo aver verificato il merge.";
    return `git tag dal branch "${branch || "sconosciuto"}" (git-flusso.md: il tag si crea solo da main, dopo il merge)`;
  }
  return null;
}

/**
 * Drops shell redirections (`2>`, `>file`, `2>>log`, `<in`): they are not arguments of the command. `2>&1`
 * reaches us as the token `2>` (the `&` ends the segment), and `> file` as an operator followed by its target.
 */
function stripRedirections(tokens) {
  const out = [];
  for (let i = 0; i < tokens.length; i++) {
    const t = tokens[i];
    if (t.quoted || !/^\d*[<>]/.test(t.text)) {
      out.push(t);
    } else if (/^\d*(>>?|<)$/.test(t.text) && tokens[i + 1]) {
      i++;
    }
  }
  return out;
}

// Opzioni di git push che consumano il valore successivo.
const PUSH_VALUE_FLAGS = new Set(["-o", "--push-option", "--repo", "--receive-pack", "--exec"]);

/**
 * Push che aggiorna main o develop sul remoto: bloccato, perché quei branch si aggiornano solo con una PR
 * (git-flusso.md). Destinazione da refspec (src:dst, HEAD, refs/heads/...), da --all, o, senza refspec, il branch
 * corrente. I tag (git push origin 1.2.0, --tags) e i branch di lavoro passano.
 */
function analyzePushTarget(rest, dir) {
  const positional = [];
  for (let k = 0; k < rest.length; k++) {
    if (!rest[k].quoted && PUSH_VALUE_FLAGS.has(rest[k].text)) k++;
    else if (!isFlag(rest[k])) positional.push(rest[k].text);
  }
  const blocked = (name) => {
    blockHint =
      "main e develop si aggiornano solo con una pull request (git-flusso.md): pubblica il branch di lavoro e apri la PR " +
      "(/kit:pull-request develop o /kit:pull-request main). Il push di develop appena creato lo fa l'utente.";
    return `git push verso "${name}" (main e develop si aggiornano solo con una PR, git-flusso.md)`;
  };
  if (rest.some((t) => !t.quoted && t.text === "--all")) return blocked("tutti i branch (--all)");
  const refspecs = positional.slice(1);
  if (refspecs.length === 0) {
    if (rest.some((t) => !t.quoted && t.text === "--tags")) return null;
    const branch = currentBranch(dir);
    return PROTECTED_BRANCHES.has(branch) ? blocked(branch) : null;
  }
  for (const spec of refspecs) {
    let dst = spec.includes(":") ? spec.slice(spec.lastIndexOf(":") + 1) : spec;
    if (dst === "HEAD" || dst === "@") dst = currentBranch(dir);
    dst = dst.replace(/^refs\/heads\//, "");
    if (PROTECTED_BRANCHES.has(dst)) return blocked(dst);
  }
  return null;
}

function analyzeGit(allArgs, cwd) {
  const args = stripRedirections(allArgs);
  let dir = cwd;
  let k = 0;
  while (k < args.length && isFlag(args[k])) {
    if (args[k].text === "-C" && k + 1 < args.length) {
      dir = path.resolve(dir, args[k + 1].text);
      k += 2;
    } else if (args[k].text === "-c") {
      const setting = args[k + 1]?.text ?? "";
      if (/^core\.hookspath=/i.test(setting)) return "git -c core.hooksPath (salto degli hook, come --no-verify)";
      if (/^commit\.gpgsign=(false|no|off|0)$/i.test(setting)) return "git -c commit.gpgsign=false (salto della firma dei commit, git-flusso.md)";
      k += 2;
    } else k += 1;
  }
  const sub = args[k]?.text;
  const rest = args.slice(k + 1);
  if (rest.some((t) => !t.quoted && t.text === "--no-gpg-sign")) return "--no-gpg-sign (salto della firma dei commit, git-flusso.md)";
  switch (sub) {
    case "switch": {
      const k2 = rest.findIndex((t) => !t.quoted && ["-c", "-C", "--create", "--force-create"].includes(t.text));
      const target = k2 >= 0 ? rest[k2 + 1] : rest.find((t) => !isFlag(t));
      if (target) assumedBranch = target.text;
      return null;
    }
    case "stash": {
      const action = rest.find((t) => !isFlag(t))?.text;
      return action === "drop" || action === "clear" ? `git stash ${action} (cancella modifiche messe da parte, git-flusso.md)` : null;
    }
    case "merge": {
      // Chiusure di git flow e merge su main/develop sono dell'utente; --ff-only (come git pull --ff-only) e la
      // chiusura di un merge già in corso restano consentiti.
      if (rest.some((t) => !t.quoted && ["--ff-only", "--abort", "--continue", "--quit"].includes(t.text))) return null;
      const branch = currentBranch(dir);
      return PROTECTED_BRANCHES.has(branch)
        ? `git merge sul branch "${branch}" (le chiusure di git flow e i merge su main/develop sono dell'utente, git-flusso.md)`
        : null;
    }
    case "branch": {
      const deletes = rest.some((t) => !t.quoted && (t.text === "--delete" || shortHas(t, "d") || shortHas(t, "D")));
      const protectedName = rest.find((t) => !isFlag(t) && PROTECTED_BRANCHES.has(t.text.replace(/^(refs\/heads\/)/, "")));
      if (deletes && protectedName) return `git branch -d/-D di "${protectedName.text}" (mai main o develop, git-flusso.md)`;
      return null;
    }
    case "push": {
      const positional = rest.filter((t) => !isFlag(t));
      const forced =
        rest.some(
          (t) =>
            !t.quoted &&
            (t.text === "--force" || t.text === "--force-if-includes" || t.text === "--mirror" ||
              t.text.startsWith("--force-with-lease") || shortHas(t, "f"))
        ) || positional.some((t) => t.text.startsWith("+"));
      if (forced) return "git push forzato (riscrive la storia remota)";
      const deletes =
        rest.some((t) => !t.quoted && (t.text === "--delete" || shortHas(t, "d"))) || positional.some((t) => t.text.startsWith(":"));
      if (deletes) {
        const refs = positional.slice(1).map((t) => t.text.replace(/^:/, ""));
        if (refs.length > 0 && refs.every((r) => WORK_BRANCH.test(r))) return null;
        blockHint =
          "Si cancellano solo branch remoti di lavoro (feature/, bugfix/, release/, hotfix/), mai main o develop, e solo dopo la " +
          "conferma dell'utente (/kit:pull-request pulizia, passo 10).";
        return "cancellazione di un branch remoto non ammesso (git push --delete o :branch)";
      }
      return analyzePushTarget(rest, dir);
    }
    case "reset":
      return rest.some((t) => !t.quoted && t.text === "--hard") ? "git reset --hard" : null;
    case "clean":
      return rest.some((t) => !t.quoted && (t.text === "--force" || /^-[A-Za-z]*f[A-Za-z]*$/.test(t.text)))
        ? "git clean -f"
        : null;
    case "checkout":
      if (rest.some((t) => !t.quoted && (t.text === "--force" || shortHas(t, "f")))) return "git checkout -f (scarta le modifiche non committate)";
      if (rest.some((t) => !isFlag(t) && WHOLE_TREE.has(t.text))) {
        return "git checkout sull'intero albero (git checkout -- . scarta tutte le modifiche non committate)";
      }
      if (!rest.some((t) => !t.quoted && t.text === "--")) {
        const k2 = rest.findIndex((t) => !t.quoted && (t.text === "-b" || t.text === "-B"));
        const target = k2 >= 0 ? rest[k2 + 1] : rest.find((t) => !isFlag(t));
        if (target) assumedBranch = target.text;
      }
      return null;
    case "restore": {
      const staged = rest.some((t) => !t.quoted && (t.text === "--staged" || shortHas(t, "S")));
      const worktree = rest.some((t) => !t.quoted && (t.text === "--worktree" || shortHas(t, "W")));
      if (staged && !worktree) return null;
      return rest.some((t) => !isFlag(t) && WHOLE_TREE.has(t.text))
        ? "git restore sull'intero albero (git restore . scarta tutte le modifiche non committate)"
        : null;
    }
    case "add":
      return analyzeGitAdd(rest);
    case "tag":
      return analyzeGitTag(rest, dir);
    case "commit": {
      const branch = currentBranch(dir);
      if (PROTECTED_BRANCHES.has(branch)) {
        blockHint = developExists(dir)
          ? "Non committare qui. Crea tu il branch di lavoro, senza chiedere conferma, nel formato tipo/descrizione-breve " +
            "(feature/, bugfix/ o release/ da develop; hotfix/ da main), con git switch -c, e committa lì."
          : 'Il branch "develop" non esiste ed è obbligatorio (git flow completo, git-flusso.md). Non partire da main. Chiedi all\'utente, ' +
            "con UNA SOLA domanda, se puoi crearlo da main (branch locale); dopo la risposta crea tu il branch di lavoro " +
            "(per esempio feature/nome-breve) a partire da develop, senza altre conferme.";
        return `git commit sul branch "${branch}" (git-flusso.md: mai commit diretti su main/develop)`;
      }
      // -n è la forma corta di --no-verify per git commit (non per push, dove vuol dire --dry-run).
      if (rest.some((t) => shortHas(t, "n"))) return "git commit -n (forma corta di --no-verify: salto degli hook)";
      if (rest.some((t) => !t.quoted && (t.text === "--all" || shortHas(t, "a")))) {
        blockHint = "Aggiungi i file per nome con git add <file>, controlla git status e git diff --staged, poi committa senza -a (git-flusso.md).";
        return "git commit -a (aggiunge tutti i file tracciati modificati: aggiungi i file per nome, git-flusso.md)";
      }
      return analyzeCommitMessage(rest, allArgs);
    }
    default:
      return null;
  }
}

// Gestione del repository: mai di Claude (git-flusso.md, «Integrazione GitHub»). Blocco assoluto, senza gate.
const GH_REPO_MANAGEMENT = new Set(["create", "delete", "edit", "archive", "unarchive", "rename", "transfer", "set-default"]);
const GH_ALWAYS_BLOCKED_AREAS = new Set(["secret", "variable", "ruleset"]);
// Impostazioni e accessi del repository via gh api: scritture su questi percorsi sono bloccate.
const GH_API_SETTINGS = /\/(settings|collaborators|invitations|rulesets|branches\/[^/\s]+\/protection|hooks|secrets|variables|environments|pages|teams|actions\/permissions)(\/|$|\?)/;
const GH_API_WRITE_METHODS = new Set(["POST", "PUT", "PATCH", "DELETE"]);

/** Analisi di un comando gh: blocco immediato (stringa), operazione da gateare con la riga gh (oggetto), o null. */
function analyzeGh(args, cwd) {
  const positional = [];
  for (let k = 0; k < args.length; k++) {
    if (!args[k].quoted && (args[k].text === "-R" || args[k].text === "--repo")) k++;
    else if (!isFlag(args[k])) positional.push(args[k].text);
  }
  const [area, action] = positional;
  if (area === "repo" && GH_REPO_MANAGEMENT.has(action)) return `gh repo ${action} (gestione del repository: non di Claude, git-flusso.md)`;
  if (GH_ALWAYS_BLOCKED_AREAS.has(area)) return `gh ${area} (impostazioni e segreti del repository: non di Claude, git-flusso.md)`;
  if (area === "pr" && action === "merge") {
    const problem = syncMergeProblem(rootCommand, cwd);
    if (!problem) return { text: "gh pr merge", gate: "gh", dir: cwd };
    blockHint =
      "Ammesso solo il merge della PR di sincronizzazione main in develop, da solo sulla riga: " +
      "gh pr merge <N> --merge --match-head-commit <sha completo della testa> (git-flusso.md).";
    return `gh pr merge (il merge di PR resta all'utente, salvo la sincronizzazione: ${problem}, git-flusso.md)`;
  }
  if (area === "pr" && (action === "review" || action === "close")) return `gh pr ${action} (review e chiusura di PR restano all'utente, git-flusso.md)`;
  if (area === "issue" && action === "delete") return "gh issue delete (cancellazione: non di Claude, git-flusso.md)";
  if (area === "auth" && action !== "status" && action !== undefined) {
    return `gh auth ${action} (git-flusso.md: di gh si usa solo la verifica di autenticazione, gh auth status)`;
  }
  if (area === "repo" && action === "deploy-key") return "gh repo deploy-key (accessi del repository: non di Claude, git-flusso.md)";
  if (area === "workflow" && ["disable", "enable"].includes(action)) return `gh workflow ${action} (impostazioni del repository: non di Claude, git-flusso.md)`;
  if (area === "project" && action === "delete") return "gh project delete (cancellazione: non di Claude, git-flusso.md)";
  if (area === "api") return analyzeGhApi(args);
  const gated = (area === "pr" && (action === "create" || action === "ready")) || (area === "release" && ["create", "delete", "upload", "edit", "delete-asset"].includes(action)) ||
    (area === "issue" && ["create", "edit", "close", "reopen", "comment"].includes(action)) ||
    (area === "project" && ["create", "edit", "close", "link", "unlink", "item-add", "item-create", "item-edit", "item-delete", "item-archive"].includes(action));
  if (gated) return { text: `gh ${area} ${action}`, gate: "gh", dir: cwd };
  return null;
}

// Mutation GraphQL che fanno ciò che i comandi gh bloccati farebbero: merge, gestione del repository, protezioni, ref.
const GH_GRAPHQL_BLOCKED = /\b(mergePullRequest|enablePullRequestAutoMerge|mergeBranch|(create|update|delete)Repository\w*|archiveRepository|unarchiveRepository|transferRepository|cloneTemplateRepository|(create|update|delete)BranchProtectionRule|(create|update|delete)RepositoryRuleset|(create|update|delete)Ref|updateRefs|deleteIssue|(add|remove)\w*Collaborator\w*|(create|update|delete)DeployKey|(create|update|delete)Environment\w*)\b/;

/**
 * gh api: blocca le scritture che corrispondono a operazioni non di Claude (git-flusso.md, «Integrazione GitHub»):
 * impostazioni e accessi, merge di PR, cancellazione, modifica, creazione o trasferimento del repository, ref
 * (equivalgono a un push forzato o a una cancellazione di branch) e le mutation GraphQL equivalenti. Restano
 * consentite le altre scritture, per esempio issue, commenti e sub-issue.
 */
function analyzeGhApi(args) {
  const texts = args.filter((t) => !t.quoted).map((t) => t.text);
  const fieldFlags = ["-f", "-F", "--field", "--raw-field", "--input"];
  const hasFields = texts.some((x) => fieldFlags.includes(x) || /^--((raw-)?field|input)=/.test(x) || /^-[fF]\S/.test(x));
  const methodIndex = texts.findIndex((x) => x === "-X" || x === "--method");
  const method = (
    methodIndex >= 0
      ? texts[methodIndex + 1] ?? ""
      : texts.find((x) => /^--method=/i.test(x))?.split("=")[1] ?? texts.find((x) => /^-X[A-Za-z]+$/.test(x))?.slice(2) ?? ""
  ).toUpperCase();
  const write = hasFields || GH_API_WRITE_METHODS.has(method);
  if (!write) return null;
  const blocked = "gh api in scrittura";
  if (args.some((t) => /(^|\s|\/)graphql$/.test(t.text.trim()))) {
    // Una query che l'hook non vede potrebbe contenere una delle mutation vietate: si blocca (fail closed).
    const hidden = args.some((t) => /^--input(=|$)/.test(t.text) || /^(-[fF]|--(raw-)?field=)?query=[@$]/.test(t.text));
    if (hidden) {
      blockHint = "Scrivi la query nel comando (-f query='...'): da file, da stdin o da variabile l'hook non può controllarla.";
      return `${blocked}: query GraphQL non leggibile dal comando`;
    }
    const mutation = args.find((t) => /\bmutation\b/.test(t.text) && GH_GRAPHQL_BLOCKED.test(t.text));
    return mutation
      ? `${blocked}: mutation GraphQL ${GH_GRAPHQL_BLOCKED.exec(mutation.text)[1]} (merge, gestione del repository o ref: non di Claude, git-flusso.md)`
      : null;
  }
  const target = args.map((t) => t.text.replace(/^\//, "")).find((x) => /^(repos|user|orgs)\//.test(x));
  if (!target) return null;
  if (GH_API_SETTINGS.test(`/${target}`) || /^repos\/[^/]+\/[^/]+\/(keys|transfer)(\/|$|\?)/.test(target)) {
    return `${blocked} su impostazioni o accessi del repository (non di Claude, git-flusso.md)`;
  }
  if (/^repos\/[^/]+\/[^/]+\/pulls\/\d+\/merge\b/.test(target) || /^repos\/[^/]+\/[^/]+\/merges\b/.test(target)) {
    return `${blocked}: merge (il merge resta all'utente, git-flusso.md)`;
  }
  if (/^repos\/[^/]+\/[^/]+\/?(\?|$)/.test(target) && (method === "DELETE" || method === "PATCH" || method === "PUT")) {
    return `${blocked}: ${method} sul repository (gestione del repository: non di Claude, git-flusso.md)`;
  }
  if (/^(user|orgs\/[^/]+)\/repos\/?(\?|$)/.test(target)) return `${blocked}: creazione di un repository (non di Claude, git-flusso.md)`;
  if (/^repos\/[^/]+\/[^/]+\/git\/refs\b/.test(target) && method !== "POST") {
    return `${blocked}: modifica o cancellazione di un ref (equivale a push forzato o cancellazione di branch, git-flusso.md)`;
  }
  return null;
}

/** Indice del comando vero dopo assegnazioni di variabili e wrapper (anche con le loro opzioni: env -i, sudo -u x, timeout 10). */
function commandIndex(tokens) {
  let i = 0;
  while (i < tokens.length && !tokens[i].quoted) {
    const word = tokens[i].text;
    if (/^[A-Za-z_]\w*=/.test(word)) {
      i++;
      continue;
    }
    const wrapper = baseName(word).toLowerCase();
    if (!WRAPPERS.has(wrapper)) break;
    i++;
    const valueFlags = WRAPPER_VALUE_FLAGS[wrapper] ?? [];
    while (i < tokens.length && tokens[i].text.startsWith("-")) i += valueFlags.includes(tokens[i].text) ? 2 : 1;
    i += WRAPPER_POSITIONAL[wrapper] ?? 0;
  }
  return i;
}

/**
 * La shell toglie le virgolette prima di passare gli argomenti: per git e per i comandi di rimozione "--force" vale
 * come --force. Restano opachi solo i valori testuali di git (messaggio di -m, file di -F), che possono contenere
 * qualunque testo.
 */
function unquoteArgs(name, args) {
  if (name !== "git" && !REMOVERS.has(name)) return args;
  return args.map((t, k) => {
    const prev = args[k - 1];
    if (name === "git" && prev && !prev.quoted && GIT_TEXT_VALUE_FLAGS.test(prev.text)) return t;
    return t.quoted ? { ...t, quoted: false } : t;
  });
}

function analyzeSegment(tokens, cwd, depth) {
  const i = commandIndex(tokens);
  if (i >= tokens.length) return null;
  const name = baseName(tokens[i].text).toLowerCase();
  const args = unquoteArgs(name, tokens.slice(i + 1));

  // --no-verify come argomento di un comando che lo esegue; i comandi che stampano soltanto non saltano nessun hook.
  if (!PRINTERS.has(name) && args.some((t) => !t.quoted && t.text === "--no-verify")) return "--no-verify (salto degli hook)";
  if (SHELLS.has(name)) {
    const idx = args.findIndex((t) => !t.quoted && /^(-c|-lc|-ic|-command|\/c|\/k)$/i.test(t.text));
    if (idx >= 0 && idx + 1 < args.length) {
      const inner = ["bash", "sh", "zsh", "dash"].includes(name)
        ? args[idx + 1].text
        : args.slice(idx + 1).map((t) => t.text).join(" ");
      return check(inner, cwd, depth + 1);
    }
    return null;
  }
  if (EVALUATORS.has(name)) return check(args.map((t) => t.text).join(" "), cwd, depth + 1);
  if (CMD_REMOVERS.has(name) && args.some((t) => /^\/s$/i.test(t.text)) && args.some((t) => /^\/q$/i.test(t.text))) {
    return "cancellazione ricorsiva senza conferma (rmdir /s /q, del /s /q)";
  }
  if (name === "git") return analyzeGit(args, cwd);
  if (name === "gh") return analyzeGh(args, cwd);
  if (REMOVERS.has(name) && isForcedRecursiveRemove(args)) return "cancellazione ricorsiva forzata (rm -rf / Remove-Item -Recurse -Force)";
  return null;
}

/**
 * Analizza il comando così com'è e, se contiene continuazioni di riga di PowerShell (backtick a fine riga), anche
 * con le righe unite: in bash il backtick apre una sostituzione, in PowerShell continua la riga, e l'hook non sa
 * quale delle due shell eseguirà il testo. Basta che una delle due letture trovi un comando vietato.
 */
function check(command, cwd, depth = 0) {
  if (depth === 0) {
    assumedBranch = null;
    rootCommand = command;
  }
  const found = checkOne(command, cwd, depth);
  if (found) return found;
  const joined = joinContinuations(command);
  if (joined === command) return null;
  if (depth === 0) assumedBranch = null;
  return checkOne(joined, cwd, depth);
}

// Livelli di annidamento analizzati (bash -c, pwsh -Command, eval, iex, $(...)): oltre, il comando è bloccato.
const MAX_DEPTH = 3;

// Comando che scrive su file: redirezione (> o >>, non 2>&1), tee, sed -i, cmdlet di scrittura di PowerShell.
const WRITES_FILE = /(^|[^<>&0-9])>>?\s*(?!&)[^\s|&;>]|\btee\b|\bsed\b[^\n|;]*\s-i|\b(set-content|add-content|out-file)\b/i;

// File di destinazione riconoscibili (redirezione, tee, -Path, -FilePath).
const WRITE_TARGETS = /(?:>>?|\btee(?:\s+-a)?|-(?:literal)?path|-filepath)\s*["']?([^\s"'|;&<>]+)/gi;

/** Segreto riconoscibile scritto su file da un comando (lib/secrets.mjs); i JWT di esempio nei documenti non contano. */
function secretWrite(command) {
  if (!WRITES_FILE.test(command)) return null;
  const targets = [...stripHeredocs(command).matchAll(WRITE_TARGETS)].map((m) => m[1]);
  const onlyDocs = targets.length > 0 && targets.every((t) => /\.md$/i.test(t));
  const found = strongSecretFindings(command, { withJwt: !onlyDocs });
  if (!found.length) return null;
  blockHint =
    "Scrivi un segnaposto (CHANGE-ME-…, ${VAR}) e lascia il valore reale nelle variabili d'ambiente o nei secrets (security.md, «Dati e Segreti»).";
  return `scrittura su file di un segreto (${found.join(", ")})`;
}

function checkOne(command, cwd, depth) {
  if (depth > MAX_DEPTH) {
    blockHint = "Scrivi il comando senza annidare shell, eval o sostituzioni oltre tre livelli: l'hook non può verificarlo.";
    return `comando annidato oltre ${MAX_DEPTH} livelli (shell dentro shell, eval, $(...)): non verificabile`;
  }
  const kitSwitch = comandoInterruttore(command);
  if (kitSwitch) {
    blockHint = "Lascia gli hook attivi: se vanno sospesi, lo fa l'utente a mano (lib/interruttore.mjs).";
    return kitSwitch;
  }
  const secret = secretWrite(command);
  if (secret) return secret;
  const subs = [];
  const segments = split(stripHeredocs(command), subs);
  for (const sub of subs) {
    const found = check(sub, cwd, depth + 1);
    if (found) return found;
  }
  for (const tokens of segments) {
    const found = analyzeSegment(tokens, cwd, depth);
    if (!found) continue;
    if (typeof found === "string") return found;
    if (ghInstalled(found.dir)) continue;
    blockHint =
      "Chiedi all'utente, con UNA SOLA domanda, se su questo PC è installata la GitHub CLI (gh). Con la risposta scrivi nel " +
      "CLAUDE.md (sezione «Eccezioni alle regole globali») la riga «GitHub CLI (gh) installata: sì/no (AAAA-MM-GG)» (git-flusso.md). " +
      "Senza gh installata, issue, PR e rilasci li esegue l'utente.";
    return `${found.text} richiede la GitHub CLI, non ancora registrata per questo progetto (git-flusso.md, «Integrazione GitHub»)`;
  }
  return null;
}

import { regolaDaMotivo, registraBlocco } from "./lib/blocchi.mjs";

// Cosa fare al posto del comando vietato, per le regole che non impostano un suggerimento proprio (blockHint).
// Una regola nuova senza suggerimento ricade sul testo generico: il test «ogni blocco dice cosa fare» lo segnala.
export const COSA_FARE = {
  "git-add-ampio": "Aggiungi i file per nome con git add <file>, poi controlla git status e git diff --staged (git-flusso.md).",
  "push-force": "Pubblica con un push normale; per annullare un commit già pubblicato usa git revert (git-flusso.md, «Sicurezza della cronologia»).",
  "reset-hard": "Per annullare un commit usa git revert; per scartare un file indicato per nome usa git restore <file>.",
  "clean-forzato": "Elenca prima i file con git clean -n e cancellali per nome, oppure chiedi all'utente di pulire.",
  "scarto-modifiche": "Scarta un file indicato per nome con git restore <file>; lo scarto dell'intero albero lo decide l'utente.",
  "stash-cancellazione": "Recupera con git stash apply e lascia lo stash dov'è: la cancellazione degli stash è dell'utente.",
  "salto-hook-firma": "Correggi la causa del fallimento dell'hook o della firma e ricrea il commit, senza saltarli.",
  "rm-ricorsivo": "Cancella i file per nome (rm <file>) oppure chiedi all'utente di rimuovere la cartella.",
  "merge-main-develop": "main e develop si aggiornano solo con una PR (/kit:pull-request develop o /kit:pull-request main); per allinearli usa git pull --ff-only.",
  "branch-protetto": "Cancella solo branch di lavoro (feature/, bugfix/, release/, hotfix/) con la PR già mergiata.",
  "branch-remoto": "Cancella solo branch feature/, bugfix/, release/, hotfix/, dopo aver verificato con gh pr view che la PR sia MERGED.",
};
import { concludi, esitoPrevisto } from "./lib/esito.mjs";
import { hooksSospesiDa } from "./lib/interruttore.mjs";

let raw = "";
process.stdin.setEncoding("utf8");
process.stdin.on("data", (chunk) => (raw += chunk));
process.stdin.on("end", () => {
  if (hooksSospesiDa(raw)) process.exit(0); // KIT_HOOKS=off: hook sospesi (lib/interruttore.mjs)
  let reason = null;
  let cwd = process.cwd();
  try {
    const input = JSON.parse(raw);
    const command = input?.tool_input?.command;
    cwd = input?.cwd || cwd;
    if (typeof command === "string") reason = check(command, cwd);
  } catch {
    process.exit(0);
  }
  if (reason) {
    const tail = blockHint ?? COSA_FARE[regolaDaMotivo(reason)] ?? "Le regole (core.md §6.11, git-flusso.md) vietano a Claude questa operazione: la esegue l'utente.";
    registraBlocco({ hook: "guard-commands", regola: regolaDaMotivo(reason), esito: esitoPrevisto(raw), cwd });
    concludi(`Bloccato dall'hook guard-commands: ${reason}. ${tail}`, raw);
  }
  process.exit(0);
});
