# Tantu

An open-source (MIT), DataGrip-style database client built with Electron and Tailwind CSS. Supports 10 major databases out of the box (PostgreSQL, MySQL, MariaDB, SQLite, SQL Server, Oracle Database, MongoDB, Redis, ClickHouse, and Snowflake).

## Screenshots

### Dark Theme
![Tantu Dark Theme](dark.png)

### Light Theme
![Tantu Light Theme](light.png)

## Installation

### Download Prebuilt Installers
Download the latest release for your OS from [GitHub Releases](https://github.com/jagadeshanh/tantu/releases/latest):

- **macOS** (Apple Silicon & Intel): Download `Tantu-<version>-arm64.dmg` (M1/M2/M3/M4) or `Tantu-<version>-x64.dmg` (Intel), open the DMG, and drag **Tantu** to **Applications**.
  - *First launch on unsigned builds*: if macOS Gatekeeper shows a warning, right-click **Tantu.app → Open**, or run:
    ```bash
    xattr -cr /Applications/Tantu.app
    ```
- **Windows**: Download and run `Tantu Setup <version>.exe` (or extract the portable `.zip`).
- **Linux**: Download `.AppImage` (`chmod +x Tantu-*.AppImage && ./Tantu-*.AppImage`), `.deb` (`sudo dpkg -i tantu_*.deb`), or `.rpm` (`sudo rpm -i tantu-*.rpm`).

### Run from Source
```bash
git clone https://github.com/jagadeshanh/tantu.git
cd tantu
npm install
npm start
```

For live-reloading development mode:
```bash
npm run dev
```

## Build & Package (v1.0.0)
```bash
# Test unpackaged desktop app locally
npm run pack

# Build installers for your current OS (outputs to dist/)
npm run dist:mac     # macOS .dmg + .zip (Apple Silicon & Intel)
npm run dist:mas     # Mac App Store .pkg
npm run dist:win     # Windows NSIS installer + .zip
npm run dist:appx    # Microsoft Store .appx / MSIX
npm run dist:linux   # Linux AppImage, .deb, .rpm
```

See [docs/PUBLISHING.md](docs/PUBLISHING.md) for the complete guide to signing, notarizing, and publishing Tantu to the **Mac App Store**, **Microsoft Store**, **Homebrew Cask**, **WinGet**, and **GitHub Releases**.

## Features
- **Secure Credential Vault**: Passwords and SSH secrets encrypted with `AES-256-GCM` + OS Keychain (`safeStorage`), with 3 password storage modes (`keychain`, `session`, `ask`).
- **Connection Management**: Quick Edit, Copy & Edit (with encrypted secret inheritance), Save as Copy, Duplicate, right-click Explorer menu, and sanitized Connection URL copy/paste.
- **Strict SSL/TLS & mTLS**: Configurable SSL modes (`disable`, `verify-full`, `verify-ca`, `require`) with custom Root CA, client certificate, and client private key support.
- **Native SSH Tunneling**: Loopback-only (`127.0.0.1`) bastion tunneling via `ssh2` with keepalive heartbeats and automatic teardown.
- **Production Safety Rails**: Environment tags & color-coded workspace, client + database-enforced Read-Only mode, Missing-WHERE safeguard, Primary Key edit protection, and atomic transactional grid commits (`BEGIN...COMMIT` / `ROLLBACK`).
- **Schema Explorer & Quick Switcher (`Cmd/Ctrl+P`)**: Lazy-loaded database/schema/object tree, table DDL viewer, and cross-connection Schema Diff & Result Set Diff.
- **Monaco SQL Editor**: Multi-tab consoles, auto-saved tabs, Saved Consoles, Favorites/Snippets, Query History, SQL formatter, manual transaction controls (`BEGIN`/`COMMIT`/`ROLLBACK`), and query cancellation.
- **Visual EXPLAIN / EXPLAIN ANALYZE**: 4-view execution plan analyzer (Raw Results, Plain English summary, Intelligent Optimizer with `CREATE INDEX` suggestions, Interactive SVG Graph).
- **Data Grid & Row Inspector (`Space`)**: Staged inline editing with SQL Code Review, Visual Multi-Condition Filter Builder, Foreign Key jump links, JSON pretty/minify & Date/Time pickers, selection aggregates, CSV/JSON import, and CSV/JSON/SQL INSERT/Markdown/TSV export.
- **Live DBA Monitor**: Active sessions, blocking lock chains, table/index storage sizes, and session termination.
- **Themes**: Light, System, and Dark themes.

## Layout
- `src/main/main.js` – Electron window, IPC handlers, lifecycle
- `src/main/connectionStore.js` – Envelope-encrypted credential vault & connection metadata
- `src/main/sshTunnel.js` – Native `ssh2` tunnel manager
- `src/main/drivers/` – Multi-database driver registry, TLS helpers, atomic DML & table data engine, EXPLAIN analyzer, DBA ops
- `src/renderer/` – UI (Tailwind CSS v3 + Monaco Editor)

## License
MIT License — see [LICENSE](LICENSE).
