// Segreti riconoscibili dal solo testo, in qualunque file o comando (security.md, «Dati e Segreti»).
// Condiviso da guard-write.mjs (contenuto scritto con Write, Edit, MultiEdit, NotebookEdit) e da
// guard-commands.mjs (comandi che scrivono su file). Solo formati con un prefisso o una struttura certa,
// per tenere bassi i falsi positivi; i valori nelle chiavi di configurazione li controlla guard-write.

// Formato del segreto e descrizione per il messaggio di blocco.
const STRONG_SECRETS = [
  [/-----BEGIN ([A-Z0-9]+ )?PRIVATE KEY-----/, "chiave privata PEM"],
  [/\bAKIA[0-9A-Z]{16}\b/, "chiave di accesso AWS"],
  [/\b(ghp|gho|ghu|ghs|ghr)_[A-Za-z0-9]{36,}\b/, "token GitHub"],
  [/\bgithub_pat_[A-Za-z0-9_]{40,}\b/, "token GitHub (fine-grained)"],
  [/\bxox[abposr]-[A-Za-z0-9-]{10,}/, "token Slack"],
  [/\b(sk|rk)_live_[A-Za-z0-9]{16,}\b/, "chiave Stripe di produzione"],
  [/\bAccountKey=[A-Za-z0-9+/]{40,}={0,2}/, "chiave di un account di archiviazione (AccountKey)"],
  [/_authToken\s*=\s*(?!\$\{)[A-Za-z0-9._~+/-]{16,}/, "token npm (_authToken)"],
];

// Token JWT completo (intestazione, contenuto e firma): bloccato fuori dai file .md, dove si usa come esempio.
const JWT = /\beyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}/;

/** Descrizioni dei segreti trovati nel testo (lista vuota = nessuno). `withJwt` aggiunge il controllo dei JWT. */
export function strongSecretFindings(text, { withJwt = true } = {}) {
  const found = STRONG_SECRETS.filter(([re]) => re.test(text)).map(([, label]) => label);
  if (withJwt && JWT.test(text)) found.push("token JWT completo");
  return found;
}
