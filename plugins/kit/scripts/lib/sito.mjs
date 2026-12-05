// Sito di documentazione di un progetto (core.md §5b). Legge la voce `sito` in
// ~/.claude/kit-progetti.json e decide due cose:
// - siteQuestion: la domanda sulla wiki, finché la voce manca o dice `esiste: false` senza `chiesto`,
//   al primo prompt di ogni sessione e mai nel profilo `mini` (usato da prompt-start.mjs,
//   UserPromptSubmit: il testo finisce nel contesto di Claude).
// - siteReminder: il promemoria a fine risposta, se CHANGELOG.md o README.md del progetto sono
//   modificati, la voce ha `esiste: true` e la cartella del sito non ha modifiche non committate
//   (usato da session-close.mjs, Stop: solo un messaggio all'utente, non blocca).
// Fail-open: nessuna funzione lancia eccezioni verso il chiamante.

import { existsSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { projectKey } from "./rules.mjs";
import { projectProfile, projectUsesKit } from "./text.mjs";
import { gitRun, readJson } from "./io.mjs";

/** File della configurazione personale (fuori dai repository). */
export function configFile() {
  return path.join(os.homedir(), ".claude", "kit-progetti.json");
}

/** Configurazione letta dal disco; oggetto vuoto se manca, è illeggibile o non è un oggetto. */
export function readConfig() {
  try {
    const file = configFile();
    if (!existsSync(file)) return {};
    const data = readJson(file);
    return data && typeof data === "object" && !Array.isArray(data) ? data : {};
  } catch {
    return {};
  }
}

/** Radice del repository che contiene `cwd`; se git non risponde, `cwd` stesso. */
export function repoRoot(cwd) {
  try {
    return gitRun(cwd, ["rev-parse", "--show-toplevel"]).trim();
  } catch {
    return cwd;
  }
}

/** Percorsi modificati non committati di un repository (relativi alla radice), o null se non è git. */
export function changedPaths(dir) {
  try {
    const out = gitRun(dir, ["status", "--porcelain", "-uall"]);
    return out
      .split("\n")
      .filter((l) => l.length > 3)
      .map((l) => l.slice(3).split(" -> ").pop().replace(/^"|"$/g, "").replace(/\\/g, "/"));
  } catch {
    return null;
  }
}

/** Voce `sito` del progetto (radice del repository), o undefined se manca. */
export function siteEntry(root, config) {
  const entry = config[projectKey(root)];
  return entry && typeof entry === "object" ? entry.sito : undefined;
}

/**
 * Domanda sulla wiki, o null se non serve. Serve solo nei progetti con il kit, con un profilo diverso da
 * `mini` (dove `documentazione.md` non è caricato), e se la voce manca o dice `esiste: false` senza
 * `chiesto: true` (dopo un «no» la domanda non torna). Con `session` ({ sessionId, state }) la si pone
 * una volta per sessione: il marcatore sta in `state[<progetto>#sito]`, che va salvato da chi chiama;
 * senza risposta torna alla sessione successiva.
 */
export function siteQuestion(cwd, config = readConfig(), knownRoot = null, session = null) {
  if (!projectUsesKit(cwd)) return null;
  const root = knownRoot ?? repoRoot(cwd);
  if (projectProfile(root) === "mini") return null;
  const sito = siteEntry(root, config);
  if (sito && typeof sito === "object") {
    if (sito.esiste === true) return null;
    if (sito.esiste === false && sito.chiesto === true) return null;
  }
  const key = projectKey(root);
  if (session?.state) {
    const markerKey = `${key}#sito`;
    const id = session.sessionId || "unknown";
    if (session.state[markerKey] === id) return null;
    session.state[markerKey] = id;
  }
  return (
    `[Sito di documentazione: domanda da fare] Nella voce di questo progetto in ~/.claude/kit-progetti.json ` +
    `manca la risposta sulla wiki o sul sito di documentazione dedicato (core.md §5b). Prima di rispondere ` +
    `poni UNA SOLA domanda: esiste una wiki dedicata a questo progetto (sì/no)? ` +
    `Se la risposta è sì, alla risposta successiva chiedi il percorso assoluto della cartella ` +
    `(con / al posto di \\). Dopo la risposta aggiorna solo la voce di questo progetto, chiave "${key}" ` +
    `(crea il file se non esiste, senza toccare le altre voci): ` +
    `sì → "sito": { "esiste": true, "percorso": "<percorso>" }; ` +
    `no → "sito": { "esiste": false, "chiesto": true }. ` +
    `Non ripetere la domanda dopo la risposta. Se c'è già un'altra domanda in sospeso, pon questa solo dopo averne ricevuto la risposta.`
  );
}

/**
 * Promemoria di fine risposta, o null. Scatta solo se il progetto ha CHANGELOG.md o README.md
 * modificati, la voce dice `esiste: true` con un percorso e la cartella del sito è un repository
 * git senza modifiche non committate. Se la cartella del sito non è git, non dice nulla.
 */
/** `known`: { root, changes } già calcolati dal chiamante (session-close), per non rilanciare git. */
export function siteReminder(cwd, config = readConfig(), known = {}) {
  if (!projectUsesKit(cwd)) return null;
  const root = known.root ?? repoRoot(cwd);
  const sito = siteEntry(root, config);
  if (!sito || sito.esiste !== true || typeof sito.percorso !== "string" || !sito.percorso) return null;

  const projectChanges = known.changes ?? changedPaths(root) ?? [];
  if (!projectChanges.some((p) => /^(CHANGELOG|README)\.md$/i.test(p))) return null;

  const siteChanges = changedPaths(sito.percorso);
  if (siteChanges === null || siteChanges.length) return null;

  return (
    `Sito di documentazione: CHANGELOG.md o README.md di questo progetto sono cambiati, ma il sito ` +
    `${sito.percorso} non ha modifiche. Aggiornalo se le pagine descrivono ciò che è cambiato (core.md §5b).`
  );
}
