# Security policy

## Reporting a vulnerability

Please do not open a public issue for a vulnerability or include credentials in a report. Use [GitHub's private vulnerability reporting](https://github.com/jagadeshanh/tantu/security/advisories/new) if it is enabled. If unavailable, contact the repository owner through a private channel listed on their [GitHub profile](https://github.com/jagadeshanh); do not publish exploit details while seeking contact.

Include the affected version, impact, reproduction steps and any relevant sanitized logs. Response times and supported-version guarantees are not currently established. The maintainer can coordinate disclosure and fixes with reporters.

Use least-privilege database accounts and protect your operating-system account and backups. Client-side checks do not replace database authorization. Persistent credential protection depends on Electron's available OS encryption backend.
