// Stato del progetto per /kit:stato: profilo, branch, modifiche, issue padre e prossima sub-issue.
// Sola lettura: git e, se il CLAUDE.md dichiara la GitHub CLI, `gh issue list`. Fail-open: ogni voce che non si
// riesce a leggere diventa una riga «non disponibile», mai un errore.

import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { GH_LINE } from "./diagnosi.mjs";
import { git, gitState } from "./git.mjs";
import { kitRoot, projectProfile } from "./text.mjs";

/** Issue aperte con padre e sintesi delle sub-issue, dalla GitHub CLI; null se `gh` non risponde. */
export function ghIssueAperte(root) {
  try {
    const out = execFileSync("gh", ["issue", "list", "--state", "open", "--limit", "200", "--json", "number,title,parent,subIssuesSummary"], {
      cwd: root,
      encoding: "utf8",
      stdio: ["ignore", "pipe", "pipe"],
      timeout: 20000,
    });
    const elenco = JSON.parse(out);
    return Array.isArray(elenco) ? elenco : null;
  } catch {
    return null;
  }
}

/**
 * Issue padre (aperta, con sub-issue, senza padre) e prossima sub-issue (la aperta col numero più basso).
 * Con più padri aperti li restituisce tutti, dal numero più basso.
 */
export function padriEProssime(issue) {
  const padri = issue
    .filter((i) => !i.parent && (i.subIssuesSummary?.total ?? 0) > 0)
    .sort((a, b) => a.number - b.number)
    .map((padre) => {
      const aperte = issue.filter((i) => i.parent?.number === padre.number).sort((a, b) => a.number - b.number);
      return { padre, aperte, prossima: aperte[0] ?? null };
    });
  return padri;
}

function voceBranch(root) {
  const stato = gitState(root);
  if (!stato.versionata) return "la cartella non è un repository git";
  if (stato.staccata) return "HEAD staccata (nessun branch)";
  const parti = [stato.branch];
  const upstream = git(root, ["rev-list", "--left-right", "--count", "@{u}...HEAD"]);
  if (upstream === null) parti.push("nessun upstream");
  else {
    const [indietro, avanti] = upstream.trim().split(/\s+/).map(Number);
    parti.push(indietro || avanti ? `${avanti} commit avanti, ${indietro} indietro rispetto al remoto` : "allineato al remoto");
  }
  const modifiche = (git(root, ["status", "--porcelain"]) ?? "").split("\n").filter(Boolean).length;
  parti.push(modifiche ? `${modifiche} ${modifiche === 1 ? "file modificato o non tracciato" : "file modificati o non tracciati"}` : "albero pulito");
  if (stato.inCorso) parti.push("merge o rebase in corso");
  return parti.join("; ");
}

function vociIssue(root, claudeMd, ghFn) {
  if (!GH_LINE.test(claudeMd)) {
    const locale = existsSync(path.join(root, ".claude", "piano-locale.md"));
    return [["Issue", locale ? "GitHub CLI non dichiarata: il piano è nel file locale .claude/piano-locale.md" : "GitHub CLI non dichiarata (riga assente o «no» nel CLAUDE.md): nessuna issue letta"]];
  }
  if (!/installata:\*\* s[ìi]/i.test(claudeMd)) return [["Issue", "GitHub CLI dichiarata «no» nel CLAUDE.md: nessuna issue letta"]];
  const issue = ghFn(root);
  if (issue === null) return [["Issue", "non disponibile (gh non risponde o non è autenticata: lancia /kit:diagnosi)"]];
  const gruppi = padriEProssime(issue);
  if (!gruppi.length) return [["Issue padre", "nessuna issue padre aperta con sub-issue"]];
  const voci = [];
  for (const { padre, aperte, prossima } of gruppi) {
    const s = padre.subIssuesSummary;
    voci.push(["Issue padre", `#${padre.number} ${padre.title} (${s.completed} di ${s.total} sub-issue chiuse)`]);
    voci.push(["Prossima sub-issue", prossima ? `#${prossima.number} ${prossima.title} (${aperte.length} ${aperte.length === 1 ? "aperta" : "aperte"}, in ordine di numero)` : "nessuna aperta: il piano è concluso"]);
  }
  return voci;
}

/** Voci dello stato come coppie [voce, testo]. `gh` si sostituisce nei test. */
export function stato({ cwd = process.cwd(), gh = ghIssueAperte } = {}) {
  const root = kitRoot(cwd);
  if (!root) return [["Progetto", `${path.resolve(cwd)} non usa le regole del kit (manca .claude/rules/core.md)`]];
  let claudeMd = "";
  try {
    claudeMd = readFileSync(path.join(root, "CLAUDE.md"), "utf8");
  } catch {
    // CLAUDE.md assente: la riga della GitHub CLI risulta non dichiarata
  }
  return [["Progetto", root], ["Profilo", projectProfile(root)], ["Branch", voceBranch(root)], ...vociIssue(root, claudeMd, gh)];
}

/** Testo finale, una riga per voce. */
export function formattaStato(voci) {
  return ["Stato del progetto (sola lettura)", ...voci.map(([voce, testo]) => `${voce}: ${testo}`)].join("\n");
}
