// Funzioni condivise dai hook che leggono il testo scritto da Claude (Write, Edit, MultiEdit).
// Fail-open: nessuna funzione lancia eccezioni verso il chiamante.

import { existsSync, readFileSync } from "node:fs";
import path from "node:path";

/** Testo scritto dallo strumento: Write -> content; Edit -> new_string; MultiEdit -> edits[].new_string; NotebookEdit -> new_source. */
export function writtenText(toolInput) {
  if (typeof toolInput?.content === "string") return toolInput.content;
  if (typeof toolInput?.new_string === "string") return toolInput.new_string;
  if (typeof toolInput?.new_source === "string") return toolInput.new_source;
  if (Array.isArray(toolInput?.edits)) {
    return toolInput.edits.map((e) => (typeof e?.new_string === "string" ? e.new_string : "")).join("\n");
  }
  return "";
}

// Deroga: "kit-allow: <id> — <motivo>" (il trattino può essere -, – o —). Motivo di almeno 8 caratteri.
const WAIVER = /kit-allow:\s*([\w-]+)\s*[—–-]\s*(\S.{6,})/;

/** True se la riga `index` o quella subito sopra dichiara la deroga `id` con un motivo. */
export function isWaived(lines, index, id) {
  for (const i of [index, index - 1]) {
    if (i < 0) continue;
    const m = WAIVER.exec(lines[i] ?? "");
    if (m && m[1] === id) return true;
  }
  return false;
}

// Riga «Profilo» del CLAUDE.md. Il segnaposto del modello inizia con "[" e quindi non corrisponde.
const PROFILE_LINE = /^[ \t]*(?:-[ \t]*)?(?:\*\*)?Profilo:(?:\*\*)?[ \t]*`?(mini|standard|strutturato)\b/im;

/** Profilo dichiarato nel CLAUDE.md di `root`; senza dichiarazione leggibile vale `strutturato` (ADR 0001). */
export function projectProfile(root) {
  try {
    const match = PROFILE_LINE.exec(readFileSync(path.join(root, "CLAUDE.md"), "utf8"));
    return match ? match[1].toLowerCase() : "strutturato";
  } catch {
    return "strutturato";
  }
}

const hasKitMarker = (dir) => existsSync(path.join(dir, ".claude", "rules", "core.md"));

/**
 * Radice del progetto che usa le regole del template (marcatore: .claude/rules/core.md), cercata da `cwd` verso
 * l'alto fino alla radice del repository (la prima cartella con `.git`), così i controlli valgono anche da una
 * sottocartella come src/Api. Fuori da un repository vale solo `cwd`: una cartella superiore, per esempio la home
 * con le regole personali in ~/.claude/rules, non rende «del kit» ogni cartella sotto di sé. Null se non c'è.
 * Non avvia processi: costa qualche controllo di file per livello.
 */
export function kitRoot(cwd) {
  try {
    const start = path.resolve(cwd);
    let found = null;
    for (let dir = start; ; ) {
      found ??= hasKitMarker(dir) ? dir : null;
      // .git può essere una cartella o un file (worktree, submodule): qui finisce il repository.
      if (existsSync(path.join(dir, ".git"))) return found;
      const parent = path.dirname(dir);
      if (parent === dir) return hasKitMarker(start) ? start : null; // nessun repository: solo la cartella stessa
      dir = parent;
    }
  } catch {
    return null;
  }
}

/** I controlli valgono solo nei progetti che usano le regole del template, anche da una loro sottocartella. */
export function projectUsesKit(cwd) {
  return kitRoot(cwd) !== null;
}
