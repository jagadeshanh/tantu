<p align="center"><img src="build/icon.png" width="88" alt="Tantu logo"></p>

# Tantu

**An open-source, cross-platform database client for developers.**

Connect to SQL and NoSQL databases, explore their structure, run queries, and work with results in a desktop app for macOS, Windows, and Linux.

[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE) [![GitHub release](https://img.shields.io/github/v/release/jagadeshanh/tantu)](https://github.com/jagadeshanh/tantu/releases/latest)

[Download Tantu](https://github.com/jagadeshanh/tantu/releases/latest) · [Getting started](#quick-start) · [Report an issue](https://github.com/jagadeshanh/tantu/issues) · [Contribute](CONTRIBUTING.md)

![Tantu's dark workspace showing the SQL editor, connection explorer, and query results](docs/assets/screenshots/sql-workspace-dark.png)

If Tantu is useful to you, consider starring the repository to help others find it.

## Why Tantu?

Tantu brings a SQL editor, database explorer and data grid into one desktop workspace. It also includes schema and result comparison, query-plan views, SSH tunnel configuration and environment labels. These features offer a practical starting point for developers who switch between databases and want context alongside their queries. Capabilities differ by database; the project does not yet publish an engine-by-engine compatibility certification.

## Install

Download the appropriate asset from [GitHub Releases](https://github.com/jagadeshanh/tantu/releases/latest). The v1.0.0 release provides macOS DMGs for Apple Silicon and Intel, a Windows x64 installer and Linux x64 AppImage, DEB and RPM packages. Choose the asset matching your machine and follow your operating system's installation prompts.

macOS builds may be unsigned or unnotarized and Gatekeeper may block them. Verify the source and release before deciding whether to allow an app in macOS Privacy & Security. Signing and notarization are not established for all releases. See [installation details](docs/INSTALLATION.md).

## Quick start

1. Install and open Tantu. In **Explorer**, select **+** to create a connection.
2. Choose a database type and enter its connection details, or select a SQLite database file. Use **Test connection**, then save it.
3. Select the connection and expand its objects in Explorer. Choose a database and schema where applicable.
4. In a console tab, enter a query such as `SELECT 1;` for PostgreSQL, MySQL or SQLite (use a query appropriate to your engine) and select **Run**.
5. Inspect the results below the editor. Use **Export…** to save results in an available format.

See [Getting started](docs/GETTING_STARTED.md) for connection and safety notes.

## Supported databases

The following drivers and basic browsing/query paths are implemented in the source. This is an implementation inventory, not a claim that every server version or feature is tested. MariaDB uses the MySQL driver. No stable or experimental classifications have been established.

| Database | Implemented access |
| --- | --- |
| PostgreSQL | SQL queries and schema browser |
| MySQL / MariaDB | SQL queries and database browser |
| SQLite | SQL queries and local database files |
| Microsoft SQL Server | T-SQL queries and schema browser |
| Oracle Database | SQL/PL-SQL and schema browser |
| ClickHouse | SQL queries and database browser over HTTP(S) |
| Snowflake | SQL queries and schema browser with warehouse context |
| MongoDB | Collection browser and JSON commands/find |
| Redis | Key browser and commands |

## Features

- **Connectivity:** save connections, select TLS options where supported, and configure an SSH bastion. Copy a sanitized connection URL without its password.
- **SQL development:** use Monaco-based console tabs, formatting, saved consoles, favorites, query history and cancellation. Manual transactions are available for supported drivers.
- **Schema management:** browse objects, view table definitions, compare schemas or result sets, and open an ER diagram from the active connection.
- **Data exploration:** filter and edit table data, review staged changes, import CSV/JSON, and export results as CSV, JSON, SQL INSERT, Markdown or TSV where supported.
- **Security and connections:** choose keychain, session or ask password storage. Persistent secrets use an encrypted vault protected by Electron's OS-backed `safeStorage` when available.
- **Database safety:** environment labels, read-only checks, missing-WHERE warnings and primary-key protection help make changes more deliberate. Enforcement varies by engine; use database permissions and backups as the authoritative controls.
- **Performance and administration:** inspect EXPLAIN output and, where supported, activity, locks and storage. `EXPLAIN ANALYZE` can execute the statement; engine behavior varies.
- **Developer experience:** use quick navigation and light, dark or system appearance.

The ER diagram uses a layered layout with right-angle connectors at column rows. It shows declared foreign keys between tables visible in the selected database; select a table to inspect its columns and relationships. For databases with more than 40 entities, choose a focus table to view up to 40 connected tables, and search the full list to change focus. MongoDB collections have no inferred links, Redis has no relational diagram, and ClickHouse is shown without foreign keys.

Advanced features are not universally available across all drivers, and permissions and server versions affect results. Test workflows against a non-production database first.

## Screenshots

### Query plan summary

![Light theme showing a plain-English PostgreSQL execution plan summary](docs/assets/screenshots/explain-summary-light.png)

### Query plan graph

![Light theme showing a PostgreSQL execution plan graph and node details](docs/assets/screenshots/explain-graph-light.png)

The workspace above uses the dark theme; these execution plan views use the light theme. Additional captures are listed in the [asset checklist](docs/LAUNCH_PLAN.md#assets-to-capture).

## Positioning

Tantu is an MIT-licensed desktop option for exploring multiple database types and working with queries, data and schema comparisons. DBeaver, DataGrip, TablePlus, Beekeeper Studio and DbGate have different feature sets, editions and maturity; evaluate each against your databases, operating systems and workflow. Tantu does not claim feature parity with them.

## Architecture and development

Electron's main process owns connections, database drivers, local storage and SSH tunnels; a preload bridge exposes operations to the renderer, which uses Monaco and Tailwind CSS. See [architecture](docs/ARCHITECTURE.md) and [contributing](CONTRIBUTING.md).

## Roadmap

Ideas under consideration include broader compatibility testing, signed releases, migration validation and controlled AI-agent connectivity. These are proposals, not release commitments or implemented integrations. See [ROADMAP.md](ROADMAP.md).

## Frequently asked questions

**What is Tantu?** A desktop database GUI and SQL client for developers working with the databases listed above.

**Is it free and open source?** Yes. The repository is available under the [MIT License](LICENSE).

**Is it an alternative to DataGrip or DBeaver?** It is an option to evaluate for database exploration and SQL work; features and maturity differ.

**Does it work on macOS, Windows and Linux?** The release workflow targets all three and v1.0.0 has downloads for each. Check the release for available architectures and signing status.

**Does it support SSH tunneling?** Connection settings include SSH bastion configuration. Test your particular server and authentication setup.

**How are credentials stored?** Keychain mode stores secrets in an AES-256-GCM vault whose master key is protected using Electron `safeStorage`; session and ask modes avoid persistent password storage. OS backend availability matters. Connection metadata is stored separately.

**Can I use it with production databases?** You can connect, but safeguards are not a security boundary. Use least-privilege database accounts, backups and your normal change controls.

**Does it support AI coding agents or MCP?** No integration is implemented in this repository; these are [ideas for exploration](ROADMAP.md).

**How can I contribute?** Read [CONTRIBUTING.md](CONTRIBUTING.md), then open an issue or pull request. Report vulnerabilities privately as described in [SECURITY.md](SECURITY.md).

## Community and license

Created and maintained by [Jagadeshan H](https://github.com/jagadeshanh), with contributions welcome. Please be respectful under our [Code of Conduct](CODE_OF_CONDUCT.md). Tantu is distributed under the [MIT License](LICENSE). If it helps your work, share it with another developer.
