<p align="center">
  <img src="docs/assets/banner.svg" alt="Project template for Claude Code: development rules for .NET and Angular, git flow and security" width="100%">
</p>

# Project template for Claude Code

[🇮🇹 Italiano](README.it.md) · 🇬🇧 English

A starting repository for new projects built with [Claude Code](https://claude.com/claude-code).

It contains development rules (.NET + Angular stack, or Blazor for the frontend, git flow, security, Docker as an optional module) already organized in the format that Claude Code loads by itself, plus a `CLAUDE.md` to fill in for each project.

> [!IMPORTANT]
> **The rules, the plugin messages and most of the documentation are written in Italian.** Code comments are in Italian by default, while identifiers and commit messages are in English. This README and the [installation guide](docs/installazione.md) are available in English; the rest of `docs/` is Italian only.

> [!WARNING]
> This `README.md` describes the template. In a new project it must be **replaced** with the project's own README.

## What you get in 5 minutes

Install the plugin (two commands, see [How to use it, in brief](#how-to-use-it-in-brief)) and open Claude Code in a project folder. Three things you can see right away:

1. **Dangerous git commands are blocked, not just discouraged.** If Claude tries `git push --force`, the `guard-commands` hook stops it before it runs and tells Claude why (the message is in Italian, like the rules):

   ```
   Bloccato dall'hook guard-commands: git push forzato (riscrive la storia remota). Le regole (core.md §6.11, git-flusso.md) vietano a Claude questa operazione: la esegue l'utente.
   ```

   ("Blocked by the guard-commands hook: forced git push (rewrites remote history). The rules forbid Claude from doing this: the user runs it.") The same applies to `reset --hard`, `--no-verify`, `git add -A` and a few more.
2. **`/kit:buongiorno` resumes where you left off.** It reads the open issues of the repository (the parent issue and its sub-issues, with `gh`), the current branch and any uncommitted changes, summarizes where the work stands in 3-4 lines and proposes the first step to restart from. It changes nothing.
3. **`/kit:avvia-progetto` starts a project.** It asks its questions one per message (first whether the project is Git-only, then the profile, type and stack), shows a summary, and after your OK copies the rules into the project and fills in `CLAUDE.md`. Nothing is written before you confirm.

### How Claude works on a change

In every profile, a request that changes the project goes through the same cycle: **reason** (read the request, the code and the rules, ask when in doubt), **plan**, **execute**, **check** (run the verifications and compare the result with the request). A failed check goes back to reasoning; after the third failed attempt Claude stops and asks. Small changes take a short form (two lines in the chat, no issue); larger work is planned as a parent issue with sub-issues. Read-only requests and Git-only projects are outside the cycle. It is a written rule (`core.md`): the hooks cannot verify that it was followed.

### Not on .NET and Angular? Use the Git-only mode

The Git-only mode is the entry point for **any other stack**. It copies only the rules that do not depend on a language: `core`, `lavoro`, `git-flusso` and `workflow` (git flow with `develop`, Conventional Commits, one question at a time, plan as issues), plus the pull request and release rules on request. No backend, frontend or security modules are added. It is meant for existing projects: run `/kit:avvia-progetto` or `/kit:regole` and answer **yes** to the first question ("is the project Git-only?"), or say *"Integra solo le regole Git in questo progetto esistente"*. Git-only needs a GitHub remote repository for the start plan, which Claude never creates for you.

## Documentation

<!--
The pages `uso` and `funzionamento` of the wiki are ported to `docs/`. The other pages (`intro`, `contenuto`, `plugin`, `manutenzione`) stay on the wiki [wiki.aepserver.it](http://wiki.aepserver.it/claude-config/intro), served over HTTP only (HTTPS will be added later; sources in the `docs/claude-config` folder of the `wiki` repository).
-->

All documentation pages below are in Italian.

| Document | Content |
|---|---|
| [What it contains](http://wiki.aepserver.it/claude-config/contenuto) | Repository structure, rule modules, the `_template/` folder and the plugin |
| [`kit` plugin](http://wiki.aepserver.it/claude-config/plugin) | Custom hooks (single question, forbidden commands, updated rules) and `/kit:...` commands: installation, update, migration |
| [How to use it, in detail](docs/uso.md) (Italian) | Which case is yours (new project, existing without rules, existing with rules), the template as a separate folder, `/kit:regole`, modules to keep by project type |
| [How it works](docs/funzionamento.md) | How rules are loaded, exceptions, what Claude asks and what it does on its own |
| [Maintenance](http://wiki.aepserver.it/claude-config/manutenzione) | Periodic checks, troubleshooting, open points, updating the template |

The full documentation is available [here](http://wiki.aepserver.it/claude-config/intro).

In the repository: [installation, update and troubleshooting](docs/installazione.md) (English; [Italian](docs/installazione.it.md)), [how the plugin works](docs/plugin.md), the [map of skills, hooks and rules](docs/mappa-kit.md) (what each hook blocks or warns about, when each module loads per profile), the [command summary](docs/skill.md), the [migration guide between versions](docs/migrazione.md) and the [guide to move from PrimeNG to Angular Material](docs/migrazione-primeng-material.md).

## Prerequisites

- **Claude Code**, on the systems it supports (macOS 13+, Windows 10 1809+ or Server 2019+, Ubuntu 20.04+, Debian 10+, Alpine 3.19+, according to the official documentation). The kit is developed and tried on Windows 11; macOS and Linux have not been tried.
- **Node.js on the `PATH`** (`node --version`). The plugin hooks and the `regole.mjs` script are Node scripts launched with the `node` command, even if Claude Code is installed with the native program, which does not need Node. They use only built-in modules; they are tried with Node 24, and a supported LTS version is recommended. Without `node` the hooks do not start and the prohibitions are not enforced.
- **git**, for the git commands, for reading the template tags and for working branches. Kit tags are `X.Y.Z`, without a `v` prefix ([ADR 0014](docs/adr/0014-politica-semver-del-kit.md)); `v1.9.0`–`v1.11.0` are historical and are not changed.
- **GitHub CLI (`gh`)**, only for issues, PRs and releases: `gh auth status` must show you as authenticated. For the repository's GitHub Project the `project` scope is also needed (`gh auth refresh -h github.com -s read:project,project`, to be run by you). Without `gh` the work plan goes in a local file (`.claude/piano-locale.md`).
- **A remote GitHub repository already created**, for `/kit:avvia-progetto` in the `standard` and `strutturato` profiles and for Git-only projects: the start plan is a parent issue with sub-issues. If it is missing, the skill stops and asks you to create it (it does not create it). With the `mini` profile it is not needed.

## How to use it, in brief

The rules are not "installed": they are **copied into the project** and Claude Code reads them by itself. For a new project, with the `kit` plugin, open Claude Code in the project folder and run `/kit:avvia-progetto` (without the plugin, in the copy of the template write *"Avvia un nuovo progetto"*); for the other cases (existing project, Git-only rules, update) see [How to use it, in detail](docs/uso.md) (Italian).

The [`kit` plugin](http://wiki.aepserver.it/claude-config/plugin) makes the prohibitions technical (for example `push --force`, `reset --hard`, `--no-verify`) and enforces the single-question rule; it is installed once per machine:

```
claude plugin marketplace add AngeloDotNet/claude-config
claude plugin install kit@claude-config
```

The plugin does not update itself after a release and carries the template with it (no need to clone the repository or set variables; `KIT_CONFIG_TEMPLATE_DIR`, when set, takes precedence): the steps are in [Installation, update and troubleshooting](docs/installazione.md).

## Plugin commands

Before the pull request of any non-trivial work, `/kit:consegna` and `/kit:pull-request develop` run `/code-review`: a blocking finding stops the pull request. When the work is done Claude asks whether to run the delivery; after the merge into `main` a single confirmation covers tag and release, and Claude merges the sync pull request itself. The plugin adds sixteen `/kit:...` commands and four guide skills: three for Blazor projects (wrapper components, bUnit tests, Playwright tests) and one for the TinyAppEngine libraries; to get started, `/kit:avvia-progetto` (new project), `/kit:regole` (existing project), `/kit:buongiorno` (resume work) and `/kit:diagnosi` (when something is wrong) are enough. `/kit:consegna` takes finished work all the way to a release in one path (build, commit, pull requests to `develop` and to the main branch, tag, cleanup of merged branches), stopping only for the merges, which stay yours, and for one confirmation when a release is needed; the permissions that remove the remaining prompts are described in [permessi.md](docs/permessi.md) (Italian). The full list is in the [command summary](docs/skill.md), the details on the [`kit` plugin](http://wiki.aepserver.it/claude-config/plugin#comandi) page of the wiki.

`/kit:revisione <theme>` has twenty read-only themes; `fullstack` runs the technical ones together and returns a single list. For the backend there is a performance audit, and one theme checks that backend and frontend respect the shared contract (error keys and codes, pagination, dates, OpenAPI schema). For the frontend (Angular or Blazor), besides accessibility, colors and localization, there are design critique, technical audit, pre-PR polish, edge cases, typography and layout, adaptation to screens and input, and interface copy.

## Sample project with known defects

[`prove/`](prove/README.md) (Italian) holds a .NET 10 API and a Blazor app that are **wrong on purpose**, with the list of expected findings: it is used to measure the review themes of the kit.

## Checks on pull requests

Every pull request to `develop` or `main` runs [the CI workflow](.github/workflows/ci.yml) on Windows: the plugin tests (`node --test "plugins/kit/tests/*.test.mjs"`), the tests of `_template/ci/`, the list of `kit-allow` waivers and, towards `develop`, the title check (Conventional Commits).

## License and attributions

The kit is distributed under the MIT license (`LICENSE`). Seven themes of `/kit:revisione` (from `critica-design` to `testi-ui`) derive from [Impeccable](https://github.com/pbakaus/impeccable) by Paul Bakaus, licensed under Apache-2.0: they are translated, shortened and adapted to the kit. Origin, version read, changes and the license text are in `NOTICE.md` and in `LICENSES/`; the verified sources are in `docs/fonti.md`.
