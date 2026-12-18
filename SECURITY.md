# Security policy / Politica di sicurezza

🇬🇧 English · [🇮🇹 Italiano](#italiano)

## Reporting a vulnerability

Please **do not open a public issue** for a security problem.

Use GitHub's private reporting: open the **Security** tab of this repository and choose **Report a vulnerability**
(<https://github.com/AngeloDotNet/claude-config/security/advisories/new>). The report stays private between you and the maintainer.

Include what you found, where (file and line, or the hook/skill involved), how to reproduce it and the impact you expect.
Do not include real secrets or personal data.

## What is in scope

This repository is a kit of rules, templates and a Claude Code plugin (`kit`, hooks and skills). Examples of relevant reports:
a hook that can be bypassed to run a command the rules forbid, a hook or skill that leaks a secret, or a template that ships an insecure default.

## Response times

The project is maintained by one person. **No response or fix times are guaranteed.** Reports are read as soon as possible.

## Supported versions

Only the latest release is supported.

---

## Italiano

### Segnalare una vulnerabilità

**Non aprire una issue pubblica** per un problema di sicurezza.

Usa il reporting privato di GitHub: dalla scheda **Security** del repository scegli **Report a vulnerability**
(<https://github.com/AngeloDotNet/claude-config/security/advisories/new>). La segnalazione resta privata tra te e il manutentore.

Indica cosa hai trovato, dove (file e riga, oppure hook o skill coinvolti), come riprodurlo e l'impatto che prevedi.
Non includere segreti reali né dati personali.

### Cosa rientra

Il repository è un kit di regole, template e un plugin per Claude Code (`kit`, hook e skill). Esempi di segnalazioni pertinenti:
un hook aggirabile per eseguire un comando che le regole vietano, un hook o una skill che espone un segreto, un template con un default insicuro.

### Tempi di risposta

Il progetto è mantenuto da una sola persona. **Non sono garantiti tempi di risposta o di correzione.** Le segnalazioni si leggono appena possibile.

### Versioni supportate

Solo l'ultimo rilascio.
