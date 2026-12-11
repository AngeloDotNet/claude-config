// Test dei hook di controllo di kit: guard-commands (git e gh), guard-secrets.
// Ogni hook è eseguito come processo con l'input JSON su stdin, come fa Claude Code.
// Eseguire con: node --test plugins/kit/tests/guards.test.mjs

import { test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const scripts = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "scripts");

function run(script, input) {
  const r = spawnSync(process.execPath, [path.join(scripts, script)], {
    input: JSON.stringify(input),
    encoding: "utf8",
    timeout: 15000,
    env: { ...process.env, KIT_LOG: "off" }, // i blocchi dei test non vanno nel registro reale (lib/blocchi.mjs)
  });
  return { code: r.status, err: r.stderr ?? "", out: r.stdout ?? "" };
}

const bash = (command) => run("guard-commands.mjs", { tool_input: { command }, cwd: os.tmpdir() });
const secrets = (file_path, content) => run("guard-write.mjs", { tool_input: { file_path, content } });
const editSecrets = (file_path, new_string) => run("guard-write.mjs", { tool_input: { file_path, old_string: "", new_string } });


// --- git: messaggi di commit (Conventional Commits) ---

test("commit: messaggio Conventional Commits valido passa", () => {
  assert.equal(bash('git commit -m "feat(orders): add export endpoint"').code, 0);
});

test("commit: messaggio generico bloccato", () => {
  const r = bash('git commit -m "update"');
  assert.equal(r.code, 2);
  assert.match(r.err, /non segue tipo\(scope\)/);
});

test("commit: maiuscola, punto finale e oggetto lungo non sono controllati dall'hook", () => {
  assert.equal(bash('git commit -m "fix: Sistemo il bug"').code, 0);
  assert.equal(bash('git commit -m "fix: sistemo il bug."').code, 0);
  assert.equal(bash(`git commit -m "feat: ${"a".repeat(70)}"`).code, 0);
});

test("commit: messaggio letto da heredoc, valido passa e non valido bloccato", () => {
  const good = "git commit -m \"$(cat <<'EOF'\nfeat(auth): add refresh rotation\n\nBody.\nEOF\n)\"";
  const bad = "git commit -m \"$(cat <<'EOF'\nupdate stuff\nEOF\n)\"";
  assert.equal(bash(good).code, 0);
  assert.equal(bash(bad).code, 2);
});

test("commit: here-string di PowerShell (@'...'@ e @\"...\"@), valido passa e non valido bloccato", () => {
  assert.equal(bash("git commit -m @'\nfeat(auth): add rotation\n\nBody.\n'@").code, 0);
  assert.equal(bash("git commit -m @'\r\nfix(api): handle null\r\n\r\nBody.\r\n'@").code, 0);
  assert.equal(bash('git commit -m @"\nfix: handle null\n"@').code, 0);
  const bad = bash("git commit -m @'\nupdate stuff\n'@");
  assert.equal(bad.code, 2);
  assert.match(bad.err, /"update stuff" non segue/);
});

test("commit: un heredoc di un altro comando della riga non è letto come messaggio", () => {
  assert.equal(bash("cat > f.txt <<'EOF'\nhello world\nEOF\ngit commit -m \"feat: add f\"").code, 0);
  assert.equal(bash("cat > f.txt <<'EOF'\nfeat: ok\nEOF\ngit commit -m \"update\"").code, 2);
  // Due heredoc con lo stesso delimitatore: conta quello del commit.
  const both = "cat > f.txt <<'EOF'\nhello\nEOF\ngit commit -m \"$(cat <<'EOF'\nfeat: add f\nEOF\n)\"";
  assert.equal(bash(both).code, 0);
});

test("commit: messaggio da heredoc su stdin (-F -) controllato", () => {
  assert.equal(bash("git commit -F - <<'EOF'\nupdate stuff\nEOF").code, 2);
  assert.equal(bash("git commit -F - <<'EOF'\nchore(repo): tidy\nEOF").code, 0);
});

test("continuazione di riga di PowerShell (backtick a fine riga): il comando unito è controllato", () => {
  assert.equal(bash("git push `\n--force").code, 2);
  assert.equal(bash("git push origin feature/x `\r\n  --force").code, 2);
  assert.equal(bash("git push origin feature/x `\n  --set-upstream").code, 0);
  // In bash il backtick apre una sostituzione: resta controllata.
  assert.equal(bash("echo `\ngit push --force\n`").code, 2);
});

test("sostituzione $(...) dentro virgolette doppie: il contenuto è controllato, tra virgolette singole no", () => {
  assert.equal(bash('echo "$(git push --force)"').code, 2);
  assert.equal(bash('echo "$(echo "(x)"; git reset --hard)"').code, 2);
  assert.equal(bash('git commit -m "docs: note $(date)"').code, 0);
  assert.equal(bash("git commit -m 'docs: $(git push --force) literal'").code, 0);
});

test("commit: messaggio con -sm, -qm, --message= e -m attaccato controllato", () => {
  for (const flag of ["-sm", "-qm", "-qsm"]) {
    assert.equal(bash(`git commit ${flag} "update"`).code, 2, flag);
    assert.equal(bash(`git commit ${flag} "feat(orders): add export"`).code, 0, flag);
  }
  assert.equal(bash('git commit --message="update"').code, 2);
  assert.equal(bash('git commit --message="fix: handle null"').code, 0);
  assert.equal(bash('git commit -m"update"').code, 2);
  assert.equal(bash('git commit -sm"fix: handle null"').code, 0);
  // -S<chiave> non è un messaggio.
  assert.equal(bash("git commit -Smykey --amend --no-edit").code, 0);
});

test("commit -n (forma corta di --no-verify) bloccato; push -n (dry run) consentito", () => {
  assert.equal(bash('git commit -n -m "fix: x"').code, 2);
  assert.equal(bash('git commit -anm "fix: x"').code, 2);
  assert.equal(bash("git push -n origin feature/x").code, 0);
});

test("--no-verify: bloccato sui comandi che lo eseguono, non su quelli che lo stampano", () => {
  assert.equal(bash("git push --no-verify").code, 2);
  assert.equal(bash("npm run release --no-verify").code, 2);
  assert.equal(bash("echo --no-verify").code, 0);
  assert.equal(bash("Write-Host --no-verify").code, 0);
});

test("commit: 'git push' dentro il corpo del messaggio non viene bloccato", () => {
  assert.equal(bash('git commit -m "docs: git push"').code, 0);
});

test("commit: senza -m (editor) nessun blocco sul messaggio", () => {
  assert.equal(bash("git commit --amend --no-edit").code, 0);
});

// --- git: scarto delle modifiche non committate ---

test("checkout e restore sull'intero albero bloccati; file per nome e --staged consentiti", () => {
  for (const cmd of ["git checkout -- .", "git checkout .", "git checkout HEAD -- .", "git checkout -- :/", "git checkout -f", "git checkout -f develop",
    "git restore .", "git restore -- .", "git restore --source HEAD~1 .", "git restore -SW .", "git restore --staged --worktree ."]) {
    assert.equal(bash(cmd).code, 2, cmd);
  }
  for (const cmd of ["git checkout -- src/a.cs", "git checkout develop", "git checkout -b feature/x", "git restore src/a.cs",
    "git restore --staged .", "git restore -S src/a.cs", "git checkout -- 'a file.cs'"]) {
    assert.equal(bash(cmd).code, 0, cmd);
  }
});

// --- git: staging sicuro ---

test("add: git add -A, --all e . bloccati", () => {
  assert.equal(bash("git add -A").code, 2);
  assert.equal(bash("git add --all").code, 2);
  assert.equal(bash("git add .").code, 2);
});

test("add: file per nome passa, file sensibili bloccati, .env.example consentito", () => {
  assert.equal(bash("git add src/a.cs").code, 0);
  assert.equal(bash("git add .env").code, 2);
  assert.equal(bash("git add certs/server.pfx").code, 2);
  assert.equal(bash("git add config/secrets.json").code, 2);
  assert.equal(bash("git add .env.example").code, 0);
});

// --- segreti in appsettings, compose, Dockerfile e contenuti ---

test("secrets: password reale in appsettings bloccata, segnaposto consentito", () => {
  assert.equal(secrets("api/appsettings.json", '{"Admin": {"Password": "Real123!"}}').code, 2);
  assert.equal(secrets("api/appsettings.json", '{"Admin": {"Password": "CHANGE-ME"}}').code, 0);
  assert.equal(secrets("api/appsettings.json", '{"Admin": {"Password": ""}}').code, 0);
});

test("secrets: chiave JWT reale bloccata, segnaposto e placeholder consentiti", () => {
  assert.equal(secrets("appsettings.json", '{"Jwt": {"Key": "k3J9xQ2mZr8vLp0sT7wY"}}').code, 2);
  assert.equal(secrets("appsettings.json", '{"Jwt": {"Key": "CHANGE-ME-placeholder-not-a-real-key"}}').code, 0);
});

test("secrets: stringa di connessione con password reale bloccata, variabile consentita", () => {
  const real = '{"ConnectionStrings": {"Db": "Server=db;Database=app;User Id=app;Password=Hunter2x;"}}';
  const env = '{"ConnectionStrings": {"Db": "Server=db;Database=app;User Id=app;Password=${DB_PASSWORD};"}}';
  assert.equal(secrets("appsettings.Production.json", real).code, 2);
  assert.equal(secrets("appsettings.Production.json", env).code, 0);
});

test("secrets: password in chiaro in docker-compose bloccata, variabile consentita", () => {
  assert.equal(secrets("docker-compose.yml", "POSTGRES_PASSWORD: hunter2\n").code, 2);
  assert.equal(secrets("docker-compose.prod.yml", "POSTGRES_PASSWORD: ${DB_PASSWORD}\n").code, 0);
});

test("secrets: chiave privata PEM bloccata in qualunque file", () => {
  const pem = "-----BEGIN PRIVATE KEY-----\nMIIEvQ\n-----END PRIVATE KEY-----";
  assert.equal(secrets("notes/keys.txt", pem).code, 2);
});

test("secrets: file fuori ambito con testo simile non bloccato", () => {
  assert.equal(secrets("Program.cs", 'var x = new { Password = "Real123!" };').code, 0);
});

test("secrets: il segnaposto vale solo per l'intero valore; un segreto che contiene 'example' è bloccato", () => {
  assert.equal(secrets("appsettings.json", '{"Jwt": {"Key": "k3example9Qz7vLp0sT7wY"}}').code, 2);
  assert.equal(secrets("appsettings.json", '{"Jwt": {"Key": "example"}}').code, 0);
  assert.equal(secrets("docker-compose.yml", "POSTGRES_PASSWORD: ${DB_PASSWORD}\n").code, 0);
});

test("secrets: token JWT bloccato nei file di codice, consentito nei .md (documentazione)", () => {
  const jwt = "eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiIxMjM0NTY3ODkwIn0.dBjftJeZ4CVP-mB92K27uhbUJU1p1r";
  assert.equal(secrets("src/Auth.cs", `var t = "${jwt}";`).code, 2);
  assert.equal(secrets("docs/esempio.md", `Esempio di token: ${jwt}`).code, 0);
});

test("secrets: Edit e MultiEdit controllano il nuovo testo", () => {
  assert.equal(editSecrets("appsettings.json", '"Token": "abcdef1234567890XYZ"').code, 2);
  const multi = run("guard-write.mjs", {
    tool_input: { file_path: "appsettings.json", edits: [{ old_string: "a", new_string: '"ApiKey": "9f8e7d6c5b4a39281706"' }] },
  });
  assert.equal(multi.code, 2);
});


// --- aggiramenti (P0.4 dell'analisi) ---

test("flag tra virgolette valgono come flag per git e per la rimozione; il messaggio di -m resta testo", () => {
  assert.equal(bash('git push "--force"').code, 2);
  assert.equal(bash("git reset '--hard'").code, 2);
  assert.equal(bash('git add "."').code, 2);
  assert.equal(bash('rm "-rf" build').code, 2);
  assert.equal(bash('git commit -m "--force is gone: fix later"').code, 2); // messaggio non conforme, non push forzato
  assert.match(bash('git commit -m "--force is gone: fix later"').err, /non segue/);
  assert.equal(bash('git commit -m "fix: drop --force from script"').code, 0);
  assert.equal(bash('grep -r "--no-verify" .').code, 0);
});

test("wrapper con opzioni e valori: il comando che segue è controllato", () => {
  for (const cmd of ["env -i git push --force", "env -u HOME git reset --hard", "nice -n 10 git push --force", "sudo -u bob git push --force",
    "timeout 30 git push --force", "timeout -s KILL 30 git reset --hard", "xargs -I {} git push --force", "/usr/bin/env git push -f"]) {
    assert.equal(bash(cmd).code, 2, cmd);
  }
  assert.equal(bash("timeout 30 git push origin feature/x").code, 0);
});

test("iex e Invoke-Expression controllano il testo che eseguono", () => {
  assert.equal(bash('iex "git push --force"').code, 2);
  assert.equal(bash("Invoke-Expression 'git reset --hard'").code, 2);
  assert.equal(bash('iex "git status"').code, 0);
});

test("cmd di Windows: rmdir /s /q e del /s /q bloccati; senza /q (con conferma) consentiti", () => {
  assert.equal(bash("rmdir /s /q build").code, 2);
  assert.equal(bash("cmd /c rd /S /Q build").code, 2);
  assert.equal(bash("del /s /q *.tmp").code, 2);
  assert.equal(bash("rmdir /s build").code, 0);
  assert.equal(bash("Remove-Item -Recurse -Force:$true build").code, 2);
});

test("git add: gruppi con A, -u, * e :/ bloccati; git commit -a bloccato", () => {
  for (const cmd of ["git add -Av", "git add -vA", "git add *", "git add :/", "git add -u", "git add --update", "git add -uv src",
    'git commit -a -m "fix: x"', 'git commit -am "fix: x"', 'git commit --all -m "fix: x"']) {
    assert.equal(bash(cmd).code, 2, cmd);
  }
  assert.equal(bash("git add -v src/a.cs").code, 0);
});

test("cambio di branch nella stessa riga: il commit è letto sul branch di destinazione", () => {
  assert.equal(bash('git switch main && git commit -m "fix: x"').code, 2);
  assert.equal(bash('git checkout develop; git commit -m "fix: x"').code, 2);
  assert.equal(bash('git switch -c feature/x && git commit -m "fix: x"').code, 0);
  assert.equal(bash('git checkout -b bugfix/y && git commit -m "fix: x"').code, 0);
  assert.equal(bash('git checkout -- src/main && git commit -m "fix: x"').code, 0);
});

test("git branch -d/-D: bloccato su main e develop, consentito sui branch di lavoro", () => {
  for (const cmd of ["git branch -D main", "git branch -d develop", "git branch --delete develop", "git branch -D feature/x main"]) {
    assert.equal(bash(cmd).code, 2, cmd);
  }
  assert.equal(bash("git branch -D feature/x").code, 0);
  assert.equal(bash("git branch --list").code, 0);
});

test("salto di firma e hook con opzioni di git: --no-gpg-sign, -c commit.gpgsign=false, -c core.hooksPath", () => {
  assert.equal(bash('git commit --no-gpg-sign -m "fix: x"').code, 2);
  assert.equal(bash('git -c commit.gpgsign=false commit -m "fix: x"').code, 2);
  assert.equal(bash('git -c core.hooksPath=/dev/null commit -m "fix: x"').code, 2);
  assert.equal(bash('git -c user.name=x commit -m "fix: x"').code, 0);
});

test("push verso main o develop bloccato (si aggiornano con una PR); branch di lavoro e tag consentiti", () => {
  for (const cmd of ["git push origin main", "git push origin develop", "git push origin HEAD:develop", "git push origin feature/x:main",
    "git push origin refs/heads/main", "git push --all origin", "git push -u origin develop",
    "git switch main && git push", "git switch develop && git push origin HEAD"]) {
    assert.equal(bash(cmd).code, 2, cmd);
  }
  for (const cmd of ["git push origin feature/x", "git push -u origin bugfix/y", "git push origin 1.2.0", "git push --tags",
    "git push -o ci.skip origin feature/x", "git switch feature/x && git push"]) {
    assert.equal(bash(cmd).code, 0, cmd);
  }
});

test("annidamento oltre tre livelli bloccato (fail closed); fino a tre livelli analizzato", () => {
  assert.equal(bash("bash -c 'eval \"git status\"'").code, 0);
  assert.equal(bash("bash -c 'eval \"git push --force\"'").code, 2);
  const r = bash(`eval eval eval eval git status`);
  assert.equal(r.code, 2);
  assert.match(r.err, /annidato oltre 3 livelli/);
});

// --- segreti (P0.7 dell'analisi) ---
// I segreti di prova sono costruiti per pezzi: il sorgente del test non ne contiene uno riconoscibile.
const fake = {
  github: "gh" + "p_" + "A1b2C3d4E5f6G7h8I9j0K1l2M3n4O5p6Q7r8",
  githubPat: "github" + "_pat_" + "11ABCDEFG0123456789_abcdefghijklmnopqrstuvwxyz0123",
  slack: "xox" + "b-" + "123456789012-abcdefABCDEF",
  stripe: "sk" + "_live_" + "a1B2c3D4e5F6g7H8i9J0",
  account: "AccountKey" + "=" + "a".repeat(30) + "B".repeat(30) + "==",
  npm: "//registry.npmjs.org/:_auth" + "Token=" + "npm_a1B2c3D4e5F6g7H8i9J0",
};

test("secrets: token GitHub, Slack, Stripe, AccountKey e npm bloccati in qualunque file", () => {
  for (const [name, value] of Object.entries(fake)) {
    assert.equal(secrets("src/config.ts", `const x = "${value}";`).code, 2, name);
  }
  assert.equal(secrets(".npmrc", "registry=https://registry.npmjs.org/\n//registry.npmjs.org/:_authToken=${NPM_TOKEN}\n").code, 0);
});

test("secrets: chiave sensibile solo se la parola è in fondo al nome; numeri di configurazione consentiti", () => {
  assert.equal(secrets("appsettings.json", '{"Jwt": {"TokenLifetime": "60", "RefreshTokenDays": "7"}}').code, 0);
  assert.equal(secrets("appsettings.json", '{"Identity": {"PasswordMinLength": "8", "PasswordRequireDigit": "true"}}').code, 0);
  assert.equal(secrets("appsettings.json", '{"Auth": {"ClientSecret": "s3cr3tValue99"}}').code, 2);
  assert.equal(secrets("appsettings.json", '{"Jwt": {"SigningKey": "k3J9xQ2mZr8vLp0sT7wY"}}').code, 2);
  assert.equal(secrets("appsettings.json", '{"Db": {"AdminPassword": "Hunter2x!"}}').code, 2);
});

test("secrets: compose con ${VAR:-predefinito}: predefinito vuoto o segnaposto consentito, valore reale bloccato", () => {
  assert.equal(secrets("compose.yml", "POSTGRES_PASSWORD: ${DB_PASSWORD:?manca}\n").code, 0);
  assert.equal(secrets("compose.yml", "POSTGRES_PASSWORD: ${DB_PASSWORD:-}\n").code, 0);
  assert.equal(secrets("compose.yml", "POSTGRES_PASSWORD: ${DB_PASSWORD:-change-me}\n").code, 0);
  assert.equal(secrets("compose.yml", "POSTGRES_PASSWORD: ${DB_PASSWORD:-hunter2}\n").code, 2);
});

test("secrets: NotebookEdit controlla new_source", () => {
  const r = run("guard-write.mjs", { tool_input: { notebook_path: "analisi.ipynb", new_source: `token = "${fake.github}"` } });
  assert.equal(r.code, 2);
});

test("comandi: segreto riconoscibile scritto su file bloccato; senza scrittura o con variabile consentito", () => {
  assert.equal(bash(`echo "${fake.github}" > token.txt`).code, 2);
  assert.equal(bash(`printf '%s' "${fake.stripe}" | tee .env.local`).code, 2);
  assert.equal(bash(`Set-Content key.txt "${fake.slack}"`).code, 2);
  assert.equal(bash(`cat > .npmrc <<'EOF'\n${fake.npm}\nEOF`).code, 2);
  assert.equal(bash('echo "$GITHUB_TOKEN" > token.txt').code, 0);
  assert.equal(bash("dotnet build 2>&1").code, 0);
});

test("add: chiavi SSH private, credentials.json, keystore e tfstate bloccati; chiave pubblica consentita", () => {
  for (const f of ["id_rsa", ".ssh/id_ed25519", "credentials.json", "android/app.keystore", "infra/terraform.tfstate", "terraform.tfstate.backup"]) {
    assert.equal(bash(`git add ${f}`).code, 2, f);
  }
  assert.equal(bash("git add id_ed25519.pub").code, 0);
  assert.equal(bash("git add appsettings.Production.json").code, 0);
});

test("git stash drop/clear bloccati; git merge bloccato su main e develop salvo --ff-only e chiusura", () => {
  assert.equal(bash("git stash drop").code, 2);
  assert.equal(bash("git stash clear").code, 2);
  assert.equal(bash("git stash push -m wip").code, 0);
  assert.equal(bash("git stash list").code, 0);
  assert.equal(bash("git switch main && git merge develop").code, 2);
  assert.equal(bash("git checkout develop && git merge feature/x").code, 2);
  assert.equal(bash("git switch main && git merge --ff-only origin/main").code, 0);
  assert.equal(bash("git switch develop && git merge --abort").code, 0);
  assert.equal(bash("git switch bugfix/sync-main-into-develop && git merge main").code, 0);
});
