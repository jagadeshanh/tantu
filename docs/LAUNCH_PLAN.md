# Tantu launch plan

Drafts for the maintainer to adapt and publish. Before launch, verify the release downloads, signing status and workflows on each target platform; capture the assets below. Respond to feedback personally and follow each community's posting rules. Do not imply that every database feature has equal coverage.

## Show HN

**Title:** Show HN: Tantu, an open-source desktop database client

**Post:** I built Tantu to bring database browsing, SQL queries and data exploration into one desktop workspace. It has drivers for SQL databases as well as MongoDB and Redis, and includes schema comparison, SSH connection settings and query-plan views where supported. It's MIT licensed and built with Electron. I'd appreciate feedback on which workflows and database combinations need the most attention: https://github.com/jagadeshanh/tantu

## Reddit drafts

**Developer communities:** I built Tantu, an MIT-licensed desktop database client. The app combines a query editor and explorer with schema comparison and data export. Driver capabilities vary, so I'd especially value reports from people testing their own database setups. Repository and downloads: https://github.com/jagadeshanh/tantu

**Database-specific communities:** I'm testing Tantu's [database] workflow and would appreciate feedback on connection setup, browsing and query results. It's an open-source Electron app; here are the code and downloads: https://github.com/jagadeshanh/tantu. What is the first workflow you would expect a client to handle? Adapt this only after testing that engine; observe each community's self-promotion rules.

## LinkedIn

I built Tantu, an open-source desktop database client for developers who work across databases. It brings connections, a query editor, schema browsing and results into one workspace, with tools such as schema comparison and query-plan views where supported. The project is MIT licensed, and feedback and contributions are welcome: https://github.com/jagadeshanh/tantu

## X

Tantu is an open-source desktop database client for SQL and NoSQL workflows. Explore schemas, run queries and work with results in one workspace. MIT licensed. Feedback welcome: https://github.com/jagadeshanh/tantu

## Product Hunt

**Tagline:** An open-source desktop workspace for your databases

**Description:** Tantu brings database connections, an editor, schema exploration and result handling together in a cross-platform desktop app. It includes drivers for PostgreSQL, MySQL, SQLite, MongoDB, Redis and more, plus schema comparison and query-plan views for supported workflows. Explore the code, download a release and help shape what comes next.

## GitHub release announcement

Tantu v1.0.0 is available for macOS, Windows and Linux. Explore databases, run queries and export results from an Electron desktop app. See the release assets for available architectures and the README for supported database types and feature limitations. Reports and contributions are welcome: https://github.com/jagadeshanh/tantu/releases/tag/v1.0.0

## 30-second demo script

- 0–5 seconds: Show the workspace and introduce Tantu as an open-source database client.
- 5–12 seconds: Open a connection to a disposable sample database and expand a schema.
- 12–20 seconds: Run a safe SELECT and show the results grid.
- 20–26 seconds: Show a schema comparison or EXPLAIN view on a supported engine.
- 26–30 seconds: Show the GitHub URL and invite feedback. Do not show credentials or real customer data.

## Communities and lists

Consider Hacker News Show HN, relevant database subreddits, local developer meetups and database user groups. Participate in each community before posting; follow its rules and disclose that you created Tantu. Research current submission requirements before proposing it to [awesome-sql](https://github.com/danhuss/awesome-sql) or [awesome-electron](https://github.com/sindresorhus/awesome-electron); inclusion is not guaranteed.

## 30-day organic plan

- **Days 1–7:** Smoke-test release assets, document limitations, record the demo and prepare a clean sample database. Publish only after checking the claims and links.
- **Days 8–14:** Share a Show HN post and one relevant community post where permitted. Answer questions, reproduce reports and record recurring friction.
- **Days 15–21:** Publish a practical walkthrough of a supported query or schema comparison; invite specific testing on a named engine.
- **Days 22–30:** Triage feedback, ship fixes through the normal release process, update documentation and consider eligible awesome-list submissions. Review referral and issue trends without making promises based on small samples.

## Assets to capture

Existing screenshots show the dark editor and light execution-plan summary and graph with localhost connections. Capture current app screenshots using clearly synthetic data, with no secrets, personal information or internal hostnames:

- Expanded schema explorer and main workspace, including a representative table.
- Table grid with staged edit and review, on an engine where verified.
- Schema comparison and result comparison with meaningful differences.
- Connection dialog with SSH/TLS and environment/read-only controls, no credentials.
- A concise 30-second demonstration and a repository social-preview image using the existing logo and verified positioning.

Keep original captures; add them under `docs/assets/screenshots/` when available, with descriptive alt text. Verify every screen matches the release before publishing.
