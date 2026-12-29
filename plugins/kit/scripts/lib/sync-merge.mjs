// L'unico merge di PR consentito a Claude (git-flusso.md, «Integrazione GitHub»; ADR 0018): la PR di
// sincronizzazione bugfix/sync-main-into-develop* verso develop, con merge commit, il cui contenuto è
// esattamente il merge di origin/main in origin/develop. Fail closed: ogni dubbio o errore è un blocco.
// La CI della PR la legge Claude prima del merge (gh pr checks, skill pr): qui non si controlla.

import { execFileSync } from "node:child_process";
import os from "node:os";
import { gitOptions } from "./io.mjs";

// Forma fissa, da sola sulla riga: nessun cd, variabile d'ambiente, concatenazione o altra opzione può
// cambiare il repository verificato o il modo del merge.
const FORM = /^[ \t]*gh pr merge ([1-9]\d*) --merge --match-head-commit ([0-9a-f]{40})\s*$/;
const SYNC_HEAD = /^bugfix\/sync-main-into-develop(-\d+)?$/;

// La somma resta sotto il timeout dell'hook (hooks.json): un hook scaduto non blocca.
const TIMEOUTS = { gh: 10000, fetch: 15000, git: 3000 };

function defaultRun(program, args, cwd, input) {
  const timeout = program === "gh" ? TIMEOUTS.gh : args.includes("fetch") ? TIMEOUTS.fetch : TIMEOUTS.git;
  // GIT_GRAFT_FILE: la parentela si legge dai commit veri, non da .git/info/grafts.
  const env = { GIT_GRAFT_FILE: os.devNull };
  return execFileSync(program, args, gitOptions({ cwd, timeout, input, env }));
}

/** La PR deve stare nello stesso repository GitHub contro cui si verifica il contenuto (origin). */
function sameRepository(prUrl, originUrl) {
  const { hostname, pathname } = new URL(prUrl);
  const [owner, repo] = pathname.split("/").slice(1);
  const origin = /^(?:https:\/\/(?:[^@/]+@)?|ssh:\/\/git@|git@)([^/:]+)[:/]([^/]+)\/([^/]+?)(?:\.git)?\/?$/.exec(originUrl);
  return Boolean(origin) && `${origin[1]}/${origin[2]}/${origin[3]}`.toLowerCase() === `${hostname}/${owner}/${repo}`.toLowerCase();
}

/** Motivo del blocco, o null se il comando è il merge di sincronizzazione ammesso. */
export function syncMergeProblem(command, cwd, run = defaultRun) {
  const form = FORM.exec(command ?? "");
  if (!form) return "forma del comando non ammessa";
  if (process.env.GH_REPO || process.env.GH_HOST) return "GH_REPO o GH_HOST impostate";
  const [, number, sha] = form;
  // --no-replace-objects: con git replace l'hook leggerebbe un commit diverso da quello che GitHub unisce.
  const git = (...args) => run("git", ["--no-replace-objects", ...args], cwd).trim();
  try {
    const pr = JSON.parse(run("gh", ["pr", "view", number, "--json", "state,url,baseRefName,headRefName,headRefOid,isCrossRepository"], cwd));
    if (pr.state !== "OPEN") return "la PR non è aperta";
    if (pr.baseRefName !== "develop") return "la base della PR non è develop";
    if (!SYNC_HEAD.test(pr.headRefName ?? "")) return "la testa della PR non è un branch di sincronizzazione";
    if (pr.isCrossRepository !== false) return "la PR viene da un altro repository";
    if (pr.headRefOid !== sha) return "la testa della PR non è il commit indicato";
    if (!sameRepository(pr.url, git("remote", "get-url", "origin"))) return "la PR non è nel repository di origin";
    // Refspec esplicite: quelle configurate potrebbero lasciare vecchi i riferimenti confrontati.
    const refs = ["develop", "main"].map((b) => `+refs/heads/${b}:refs/remotes/origin/${b}`);
    git("fetch", "--quiet", "origin", ...refs);
    // Un driver di merge locale (attributo merge) può produrre un contenuto a piacere: blocco.
    const differing = git("diff", "--name-only", "--no-renames", "-z", "origin/develop", "origin/main");
    const attributes = run("git", ["check-attr", "--stdin", "-z", "merge"], cwd, differing).split("\0");
    if (attributes.some((value, i) => i % 3 === 2 && !["unspecified", "set", "unset"].includes(value))) {
      return "attributo merge con un driver su un file da unire";
    }
    // Esce con 1 in caso di conflitti: execFileSync lancia e si blocca. Le opzioni -c tolgono il driver
    // predefinito e la rinormalizzazione (che eseguirebbe i filtri locali).
    const merge = ["-c", "merge.default=text", "-c", "merge.renormalize=false", "merge-tree", "--write-tree"];
    const expected = git(...merge, "origin/develop", "origin/main").split("\n")[0];
    // Il commit grezzo: albero e padri così come sono scritti.
    const header = git("cat-file", "commit", sha).split("\n\n")[0].split("\n");
    const field = (name) => header.filter((l) => l.startsWith(`${name} `)).map((l) => l.slice(name.length + 1));
    if (field("tree")[0] !== expected) return "il contenuto non è il merge di main in develop";
    const parents = field("parent");
    const main = git("rev-parse", "origin/main");
    if (parents.length !== 2 || !parents.includes(main)) return "la testa non è un merge commit di main";
    git("merge-base", "--is-ancestor", parents.find((p) => p !== main) ?? main, "origin/develop");
    return null;
  } catch {
    return "verifica non riuscita";
  }
}
