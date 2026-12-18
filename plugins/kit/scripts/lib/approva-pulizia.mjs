// Riconoscimento e decisione dell'hook approve-cleanup: la cancellazione di un branch di lavoro si approva
// da sola solo se la sua PR risulta mergiata e il branch non ha commit successivi a quelli della PR.
// Sono funzioni pure: `gh` e `git` arrivano da fuori (`dip`), così i test non li eseguono.
//
// Principio: l'approvazione è stretta e tutto il resto passa al flusso normale dei permessi. Un comando che
// non è esattamente una cancellazione semplice di branch di lavoro non riceve nessuna decisione (null); uno
// che lo è ma non si riesce a dimostrare sicuro riceve «ask», mai «deny»: negare spetta a guard-commands.

/** Branch di lavoro (stessa regola di guard-commands.mjs): mai main, develop o altro. */
const WORK_BRANCH = /^(feature|bugfix|release|hotfix)\/\w[\w./-]*$/;

/** Un token del comando: niente virgolette, spazi, variabili, redirezioni, pipe, sostituzioni o jolly. */
const TOKEN_SICURO = /^[A-Za-z0-9._/:@+=-]+$/;

/** Branch di destinazione di una PR che rende sicura la cancellazione del branch di lavoro. */
const BASI_AMMESSE = new Set(["develop", "main"]);

/** Oltre questo numero di branch in un solo comando non si decide: ogni branch costa una chiamata a `gh`. */
export const MAX_RAMI = 5;

const FLAG_BRANCH = new Set(["-d", "-D", "--delete", "-f", "--force"]);

/** Restituisce `{ tipo, rami }` se i rami sono tutti di lavoro e in numero ammesso, altrimenti null. */
function esito(tipo, rami) {
  if (rami.length === 0 || rami.length > MAX_RAMI) return null;
  return rami.every((r) => WORK_BRANCH.test(r)) ? { tipo, rami } : null;
}

/** `git branch -d|-D|--delete <rami>`, con al più `-f`/`--force`; qualunque altro flag (per esempio `-r`) non è riconosciuto. */
function riconosciBranch(resto) {
  const flag = resto.filter((t) => t.startsWith("-"));
  const rami = resto.filter((t) => !t.startsWith("-"));
  if (flag.some((f) => !FLAG_BRANCH.has(f))) return null;
  if (!flag.some((f) => f === "-d" || f === "-D" || f === "--delete")) return null;
  return esito("locale", rami);
}

/** `git push origin --delete <rami>` oppure `git push origin :<ramo> ...`; solo il remoto `origin`, nessun altro flag. */
function riconosciPush(resto) {
  const flag = resto.filter((t) => t.startsWith("-"));
  const posizionali = resto.filter((t) => !t.startsWith("-"));
  if (flag.some((f) => f !== "--delete" && f !== "-d")) return null;
  if (posizionali[0] !== "origin") return null;
  const rif = posizionali.slice(1);
  if (flag.length > 0) return rif.some((r) => r.startsWith(":")) ? null : esito("remoto", rif);
  if (rif.length === 0 || rif.some((r) => !r.startsWith(":"))) return null;
  return esito("remoto", rif.map((r) => r.slice(1)));
}

/**
 * Riconosce una cancellazione semplice di branch di lavoro: un solo comando `git branch -d/-D` o
 * `git push origin --delete`, senza opzioni globali (`-C`, `-c`), concatenazioni né sostituzioni.
 * Restituisce `{ tipo: "locale" | "remoto", rami: string[] }` oppure null.
 */
export function riconosciPulizia(comando) {
  if (typeof comando !== "string") return null;
  const testo = comando.trim();
  if (!testo || testo.length > 300) return null;
  const token = testo.split(/ +/);
  if (token.some((t) => !TOKEN_SICURO.test(t))) return null;
  if (token[0] !== "git") return null;
  const [, sotto, ...resto] = token;
  if (sotto === "branch") return riconosciBranch(resto);
  if (sotto === "push") return riconosciPush(resto);
  return null;
}

/** Verifica un branch con `dip` e restituisce `{ ok, motivo }`: ok solo se si dimostra che non si perde lavoro. */
function verificaRamo(tipo, ramo, dip) {
  let prs;
  try {
    prs = dip.prs(ramo);
  } catch {
    prs = null;
  }
  if (!Array.isArray(prs)) return { ok: false, motivo: `${ramo}: non riesco a leggere le sue PR con gh, conferma a mano` };

  const aperta = prs.find((p) => p.state === "OPEN");
  if (aperta) return { ok: false, motivo: `${ramo}: la PR #${aperta.number} è ancora aperta` };

  const mergiate = prs.filter((p) => p.state === "MERGED" && BASI_AMMESSE.has(p.baseRefName) && typeof p.headRefOid === "string" && p.headRefOid);
  if (mergiate.length === 0) return { ok: false, motivo: `${ramo}: nessuna PR mergiata verso develop o main` };

  const rif = tipo === "locale" ? `refs/heads/${ramo}` : `refs/remotes/origin/${ramo}`;
  let punta;
  try {
    punta = dip.punta(rif);
  } catch {
    punta = null;
  }
  if (!punta) return { ok: false, motivo: `${ramo}: non trovo ${tipo === "locale" ? "il branch locale" : `origin/${ramo} (serve git fetch)`}` };

  // Il branch non deve avere commit oltre quelli della PR mergiata (un nome riusato dopo il merge perderebbe lavoro).
  const pr = mergiate.find((p) => {
    if (p.headRefOid === punta) return true;
    try {
      return dip.antenato(punta, p.headRefOid) === true;
    } catch {
      return false;
    }
  });
  if (!pr) return { ok: false, motivo: `${ramo}: ha commit successivi a quelli della PR mergiata` };
  return { ok: true, motivo: `${ramo}: PR #${pr.number} mergiata verso ${pr.baseRefName}` };
}

/**
 * Decide per `comando`. Restituisce null se non è una cancellazione riconosciuta (nessuna decisione: valgono
 * i permessi normali), oppure `{ decisione: "allow" | "ask", motivo }`: «allow» solo se ogni branch è verificato.
 * `dip` fornisce `prs(ramo)` (PR del branch, da `gh`), `punta(rif)` (commit a cui punta un riferimento, o falsy)
 * e `antenato(a, b)` (a è antenato di b).
 */
export function decidiPulizia(comando, dip) {
  const r = riconosciPulizia(comando);
  if (!r) return null;
  const motivi = [];
  for (const ramo of r.rami) {
    const v = verificaRamo(r.tipo, ramo, dip);
    if (!v.ok) return { decisione: "ask", motivo: v.motivo };
    motivi.push(v.motivo);
  }
  return { decisione: "allow", motivo: motivi.join("; ") };
}
