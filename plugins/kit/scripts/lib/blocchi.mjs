// Registro locale dei blocchi degli hook: ~/.claude/kit-log.jsonl, una riga JSON per blocco.
// Serve a misurare i falsi positivi (per esempio una chiave `TokenLifetime` scambiata per segreto) e a dare
// priorità alle correzioni. Registra solo quale hook ha bloccato, con quale regola, quando e in quale progetto
// (nome della cartella): mai il contenuto del comando, del file o del messaggio, né i nomi di branch e di file.
// Fail-open: un errore di scrittura non cambia l'esito dell'hook. Il file è locale: si cancella a mano.

import { appendFileSync, existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { radiceRepository } from "./interruttore.mjs";

/** Oltre questa dimensione il file si riduce alle ultime RIGHE_TENUTE righe. */
const DIMENSIONE_MASSIMA = 1024 * 1024;
const RIGHE_TENUTE = 1000;

/** KIT_LOG=off (o 0, false) spegne il registro: serve ai test e a chi non lo vuole. */
export function registroSpento(env = process.env) {
  return /^(off|0|false)$/i.test(String(env.KIT_LOG ?? "").trim());
}

/** Percorso del registro (nella cartella personale, fuori dai repository). */
export function fileRegistro() {
  return path.join(os.homedir(), ".claude", "kit-log.jsonl");
}

// Regola di guard-commands ricavata dal motivo del blocco, senza il testo variabile (branch, tag, file).
// L'ordine conta: la prima che corrisponde vince.
const REGOLE_COMANDI = [
  [/richiede la GitHub CLI/, "gh-non-dichiarata"],
  [/^gh\b/, "gh-vietato"],
  [/^git add /, "git-add-ampio"],
  [/^git commit -a\b/, "git-add-ampio"],
  [/^git commit -n\b/, "salto-hook-firma"],
  [/^git commit sul branch/, "commit-su-main-develop"],
  [/^messaggio di commit non conforme/, "commit-non-conforme"],
  [/^nome del tag/, "tag-nome"],
  [/^git tag dal branch/, "tag-branch"],
  [/^git push forzato/, "push-force"],
  [/^git push verso/, "push-main-develop"],
  [/^cancellazione di un branch remoto/, "branch-remoto"],
  [/^git branch -d/, "branch-protetto"],
  [/^git merge sul branch/, "merge-main-develop"],
  [/^git reset --hard/, "reset-hard"],
  [/^git clean -f/, "clean-forzato"],
  [/^git checkout/, "scarto-modifiche"],
  [/^git restore/, "scarto-modifiche"],
  [/^git stash/, "stash-cancellazione"],
  [/hookspath|gpgsign|--no-gpg-sign|--no-verify/i, "salto-hook-firma"],
  [/^cancellazione ricorsiva/, "rm-ricorsivo"],
  [/^scrittura su file di un segreto/, "segreto-da-comando"],
  [/^comando annidato/, "annidamento"],
  [/^interruttore degli hook/, "interruttore-hook"],
];

/** Identificatore stabile della regola che ha bloccato un comando; «altro» se il motivo non è riconosciuto. */
export function regolaDaMotivo(motivo) {
  const testo = String(motivo ?? "");
  for (const [modello, id] of REGOLE_COMANDI) if (modello.test(testo)) return id;
  return "altro";
}

/** Accoda una riga al registro. `cwd` serve solo a ricavare il nome del progetto. Non lancia mai eccezioni. */
export function registraBlocco({ hook, regola, esito = "bloccato", cwd = process.cwd(), ora = new Date() }) {
  if (registroSpento()) return;
  try {
    const file = fileRegistro();
    mkdirSync(path.dirname(file), { recursive: true });
    const progetto = path.basename(radiceRepository(cwd));
    appendFileSync(file, JSON.stringify({ ts: ora.toISOString(), hook, regola, esito, progetto }) + "\n");
    if (statSync(file).size > DIMENSIONE_MASSIMA) {
      const righe = readFileSync(file, "utf8").split("\n").filter(Boolean);
      writeFileSync(file, righe.slice(-RIGHE_TENUTE).join("\n") + "\n");
    }
  } catch {
    // fail-open: il registro è un aiuto, non un requisito
  }
}

/** Righe valide del registro; quelle illeggibili si ignorano. */
export function leggiRegistro(file = fileRegistro()) {
  try {
    if (!existsSync(file)) return [];
    return readFileSync(file, "utf8")
      .split("\n")
      .filter(Boolean)
      .flatMap((riga) => {
        try {
          const voce = JSON.parse(riga);
          return voce && typeof voce.ts === "string" && typeof voce.hook === "string" ? [voce] : [];
        } catch {
          return [];
        }
      });
  } catch {
    return [];
  }
}

/** Blocchi degli ultimi `giorni` giorni, raggruppati per hook e regola, dal più frequente. */
export function riassuntoBlocchi({ giorni = 7, ora = new Date(), file = fileRegistro() } = {}) {
  const dal = ora.getTime() - giorni * 24 * 60 * 60 * 1000;
  const conteggi = new Map();
  let totale = 0;
  for (const voce of leggiRegistro(file)) {
    const quando = Date.parse(voce.ts);
    if (!Number.isFinite(quando) || quando < dal) continue;
    totale += 1;
    const chiave = `${voce.hook}/${voce.regola ?? "altro"}`;
    conteggi.set(chiave, (conteggi.get(chiave) ?? 0) + 1);
  }
  const perRegola = [...conteggi.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
  return { giorni, totale, perRegola };
}
