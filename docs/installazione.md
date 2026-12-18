# Installation, update and troubleshooting

[🇮🇹 Italiano](installazione.it.md) · 🇬🇧 English

> The rules, the plugin messages and the other documents in `docs/` are written in Italian. This guide is available in both languages.

Prerequisites and installation of the `kit` plugin are in the [README](../README.md#prerequisites). How the hooks work is in [plugin.md](plugin.md) (Italian), the actions required between one version and the next in [migrazione.md](migrazione.md) (Italian).

## Template folder (`KIT_CONFIG_TEMPLATE_DIR`)

`/kit:regole`, `/kit:avvia-progetto`, rule synchronization and version notices read the template from a local copy of this repository, set by the `KIT_CONFIG_TEMPLATE_DIR` environment variable.

1. Clone the repository: `git clone https://github.com/AngeloDotNet/claude-config`.
2. Set the variable to the path of the cloned folder:
   - Windows (PowerShell): `setx KIT_CONFIG_TEMPLATE_DIR "C:\path\to\claude-config"`
   - macOS and Linux: `export KIT_CONFIG_TEMPLATE_DIR="$HOME/path/to/claude-config"` in the shell startup file.
3. Reopen the terminal and restart Claude Code: a new variable does not reach sessions that are already open. Set it at system or shell level; the `env` block of `settings.json` has not been verified for hooks.

Without the variable, `/kit:regole` and `/kit:avvia-progetto` stop and ask you for the path (they do not look elsewhere on their own), while version checks stay silent. The kit does not run `fetch` or `pull`: to update the template, update the clone yourself.

## Updating the plugin

**After each release the plugin does not update itself**: each machine stays on the installed version until you update it, and new or changed skills (for example the `model` field) take no effect. From any Claude Code session (these are slash commands, not shell commands), with the marketplace folder on `develop` or `main` if it is registered as a `directory`:

1. `/plugin marketplace update claude-config`
2. `/plugin update kit@claude-config`
3. `/reload-plugins` (or restart the session)
4. `/plugin` to check that the version is the one of the release.

With `KIT_CONFIG_TEMPLATE_DIR` set, the plugin reminds you by itself: once per session and per project, if the installed version is older than the one in the template, Claude suggests these commands. It works only from the first update that contains the check, so the first one is done by hand.

## Uninstalling

1. `claude plugin uninstall kit@claude-config` (from a shell) or `/plugin uninstall kit` (from a session). With the last scope the plugin data is also deleted.
2. `claude plugin marketplace remove claude-config`. Removing the marketplace may also uninstall the plugins installed from it.

Without the plugin, the rules in `.claude/rules/` stay loaded by Claude Code, but they are no longer enforced by the hooks. Files already copied into projects (`.claude/rules/`, `CLAUDE.md`) and the preferences in `~/.claude/kit-progetti.json` are not touched: delete them by hand. Also remove the `KIT_CONFIG_TEMPLATE_DIR` variable if you no longer need it.

## If something does not work

- **"Template delle regole non configurato" (rules template not configured):** the `KIT_CONFIG_TEMPLATE_DIR` variable is missing or the session was opened before setting it (see above).
- **The hooks do nothing (no block, no warning):** check that `node --version` answers in the same terminal Claude Code is started from, then open `/plugin` (the **Errors** tab) or start `claude --debug` to see the hook errors.
- **The plugin is an old version:** it does not update itself, see [Updating the plugin](#updating-the-plugin).
- **A `gh` operation is blocked:** the "GitHub CLI (gh) installata" line in the project's `CLAUDE.md` is missing or says "no" (`git-flusso.md`, "Integrazione GitHub").
