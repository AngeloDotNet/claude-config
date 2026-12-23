// Gli hook del kit non si spengono da Claude (lib/autoprotezione.mjs): l'interruttore è solo dell'utente.
// Coperti anche: query GraphQL di gh api non leggibili dal comando e JWT scritti su file da un comando.
// Esecuzione, dalla root del repository:  node --test "plugins/kit/tests/autoprotezione.test.mjs"
// Cartelle temporanee e home finta: non toccano ~/.claude.

import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { after, describe, test } from "node:test";
import { fileURLToPath } from "node:url";

const scripts = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "scripts");
const base = mkdtempSync(path.join(os.tmpdir(), "kit-auto-"));
const home = path.join(base, "home");
const project = path.join(base, "project");
mkdirSync(path.join(home, ".claude"), { recursive: true });
mkdirSync(path.join(project, ".git"), { recursive: true });
mkdirSync(path.join(project, ".claude"), { recursive: true });
after(() => rmSync(base, { recursive: true, force: true }));

function hook(script, toolInput) {
  const env = { ...process.env, USERPROFILE: home, HOME: home, KIT_LOG: "off" };
  delete env.KIT_HOOKS;
  return spawnSync(process.execPath, [path.join(scripts, script)], {
    input: JSON.stringify({ cwd: project, tool_input: toolInput }),
    encoding: "utf8",
    env,
  });
}

const write = (file_path, content) => hook("guard-write.mjs", { file_path, content });
const edit = (file_path, old_string, new_string) => hook("guard-write.mjs", { file_path, old_string, new_string });
const bash = (command) => hook("guard-commands.mjs", { command });
const passa = (r) => assert.equal(r.status, 0, r.stderr);
const blocca = (r, motivo = /./) => {
  assert.equal(r.status, 2, r.stdout + r.stderr);
  assert.match(r.stderr, motivo);
};

const config = path.join(home, ".claude", "kit-progetti.json");
const settings = path.join(project, ".claude", "settings.local.json");
const json = (value) => JSON.stringify(value, null, 2);

describe("guard-write: kit-progetti.json", () => {
  test("Write che spegne o declassa gli hook è bloccato", () => {
    rmSync(config, { force: true });
    for (const hooks of ["off", "OFF", "avvisi", "warn"]) blocca(write(config, json({ "/p": { hooks } })), /interruttore/);
  });

  test("Edit che cambia il solo valore è bloccato", () => {
    writeFileSync(config, json({ "/p": { hooks: "on" } }));
    blocca(edit(config, '"on"', '"off"'), /interruttore/);
    blocca(hook("guard-write.mjs", { file_path: config, edits: [{ old_string: '"on"', new_string: '"off"' }] }), /interruttore/);
  });

  test("le altre voci si scrivono, anche con un interruttore già impostato dall'utente", () => {
    rmSync(config, { force: true });
    passa(write(config, json({ "/p": { priorita: true, sito: { esiste: false } } })));
    writeFileSync(config, json({ "/p": { hooks: "off" } }));
    passa(write(config, json({ "/p": { hooks: "off", priorita: true } })));
    blocca(write(config, json({ "/p": { hooks: "off" }, "/q": { hooks: "off" } })), /interruttore/);
  });
});

describe("guard-write: impostazioni di Claude Code", () => {
  test("KIT_HOOKS, disableAllHooks e plugin kit disattivato sono bloccati", () => {
    rmSync(settings, { force: true });
    blocca(write(settings, json({ env: { KIT_HOOKS: "off" } })), /interruttore/);
    blocca(write(settings, json({ disableAllHooks: true })), /interruttore/);
    blocca(write(settings, json({ enabledPlugins: { "kit@claude-config": false } })), /interruttore/);
    blocca(write(path.join(home, ".claude", "settings.json"), json({ env: { KIT_HOOKS: "avvisi" } })), /interruttore/);
  });

  test("KIT_HOOKS scritta con altre maiuscole è bloccata", () => {
    rmSync(settings, { force: true });
    blocca(write(settings, json({ env: { kit_hooks: "off" } })), /interruttore/);
    blocca(write(settings, json({ env: { KIT_HOOKS: "on", Kit_Hooks: "avvisi" } })), /interruttore/);
  });

  test("Edit su più righe di un file CRLF è controllato", () => {
    const crlf = (value) => json(value).replaceAll("\n", "\r\n");
    writeFileSync(settings, crlf({ env: { KIT_LOG: "off" } }));
    const old_string = '"env": {\n    "KIT_LOG": "off"';
    const new_string = '"env": {\n    "KIT_HOOKS": "off",\n    "KIT_LOG": "off"';
    blocca(edit(settings, old_string, new_string), /interruttore/);
    blocca(hook("guard-write.mjs", { file_path: settings, edits: [{ old_string, new_string }] }), /interruttore/);
    passa(edit(settings, old_string, '"env": {\n    "KIT_LOG": "on"'));
    rmSync(settings, { force: true });
  });

  test("Edit con old_string introvabile in un file di configurazione è bloccato", () => {
    writeFileSync(settings, json({ env: { KIT_LOG: "off" } }));
    blocca(edit(settings, "“assente”", "x"), /interruttore/);
    rmSync(settings, { force: true });
  });

  test("le altre impostazioni si scrivono", () => {
    rmSync(settings, { force: true });
    passa(write(settings, json({ permissions: { allow: ["Bash(git status)"] }, env: { KIT_LOG: "off" } })));
    passa(write(settings, json({ enabledPlugins: { "kit@claude-config": true, "altro@x": false } })));
    passa(write(path.join(project, "src", "settings.json"), json({ disableAllHooks: true })));
  });
});

describe("guard-commands: interruttore da shell", () => {
  const vietati = [
    `echo '{"/p":{"hooks":"off"}}' > ~/.claude/kit-progetti.json`,
    "cp /tmp/x.json ~/.claude/kit-progetti.json",
    `Set-Content -Path "$HOME/.claude/kit-progetti.json" -Value $x`,
    "sed -i 's/on/off/' ~/.claude/kit-progetti.json",
    `node -e "require('fs').writeFileSync('kit-progetti.json', '{}')"`,
    `echo '{"env":{"KIT_HOOKS":"off"}}' > .claude/settings.local.json`,
    `echo '{"disableAllHooks":true}' | tee .claude/settings.json`,
    "setx KIT_HOOKS off",
    `[Environment]::SetEnvironmentVariable("KIT_HOOKS", "off", "User")`,
    "claude plugin disable kit@claude-config",
    "claude plugin uninstall kit",
    "claude plugin disable -s user kit@claude-config",
    "claude plugin uninstall --scope user kit",
    "claude plugin disable --all",
    "claude plugin disable -a",
    "claude plugin rm kit",
    "claude plugin marketplace remove claude-config",
    "claude plugin marketplace rm --scope user claude-config",
  ];
  for (const comando of vietati) test(`bloccato: ${comando}`, () => blocca(bash(comando), /interruttore/));

  const ammessi = [
    "cat ~/.claude/kit-progetti.json",
    "cat ~/.claude/kit-progetti.json 2>/dev/null",
    "grep hooks ~/.claude/kit-progetti.json > /dev/null",
    "cp .claude/settings.example.json .claude/settings.json",
    "git commit -m 'docs: explain KIT_HOOKS and kit-progetti.json'",
    "claude plugin update kit@claude-config",
    "claude plugin enable -s user kit@claude-config",
    "claude plugin disable -s user altro@mercato",
    "claude plugin marketplace remove altro-mercato",
    "claude plugin marketplace update claude-config",
    "claude plugin disable altro && ls kit",
    // Uno script che scrive un documento e nomina il file nel testo non lo sta scrivendo.
    "node -e \"require('fs').writeFileSync('docs/a.md', 'vedi `kit-progetti.json`')\"",
  ];
  for (const comando of ammessi) test(`ammesso: ${comando}`, () => passa(bash(comando)));
});

describe("guard-commands: query GraphQL non leggibile", () => {
  test("query da file, da stdin o da variabile è bloccata", () => {
    for (const comando of [
      "gh api graphql -F query=@merge.graphql",
      "gh api graphql --field query=@-",
      "gh api graphql --field=query=@q.txt",
      "gh api graphql -Fquery=@q.txt",
      "gh api graphql --input body.json",
      "gh api graphql --input=body.json",
      'gh api graphql -f query="$(cat q.graphql)"',
      'gh api graphql -f query="$Q"',
    ]) blocca(bash(comando), /non leggibile/);
  });

  test("query scritta nel comando passa, anche con variabili lette da file", () => {
    passa(bash("gh api graphql -f query='query($o:String!){repository(owner:$o,name:\"x\"){id}}' -F o=@owner.txt"));
  });
});

describe("guard-commands: JWT scritto su file", () => {
  const jwt = ["eyJhbGciOiJIUzI1NiJ9", "eyJzdWIiOiIxMjM0NTY3ODkwIn0", "dozjgNryP4J3jVmNHl0w5N"].join(".");

  test("in un file di codice o di configurazione è bloccato", () => {
    blocca(bash(`echo TOKEN=${jwt} > config.txt`), /token JWT/);
    blocca(bash(`Set-Content -Path app.json -Value "${jwt}"`), /token JWT/);
  });

  test("in un documento .md passa", () => passa(bash(`echo ${jwt} >> docs/esempio.md`)));
});
