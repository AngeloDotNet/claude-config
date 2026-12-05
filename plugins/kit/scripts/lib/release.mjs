// Lettura delle regole dall'ultimo tag di rilascio del template, senza checkout né cambio di branch.
// Un tag di rilascio è X.Y.Z senza prefisso (niente `v`, niente suffissi): gli altri si ignorano.
// Richiede Git nel PATH; i comandi sono lanciati con argomenti separati, mai tramite shell.

import { execFileSync } from "node:child_process";
import { git } from "./git.mjs";
import { gitOptions, parseJson } from "./io.mjs";

const RELEASE = /^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)$/;

/** Confronta due versioni X.Y.Z numericamente: negativo, zero o positivo. */
export function compareRelease(a, b) {
  const pa = a.split(".").map(Number);
  const pb = b.split(".").map(Number);
  for (let i = 0; i < 3; i++) if (pa[i] !== pb[i]) return pa[i] - pb[i];
  return 0;
}

/** Il tag di rilascio più alto (X.Y.Z), o null se il repository non ne ha. */
export function latestReleaseTag(repo) {
  const out = git(repo, ["tag", "--list"]);
  if (out === null) return null;
  const tags = out.split(/\r?\n/).map((t) => t.trim()).filter((t) => RELEASE.test(t));
  if (tags.length === 0) return null;
  return tags.sort(compareRelease).at(-1);
}

/** Contenuto di un file com'è nel tag (dal database git, non dal disco), o null se non c'è. */
export function readAtTag(repo, tag, relative) {
  return git(repo, ["show", `${tag}:${relative}`]);
}

// Cartelle del template lette dalla sincronizzazione: caricate in blocco al primo accesso.
const PRELOAD = [".claude", "_template", "CLAUDE.md"];

/**
 * Tutti i file di `paths` nel tag, letti con due soli processi git (ls-tree e cat-file --batch) invece di un
 * `git show` per file: con una ventina di moduli erano circa 70 processi. Mappa percorso -> testo; vuota se git fallisce.
 */
export function readTreeAtTag(repo, tag, paths = PRELOAD) {
  const files = new Map();
  const list = git(repo, ["ls-tree", "-r", "--name-only", tag, "--", ...paths]);
  if (!list) return files;
  const names = list.split("\n").filter(Boolean);
  if (!names.length) return files;
  let out;
  try {
    out = execFileSync("git", ["-C", repo, "cat-file", "--batch"], gitOptions({
      encoding: "buffer",
      input: names.map((n) => `${tag}:${n}`).join("\n") + "\n",
      stdio: ["pipe", "pipe", "ignore"],
      maxBuffer: 64 * 1024 * 1024,
      timeout: 10000,
    }));
  } catch {
    return files;
  }
  // Ogni voce: "<sha> blob <byte>\n<contenuto>\n" oppure "<nome> missing\n". Le lunghezze sono in byte.
  let at = 0;
  for (const name of names) {
    const eol = out.indexOf(0x0a, at);
    if (eol < 0) break;
    const header = out.subarray(at, eol).toString("utf8").split(" ");
    at = eol + 1;
    if (header[1] !== "blob") continue;
    const size = Number(header[2]);
    files.set(name, out.subarray(at, at + size).toString("utf8"));
    at += size + 1;
  }
  return files;
}

/**
 * Regole del template prese dall'ultimo tag: { tag, moduli, leggi(file) } oppure { errore } con il
 * motivo. Senza tag valido o senza un manifest leggibile non si legge nulla: il chiamante non modifica
 * il progetto e avvisa.
 */
export function releaseSource(repo) {
  const tag = latestReleaseTag(repo);
  if (!tag) return { errore: "nessun tag di rilascio X.Y.Z nel template: nessuna regola letta" };
  const raw = readAtTag(repo, tag, "_template/moduli.json");
  if (raw === null) return { errore: `il tag ${tag} non contiene _template/moduli.json: nessuna regola letta` };
  let manifest;
  try {
    manifest = parseJson(raw);
  } catch {
    return { errore: `il manifest del tag ${tag} non è JSON valido: nessuna regola letta` };
  }
  if (!Array.isArray(manifest.moduli)) return { errore: `il manifest del tag ${tag} non ha l'elenco dei moduli: nessuna regola letta` };
  let cache = null;
  return {
    tag,
    moduli: manifest.moduli,
    // Al primo accesso si caricano in blocco le cartelle del template; un file fuori da quelle si legge da solo.
    leggi: (relative) => {
      cache ??= readTreeAtTag(repo, tag);
      if (cache.has(relative)) return cache.get(relative);
      const inPreload = PRELOAD.some((p) => relative === p || relative.startsWith(`${p}/`));
      return cache.size && inPreload ? null : readAtTag(repo, tag, relative);
    },
  };
}
