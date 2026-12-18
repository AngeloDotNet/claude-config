// Misura i tempi degli hook del kit: node plugins/kit/scripts/tempi.mjs [ripetizioni]
// Non è un hook. Lancia ogni hook come fa Claude Code (processo Node, JSON su stdin) in una cartella e in una
// home temporanee, quindi non tocca il repository né ~/.claude. Riporta mediana e massimo in millisecondi,
// con l'avvio a vuoto di Node come riferimento: la differenza è il costo dell'hook.
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const scripts = path.dirname(fileURLToPath(import.meta.url));
const ripetizioni = Math.max(3, Number(process.argv[2]) || 15);

const base = mkdtempSync(path.join(os.tmpdir(), "kit-tempi-"));
const home = path.join(base, "home");
const progetto = path.join(base, "progetto");
mkdirSync(path.join(home, ".claude"), { recursive: true });
mkdirSync(path.join(progetto, ".git"), { recursive: true });

const env = { ...process.env, USERPROFILE: home, HOME: home, KIT_LOG: "off" };
delete env.KIT_HOOKS;

const prove = [
  ["session-start", { cwd: progetto, source: "startup" }],
  ["prompt-start", { cwd: progetto, prompt: "ciao" }],
  ["limit-one-question", { cwd: progetto, tool_input: { questions: [{ question: "a" }] } }],
  ["guard-commands", { cwd: progetto, tool_input: { command: "git status" } }],
  ["guard-write", { cwd: progetto, tool_input: { file_path: path.join(progetto, "a.txt"), content: "ciao" } }],
  ["check-write", { cwd: progetto, tool_input: { file_path: path.join(progetto, "a.txt"), content: "ciao" } }],
  ["session-close", { cwd: progetto }],
];

function tempo(args, input) {
  const t0 = process.hrtime.bigint();
  spawnSync(process.execPath, args, { input, encoding: "utf8", env });
  return Number(process.hrtime.bigint() - t0) / 1e6;
}

const mediana = (v) => [...v].sort((a, b) => a - b)[Math.floor(v.length / 2)];
const riga = (nome, v) => `${nome.padEnd(20)} mediana ${mediana(v).toFixed(0).padStart(5)} ms   massimo ${Math.max(...v).toFixed(0).padStart(5)} ms`;

try {
  console.log(`Tempi degli hook (${ripetizioni} esecuzioni ciascuno, ${process.platform}, Node ${process.version})`);
  const vuoto = Array.from({ length: ripetizioni }, () => tempo(["-e", ""], ""));
  console.log(riga("node a vuoto", vuoto));
  for (const [nome, input] of prove) {
    const json = JSON.stringify(input);
    const v = Array.from({ length: ripetizioni }, () => tempo([path.join(scripts, `${nome}.mjs`)], json));
    console.log(riga(nome, v) + `   (+${(mediana(v) - mediana(vuoto)).toFixed(0)} ms sull'avvio)`);
  }
} finally {
  rmSync(base, { recursive: true, force: true });
}
