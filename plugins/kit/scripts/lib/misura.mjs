// Misura il peso delle regole che un progetto copiato dal template carica, per profilo (issue #218).
// I token sono una stima (caratteri / 4), non un conteggio del modello: serve a vedere se il peso cresce.
// Si copia un progetto fullstack con sicurezza estesa, il caso più pesante, in una cartella temporanea.
import { spawnSync } from "node:child_process";
import { mkdtempSync, readdirSync, readFileSync, rmSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const REGOLE = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "regole.mjs");

export const PROFILI = ["mini", "standard", "strutturato"];

/** Soglie in caratteri: il peso del 2026-12-18 (dopo i `paths:` di security-avanzata) più il 10% circa; il mini è alzato a 20500 il 2026-12-21 per il ciclo di lavoro in core.md (issue #326). Si alzano solo di proposito. */
export const SOGLIE = {
  sempre: { mini: 20500, standard: 41500, strutturato: 88500 },
  conPaths: 176000,
};

export const stimaToken = (caratteri) => Math.round(caratteri / 4);

/** Un modulo con `paths:` nell'intestazione si carica solo sui file corrispondenti. */
const haPaths = (testo) => /^﻿?---\n(?:(?!---).*\n)*?paths:/.test(testo);

/** Caratteri delle regole in `.claude/rules/` e del `CLAUDE.md` copiato per il profilo, con i fine riga normalizzati a LF. */
export function misura(profilo, template) {
  const dir = mkdtempSync(path.join(os.tmpdir(), "kit-misura-"));
  try {
    const copia = spawnSync(
      process.execPath,
      [REGOLE, "copia", "--template", template, "--target", dir, "--profilo", profilo, "--backend", "--frontend", "--sicurezza-estesa"],
      { encoding: "utf8", timeout: 30000 },
    );
    if (copia.status !== 0) throw new Error(copia.stderr || "copia delle regole fallita");
    const rules = path.join(dir, ".claude", "rules");
    const claude = readFileSync(path.join(dir, "CLAUDE.md"), "utf8").replace(/\r\n/g, "\n").length;
    const totali = { profilo, sempre: 0, conPaths: 0, claude };
    for (const nome of readdirSync(rules).filter((n) => n.endsWith(".md"))) {
      const testo = readFileSync(path.join(rules, nome), "utf8").replace(/\r\n/g, "\n");
      totali[haPaths(testo) ? "conPaths" : "sempre"] += testo.length;
    }
    return totali;
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}
