# Tantu Feature Research & Post-v1.0 Roadmap

> **Context**: Tantu v1.0 already ships with 10 database drivers, envelope-encrypted OS Keychain vault (`AES-256-GCM`), strict SSL/TLS + mTLS, native SSH tunneling, production safety rails (Env tags, Read-Only, Missing-WHERE guard, PK protection, staged DML review), Visual 4-view `EXPLAIN` / `EXPLAIN ANALYZE`, Row Inspector, Visual Filter Builder, FK jump links, CSV/JSON import, multi-format export, Schema Diff & Result Diff, Live DBA Activity/Locks monitor, and Copy & Edit connections.
>
> Below is a prioritized research analysis of the highest-value capabilities to build next, based on developer & DBA workflows across DataGrip, TablePlus, DBeaver, and Beekeeper Studio.

---

## Tier 1 — Highest-ROI Daily Workflow Features (v1.1)

| # | Feature | Why It Matters | Effort |
| :-: | :--- | :--- | :---: |
| 1 | **Visual Table Structure Editor** | Users can view DDL and edit rows, but adding/altering columns, defaults, indexes, or foreign keys still requires hand-writing `ALTER TABLE`. A Structure tab with staged SQL preview completes the CRUD loop. | Medium |
| 2 | **Parameterized Queries (`:id`, `{{var}}`)** | Saved consoles and favorites become 10x more useful when placeholders automatically prompt for values before execution. | Low |
| 3 | **Connection Folders & Encrypted Bundle Export/Import** | Teams with 15+ connections need collapsible folders (by project/client/env) and a way to share connection templates (metadata-only or passphrase-encrypted `.tantu` bundles). | Low–Med |
| 4 | **Connection Keep-Alive & Auto-Reconnect** | Idle connections behind VPNs, corporate firewalls, or RDS proxies silently drop. Periodic heartbeat queries + transparent reconnect eliminate "connection terminated unexpectedly" errors. | Low |
| 5 | **Multi-Statement Split Results & Pinned Result Tabs** | Running multiple `SELECT` statements in one console should open side-by-side result sub-tabs; pinning a result tab lets devs compare before/after query runs without overwriting. | Medium |
| 6 | **Data Grid Power Controls** | Sticky/frozen ID columns, multi-column sorting (`Shift+Click`), column visibility/reordering popup, and auto-refresh timer (every 5s/10s/30s) for monitoring live tables. | Low–Med |
| 7 | **Query Row Limit Dropdown & Console Execution Log** | Quick cap selector (`100`, `500`, `1,000`, `All`) next to Run to prevent accidentally pulling 1M rows, plus a live bottom log of all queries (including internal metadata queries) sent to the server. | Low |

---

## Tier 2 — High-Differentiation Features (v1.2)

| # | Feature | Why It Matters | Effort |
| :-: | :--- | :--- | :---: |
| 8 | **Interactive ER Diagrams (SVG/Canvas)** | Auto-generate schema relationship diagrams from foreign keys with search, table grouping, pan/zoom, and PNG/SVG export — hugely valuable when onboarding to unfamiliar databases. | Medium |
| 9 | **DuckDB Driver + Local Parquet / CSV / JSON SQL** | DuckDB is the fastest-growing embedded analytics engine. Letting users drag-and-drop a `.parquet` or `.csv` file and query it with SQL (or join local files) is a major differentiator. | Low–Med |
| 10 | **Cloud IAM Auth & `~/.ssh/config` + `ssh-agent`** | Execute a shell auth command (e.g., `aws rds generate-db-auth-token`, `gcloud`) for short-lived tokens, and read `~/.ssh/config` / `SSH_AUTH_SOCK` so bastion tunnels work with zero manual config. | Medium |
| 11 | **Inline Quick Charts & Column Profiling** | 1-click Bar, Line, Area, and Pie charts from any query result, plus per-column quick stats (null %, distinct count, top values, min/max) without writing `GROUP BY`. | Medium |
| 12 | **Native Backup / Restore GUI & Excel (`.xlsx`) Export** | Friendly dialogs wrapping `pg_dump`/`pg_restore`/`mysqldump` and streaming large query results directly to `.xlsx` or `.csv` without loading everything into RAM. | Medium |
| 13 | **Global Database Data Search** | Search for a UUID, email, or order ID across every table and column in a schema when debugging production incidents. | Medium |

---

## Tier 3 — Modern Ecosystem & Power-User Features (v1.3+)

| # | Feature | Why It Matters | Effort |
| :-: | :--- | :--- | :---: |
| 14 | **Built-in Read-Only MCP Server** | Expose Tantu's configured connections to AI coding agents (Antigravity, Claude Code, Cursor) over local MCP using Tantu's OS Keychain vault and Read-Only guardrails — no plaintext DB passwords in `.env` or agent configs. | Medium |
| 15 | **Opt-In BYOK / Local-LLM SQL Assistant** | Natural-language-to-SQL, query optimization hints, and error explanation using the user's own API key (Gemini / OpenAI / Anthropic) or local Ollama — strictly opt-in, zero telemetry. | Medium |
| 16 | **PostgreSQL Extensions & NoSQL Tree View** | First-class visual inspection for `pgvector` / PostGIS / JSONB trees, plus a dedicated nested document editor for MongoDB and key/TTL browser for Redis. | Medium |
| 17 | **Split Editor Panes & Vim Mode** | Side-by-side consoles/grids (`Cmd/Ctrl+\`) and optional Vim keybindings in Monaco for keyboard-centric engineers. | Low–Med |
| 18 | **Database User / Role & Grants Viewer** | Quick read/audit view of database roles, table privileges, and row-level security (RLS) policies. | Medium |
