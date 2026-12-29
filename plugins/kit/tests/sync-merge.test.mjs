// Merge della PR di sincronizzazione (lib/sync-merge.mjs, guard-commands): git vero su un repository
// temporaneo con un origin locale, gh sostituito da una risposta finta.
// Eseguire con: node --test plugins/kit/tests/sync-merge.test.mjs

import { test } from "node:test";
import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { syncMergeProblem } from "../scripts/lib/sync-merge.mjs";

const guardScript = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "scripts", "guard-commands.mjs");

/** origin con main avanti a develop, e un clone con il branch di sincronizzazione. */
function fixture(fn) {
  const root = mkdtempSync(path.join(os.tmpdir(), "kit-sync-merge-"));
  try {
    const origin = path.join(root, "origin.git");
    const repo = path.join(root, "repo");
    const at = (dir) => (...args) =>
      execFileSync("git", ["-c", "user.name=t", "-c", "user.email=t@example.com", "-c", "commit.gpgsign=false", ...args], {
        cwd: dir,
        encoding: "utf8",
      }).trim();
    at(root)("init", "-q", "--bare", origin);
    at(root)("clone", "-q", origin, repo);
    const git = at(repo);
    const commit = (file, text) => {
      writeFileSync(path.join(repo, file), text, "utf8");
      git("add", file);
      git("commit", "-q", "-m", `chore: ${file}`);
    };
    git("switch", "-q", "-c", "main");
    commit("a.txt", "a");
    git("branch", "develop");
    commit("hotfix.txt", "h");
    git("switch", "-q", "develop");
    commit("feature.txt", "f");
    git("push", "-q", "origin", "main", "develop");
    git("switch", "-q", "-c", "bugfix/sync-main-into-develop");
    git("merge", "-q", "--no-ff", "-m", "chore(repo): merge main into develop", "main");
    return fn({ repo, git, commit });
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
}

const command = (sha) => `gh pr merge 7 --merge --match-head-commit ${sha}`;

/** Esito della verifica con la PR finta indicata. */
function problem(repo, sha, over = {}, line = command(sha)) {
  const pr = {
    state: "OPEN",
    url: "https://github.com/o/r/pull/7",
    baseRefName: "develop",
    headRefName: "bugfix/sync-main-into-develop",
    headRefOid: sha,
    isCrossRepository: false,
    ...over,
  };
  return syncMergeProblem(line, repo, (program, args, cwd, input) => {
    if (program === "gh") return JSON.stringify(pr);
    // origin dei test è una cartella: l'indirizzo GitHub è finto, il resto è git vero.
    if (args.includes("get-url")) return "https://github.com/o/r.git\n";
    return execFileSync(program, args, { cwd, input, encoding: "utf8" });
  });
}

test("il merge di sincronizzazione pulito è ammesso", () => {
  fixture(({ repo, git }) => {
    assert.equal(problem(repo, git("rev-parse", "HEAD")), null);
  });
});

test("base, testa, stato, repository o commit diversi: blocco", () => {
  fixture(({ repo, git }) => {
    const sha = git("rev-parse", "HEAD");
    for (const over of [
      { state: "MERGED" },
      { baseRefName: "main" },
      { headRefName: "feature/x" },
      { headRefName: "bugfix/sync-main-into-develop-x" },
      { isCrossRepository: true },
      { headRefOid: "0".repeat(40) },
    ]) {
      assert.notEqual(problem(repo, sha, over), null, JSON.stringify(over));
    }
  });
});

test("contenuto aggiunto a mano o testa che non è un merge: blocco", () => {
  fixture(({ repo, git, commit }) => {
    commit("extra.txt", "x");
    assert.match(problem(repo, git("rev-parse", "HEAD")), /contenuto/);
  });
});

test("git replace non nasconde il contenuto aggiunto", () => {
  fixture(({ repo, git, commit }) => {
    const clean = git("rev-parse", "HEAD");
    commit("extra.txt", "x");
    const dirty = git("rev-parse", "HEAD");
    git("replace", dirty, clean);
    assert.match(problem(repo, dirty), /contenuto/);
  });
});

test("un attributo merge con driver su un file unito: blocco", () => {
  fixture(({ repo, git }) => {
    writeFileSync(path.join(repo, ".git", "info", "attributes"), "hotfix.txt merge=altro\n", "utf8");
    assert.match(problem(repo, git("rev-parse", "HEAD")), /attributo merge/);
  });
});

test("PR di un repository diverso da origin: blocco", () => {
  fixture(({ repo, git }) => {
    const sha = git("rev-parse", "HEAD");
    for (const url of ["https://github.com/altro/r/pull/7", "https://github.com/o/r2/pull/7", undefined]) {
      assert.notEqual(problem(repo, sha, { url }), null, String(url));
    }
  });
});

test("forme diverse del comando: blocco senza chiamare gh", () => {
  const sha = "a".repeat(40);
  const run = () => assert.fail("non deve eseguire nulla");
  for (const line of [
    "gh pr merge 7 --merge",
    "gh pr merge 7 --squash",
    `${command(sha)} --admin`,
    `${command(sha)} --auto`,
    `${command(sha)} -R altro/repo`,
    `cd ../altro && ${command(sha)}`,
    `GH_REPO=altro/repo ${command(sha)}`,
    `${command(sha)}; echo ok`,
  ]) {
    assert.equal(syncMergeProblem(line, ".", run), "forma del comando non ammessa", line);
  }
});

test("un errore di gh o di git blocca", () => {
  assert.equal(
    syncMergeProblem(command("a".repeat(40)), ".", () => {
      throw new Error("offline");
    }),
    "verifica non riuscita"
  );
});

test("guard-commands: ogni altro gh pr merge resta bloccato", () => {
  for (const line of ["gh pr merge 12 --squash", `bash -c "${command("a".repeat(40))}"`, `cd x && ${command("a".repeat(40))}`]) {
    const r = spawnSync(process.execPath, [guardScript], {
      input: JSON.stringify({ tool_input: { command: line }, cwd: os.tmpdir() }),
      encoding: "utf8",
      env: { ...process.env, KIT_LOG: "off" },
    });
    assert.equal(r.status, 2, line);
    assert.match(r.stderr, /sincronizzazione/, line);
  }
});
