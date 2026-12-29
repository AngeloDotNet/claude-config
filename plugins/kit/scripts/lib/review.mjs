// Cosa va rivisto prima della PR e se è già stato rivisto (issue #353).
// Il lavoro corrente è: commit del branch rispetto al branch di partenza, modifiche non committate e file non tracciati.
// La prova è l'impronta di ogni file di codice esaminato, così resta valida anche dopo il commit.

import { existsSync, readFileSync, statSync, writeFileSync } from "node:fs";
import path from "node:path";
import { git } from "./git.mjs";

const REGISTRO = "kit-review.json";

/** Vero per README, changelog e guide. Regole, skill, template e `CLAUDE.md` non contano: cambiano il comportamento. */
export function documentazione(file) {
  if (/(^|\/)(\.claude|_template|skills)\//.test(file)) return false;
  // Solo senza estensione o in .md e .txt (anche con la lingua): `Security.cs` è codice.
  if (/(^|\/)(README|CHANGELOG|CHANGES|CONTRIBUTING|SECURITY|LICENSE)((\.[a-z]{2}(-[a-z]{2})?)?\.(md|txt))?$/i.test(file)) return true;
  return /^docs\/.*\.(md|png|jpe?g|svg|gif)$/i.test(file);
}

function radice(cartella) {
  const top = git(cartella, ["rev-parse", "--show-toplevel"]);
  if (top === null) throw new Error("la cartella non è un repository git");
  return top.trim();
}

/** Elenco da un output di git separato da NUL; un comando fallito è un errore, non un elenco vuoto. */
function elenco(repo, args) {
  const uscita = git(repo, args);
  if (uscita === null) throw new Error(`git ${args[0]} non riuscito`);
  return uscita.split("\0").filter(Boolean);
}

function lavoroCorrente(repo, base) {
  const partenza = [`origin/${base}`, base]
    .map((ref) => git(repo, ["merge-base", ref, "HEAD"]))
    .find((commit) => commit !== null);
  if (partenza === undefined) throw new Error(`branch di partenza non trovato: ${base}`);
  const tutti = [
    ...elenco(repo, ["diff", "--name-only", "--no-renames", "-z", partenza.trim()]),
    ...elenco(repo, ["ls-files", "--others", "--exclude-standard", "-z"]),
  ];
  return [...new Set(tutti)].sort();
}

/** Commit del repository nella cartella; se non è inizializzato, il riferimento nell'indice. */
function commitDi(repo, nome) {
  const cartella = path.join(repo, nome);
  if (existsSync(path.join(cartella, ".git"))) return git(cartella, ["rev-parse", "HEAD"]) ?? "senza commit";
  return git(repo, ["ls-files", "-s", "--", nome]);
}

function impronte(repo, nomi) {
  return Object.fromEntries(
    nomi.map((nome) => {
      if (!existsSync(path.join(repo, nome))) return [nome, "cancellato"];
      const percorso = path.join(repo, nome);
      // Submodule o repository annidato: git non calcola l'impronta di una cartella, vale il suo commit.
      const hash = statSync(percorso).isDirectory() ? commitDi(repo, nome) : git(repo, ["hash-object", "--", nome]);
      if (hash === null) throw new Error(`impronta non calcolabile: ${nome}`);
      return [nome, hash.trim()];
    }),
  );
}

const percorsoRegistro = (repo) => path.resolve(repo, git(repo, ["rev-parse", "--git-path", REGISTRO]).trim());

function registrate(repo) {
  try {
    return JSON.parse(readFileSync(percorsoRegistro(repo), "utf8"));
  } catch {
    return null;
  }
}

/** { daRivedere, documenti, esito } con esito «nessuna modifica», «solo documentazione», «già rivisto» o «da rivedere». */
export function stato(cartella, base) {
  const repo = radice(cartella);
  const tutti = lavoroCorrente(repo, base);
  const daRivedere = tutti.filter((nome) => !documentazione(nome));
  const documenti = tutti.filter(documentazione);
  let esito = "da rivedere";
  if (tutti.length === 0) esito = "nessuna modifica";
  else if (daRivedere.length === 0) esito = "solo documentazione";
  else if (JSON.stringify(registrate(repo)) === JSON.stringify(impronte(repo, daRivedere))) esito = "già rivisto";
  return { daRivedere, documenti, esito };
}

/** Registra come rivisto il codice com'è ora. Il registro sta dentro `.git`, quindi non entra mai in un commit. */
export function segna(cartella, base) {
  const repo = radice(cartella);
  const nomi = lavoroCorrente(repo, base).filter((nome) => !documentazione(nome));
  writeFileSync(percorsoRegistro(repo), JSON.stringify(impronte(repo, nomi)));
  return nomi;
}
