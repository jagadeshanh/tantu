# QueryDeck Feature Requirements (DataGrip · TablePlus · DBeaver)

> **Purpose**: Comprehensive gap analysis of the top 100 features from **JetBrains DataGrip**, **TablePlus**, and **DBeaver** (300 total) that are not yet present in QueryDeck.
> **Current Baseline (v0.2.0)**: Electron desktop app (vanilla JS + Tailwind CSS v3 + Monaco Editor), 10 DB drivers (PostgreSQL, MySQL, MariaDB, SQLite, SQL Server, Oracle, MongoDB, Redis, ClickHouse, Snowflake), OS Keychain + AES-256-GCM credential vault with 3 password modes, Explorer tree with lazy-loaded metadata, DataGrip-style View Data tab (filter, single-column sort, pagination, CSV export, Open in SQL) + hover/right-click context menu, multi-tab SQL console with basic live-schema autocomplete and query cancel, Light/System/Dark themes, and `npm run dev` hot-reload.

---

## Priority Legend
- **Must Have** — Core everyday database client workflow; high impact for developers & DBAs; should be built into QueryDeck's core release.
- **Nice to Have** — Advanced, specialized, enterprise, or ecosystem feature; valuable for future roadmap phases.

---

## Part 1: JetBrains DataGrip — Top 100 Missing Features (`DG-001` – `DG-100`)

### 1.1 SQL Editor & Intelligence (`DG-001` – `DG-018`)
| ID | Feature | Description | Priority |
| :--- | :--- | :--- | :--- |
| `DG-001` | Context-Aware JOIN & Alias Completion | Automatically suggests `JOIN ... ON` conditions from foreign keys and infers/completes table aliases and CTE columns. | Nice to Have |
| `DG-002` | Real-Time SQL Code Inspections | Runs continuous static analysis as you type to flag unresolved objects, type mismatches, redundant predicates, and `DELETE`/`UPDATE` statements missing a `WHERE` clause. | Nice to Have |
| `DG-003` | Intention Actions & Quick-Fixes | Provides contextual `Alt+Enter` actions to resolve inspection warnings, expand `SELECT *` wildcards, introduce table aliases, or rewrite clauses. | Nice to Have |
| `DG-004` | Live Templates (SQL Snippets) | Expands short customizable abbreviations (e.g., `sel`, `selc`, `ins`, `upd`) into parameterized SQL statements with tab-stop navigation. | **Must Have** |
| `DG-005` | Postfix SQL Completion | Transforms an already-typed table or expression into a full SQL clause via dot suffixes such as `.from`, `.cfrom`, or `.cast`. | Nice to Have |
| `DG-006` | Configurable SQL Code Formatter | Reformats SQL queries and scripts according to customizable dialect-specific style rules for casing, indentation, alignment, and wrapping. | **Must Have** |
| `DG-007` | Multi-Scope SQL Dialect Switching | Assigns specific SQL dialects globally, per project, per folder, or per file to ensure accurate parsing, highlighting, and inspections. | Nice to Have |
| `DG-008` | Language Injections in String Literals | Enables full syntax highlighting, completion, and formatting for JSON, XML, HTML, regex, or nested SQL embedded inside SQL string literals. | Nice to Have |
| `DG-009` | Inlay Hints | Renders non-editable inline annotations inside SQL code showing parameter names, target column names in `INSERT VALUES`, and inferred types. | Nice to Have |
| `DG-010` | Parameterized Queries & Value Prompt | Detects bind parameters (e.g., `:id`, `?`, `${var}`) and prompts for runtime values in a dialog before executing the statement. | Nice to Have |
| `DG-011` | SQL for MongoDB | Translates standard SQL `SELECT`/`JOIN`/`GROUP BY` queries into native MongoDB JavaScript shell commands with live JS script preview. | Nice to Have |
| `DG-012` | Multiple Carets & Column Selection | Places multiple cursors simultaneously across lines to edit, complete, or transform repetitive SQL constructs in parallel. | Nice to Have |
| `DG-013` | Quick Documentation Popup | Displays inline DDL definitions, column types, object comments, and built-in function signatures on shortcut or hover without leaving the editor. | Nice to Have |
| `DG-014` | AI Assistant Text-to-SQL & Error Diagnosis | Generates SQL from natural language as inline diffs and explains or troubleshoots failing queries using attached database object context. | Nice to Have |
| `DG-015` | Code Folding for SQL Blocks | Collapses and expands CTEs, subqueries, multi-line statements, and routine bodies to keep large SQL scripts readable. | Nice to Have |
| `DG-016` | Smart Paste of Code-Embedded SQL | Automatically strips host-language quotes, escape characters, and string concatenations when pasting SQL copied from application source code. | Nice to Have |
| `DG-017` | Safe SQL Refactorings (Rename) | Renames tables, columns, aliases, or CTEs across queries, views, and script files while automatically updating all references. | Nice to Have |
| `DG-018` | Smart Subquery & Statement Selection | Detects nested subqueries and statement boundaries so users can choose and execute a specific inner subquery or outer statement on the fly. | Nice to Have |

### 1.2 Data Editor & Grid (`DG-019` – `DG-036`)
| ID | Feature | Description | Priority |
| :--- | :--- | :--- | :--- |
| `DG-019` | Inline Cell Editing with Staged Submit | Edits grid cells directly with color-coded pending changes that can be previewed as generated DML, reverted, or batch-submitted. | **Must Have** |
| `DG-020` | Add, Duplicate & Delete Rows in Grid | Inserts new rows, clones existing records, or marks rows for deletion directly from the data grid toolbar prior to committing. | **Must Have** |
| `DG-021` | Editable SELECT Query Results | Permits editing data directly inside custom `SELECT` query result grids whenever the underlying table and primary key are resolvable. | Nice to Have |
| `DG-022` | Dedicated Value Editor Panel | Opens a docked side panel with syntax highlighting, formatting, and language injection for inspecting and editing large text, JSON, XML, or HTML cells. | **Must Have** |
| `DG-023` | Transpose View Mode | Flips the data grid so columns appear as rows and rows as columns, making wide records easy to inspect vertically. | Nice to Have |
| `DG-024` | Single Record View | Displays one row at a time in a vertical key-value form layout for rapid inspection and editing of wide tables. | **Must Have** |
| `DG-025` | Text, JSON & Tree View Modes | Switches grid output between table layout, collapsible JSON/document tree view, and raw formatted text view. | Nice to Have |
| `DG-026` | Foreign Key Hyperlink Navigation | Renders foreign key cell values as clickable links that jump directly to the referenced parent row or referencing child rows. | Nice to Have |
| `DG-027` | Client-Side Local Column Filter | Filters currently loaded grid rows instantaneously via column-header value checkboxes or text criteria without re-querying the database. | Nice to Have |
| `DG-028` | Multi-Column Sorting | Sorts data grids by multiple stacked columns with explicit priority indicators and per-column sort directions. | Nice to Have |
| `DG-029` | Data Grid Aggregates Panel | Automatically computes live summary statistics (`SUM`, `AVG`, `COUNT`, `MIN`, `MAX`, `MEDIAN`, distinct count) for any selected cell range. | **Must Have** |
| `DG-030` | Column Statistics & Distribution View | Displays per-column profiling metrics such as null percentage, distinct counts, and value distribution summaries without writing `GROUP BY` queries. | Nice to Have |
| `DG-031` | Sticky (Frozen) Columns | Pins key identifier columns to the left edge of the grid so they stay visible during horizontal scrolling. | Nice to Have |
| `DG-032` | Pinned Rows | Locks selected rows to the top of the data grid so they remain visible while scrolling or sorting other records. | Nice to Have |
| `DG-033` | Column Hiding, Reordering & Column List | Lets users show/hide, drag-reorder, and quickly search/jump to columns in wide tables via a Columns List popup. | Nice to Have |
| `DG-034` | Built-in Interactive Charts & Visualizations | Plots table or query result data directly into interactive bar, line, scatter, area, or pie charts with configurable axes and series. | Nice to Have |
| `DG-035` | Geo Viewer for Spatial Data | Renders PostGIS, MySQL, and MariaDB geometry/geography values (WKT/WKB points, lines, polygons) on an interactive map inside the IDE. | Nice to Have |
| `DG-036` | Image & Binary (BLOB) Preview & Export | Previews image BLOBs inline in the Value Editor and supports loading from or saving binary cell contents to local files. | Nice to Have |

### 1.3 Schema, DDL & Database Design (`DG-037` – `DG-048`)
| ID | Feature | Description | Priority |
| :--- | :--- | :--- | :--- |
| `DG-037` | Schema Diff & Structure Comparison | Compares two schemas, databases, or tables side-by-side with color-coded indicators to highlight created, altered, and dropped objects. | Nice to Have |
| `DG-038` | Automated DDL Migration Script Generation | Generates an editable SQL migration script from a schema diff to synchronize a target schema with an origin schema. | Nice to Have |
| `DG-039` | Visual ER Diagrams (UML) | Auto-generates interactive Entity-Relationship diagrams showing tables, columns, keys, and relationships, exportable to PNG, SVG, or UML. | Nice to Have |
| `DG-040` | Visual Modify Table / Object Dialog | Provides a GUI dialog to create or alter tables, columns, constraints, indexes, and triggers with a live generated SQL DDL preview. | Nice to Have |
| `DG-041` | DDL Generator & SQL Scripts Extraction | Generates complete `CREATE`/`DROP` DDL scripts for individual objects or entire schemas into the editor, clipboard, or files. | **Must Have** |
| `DG-042` | Routine, View & Trigger Source Editor | Opens stored procedures, functions, views, and triggers as editable source files with server-side conflict detection and merge dialogs on submit. | Nice to Have |
| `DG-043` | Virtual Foreign Keys | Defines IDE-level relationships between tables lacking enforced DB constraints, enabling FK navigation, JOIN completion, and ER diagram links. | Nice to Have |
| `DG-044` | Virtual Views | Saves complex SQL queries as virtual views in the explorer so they can be queried, browsed, and joined without altering the database. | Nice to Have |
| `DG-045` | DDL Data Sources & Local Script Mappings | Parses a local folder of DDL `.sql` files as a virtual data source and maps it to a live database for offline development and schema diffing. | Nice to Have |
| `DG-046` | Safe Delete with Dependency Check | Scans object usages and references before dropping tables, columns, or routines to warn against accidental breakage. | Nice to Have |
| `DG-047` | Database Object Grants & Permissions Editor | Views and modifies user roles, grants, and object-level privileges via Database Explorer and Modify dialogs. | Nice to Have |
| `DG-048` | Quick Object Creation Templates | Generates dialect-accurate DDL scaffolds for new schemas, tables, views, indexes, sequences, and routines directly from the explorer. | Nice to Have |

### 1.4 Navigation & Search (`DG-049` – `DG-058`)
| ID | Feature | Description | Priority |
| :--- | :--- | :--- | :--- |
| `DG-049` | Search Everywhere (Double Shift) | Provides a unified global fuzzy search across database objects, SQL files, IDE actions, settings, and query consoles. | **Must Have** |
| `DG-050` | Database Full-Text Data Search | Searches for matching text or numeric values across all tables and columns of selected schemas without writing manual `LIKE` queries. | Nice to Have |
| `DG-051` | Speed Search in Explorer & Lists | Filters and jumps to nodes in the Database Explorer or popups by typing partial names or camelCase/snake_case initials. | **Must Have** |
| `DG-052` | Find Usages Across Schemas & Files | Locates every reference to a table, column, view, or routine across views, stored procedures, project SQL files, and consoles. | Nice to Have |
| `DG-053` | Go to Declaration / Object Definition | Jumps directly from any SQL identifier in the editor to its node in the Database Explorer or its underlying DDL/source definition. | Nice to Have |
| `DG-054` | File & Object Structure View | Displays a filterable outline of statements, CTEs, routines, or table columns/indexes for fast navigation inside large scripts or tables. | Nice to Have |
| `DG-055` | In-Grid Client-Side Text Search | Searches and highlights matching text or regex across all visible cells in the currently loaded data grid page. | **Must Have** |
| `DG-056` | Recent Files & Recent Locations Switcher | Opens a quick-jump popup listing recently visited SQL tabs, data grids, and exact cursor locations with code previews. | Nice to Have |
| `DG-057` | Anonymous & Mnemonic Bookmarks | Tags specific SQL lines, files, or database objects with numbered/lettered bookmarks for instant keyboard recall. | Nice to Have |
| `DG-058` | Explorer Object & Schema Filtering | Filters the Database Explorer tree by selected schemas or regex name patterns to hide system, audit, or temporary objects. | **Must Have** |

### 1.5 Query Execution, Transactions & Performance (`DG-059` – `DG-070`)
| ID | Feature | Description | Priority |
| :--- | :--- | :--- | :--- |
| `DG-059` | Visual Query Execution Plan (EXPLAIN) | Renders database `EXPLAIN` output as an interactive tree/table and visual diagram showing scan types, joins, and estimated costs. | **Must Have** |
| `DG-060` | EXPLAIN ANALYZE Runtime Profiling | Executes queries with live instrumentation to display actual runtime milliseconds, row counts, and cost bottlenecks per plan node. | Nice to Have |
| `DG-061` | Compare Two Result Sets (Data Diff) | Opens a side-by-side diff viewer comparing two query result tabs or tables to highlight added, removed, and modified rows or cells. | Nice to Have |
| `DG-062` | Transaction Control Mode (Auto vs. Manual) | Switches sessions between Auto-commit and Manual transaction modes with live Commit and Rollback toolbar buttons reflecting open transaction state. | Nice to Have |
| `DG-063` | In-Editor Query Results | Optionally renders query result grids inline directly underneath the executed SQL statement inside the editor tab. | Nice to Have |
| `DG-064` | Multiple Sessions & Services Tool Window | Manages multiple concurrent database sessions per connection, displaying active queries, execution logs, and result tabs in one panel. | Nice to Have |
| `DG-065` | Pin & Rename Result Tabs | Pins result tabs so subsequent query executions open in new tabs instead of overwriting previous outputs, with custom tab naming. | Nice to Have |
| `DG-066` | Query Execution History Browser | Maintains a searchable history of all executed queries per data source with timestamps and one-click insertion back into the editor. | **Must Have** |
| `DG-067` | Persistent SQL Execution Log File | Records every executed statement and system command to an accessible local SQL log file for auditing and troubleshooting. | Nice to Have |
| `DG-068` | Run Configurations for SQL Scripts | Saves reusable run configurations that execute ordered batches of SQL script files against designated data sources and schemas. | Nice to Have |
| `DG-069` | Auto-Refresh Data Grid | Periodically re-executes the active table or query view on a configurable timer interval for live data monitoring. | Nice to Have |
| `DG-070` | Introspection Levels for Large Databases | Scales metadata loading across three progressive levels (names only, schema without source, full) so massive databases connect rapidly. | Nice to Have |

### 1.6 Connections, Security & Environment Management (`DG-071` – `DG-081`)
| ID | Feature | Description | Priority |
| :--- | :--- | :--- | :--- |
| `DG-071` | SSH Tunneling (Password, Key Pair, ssh-agent) | Connects to databases behind bastion/jump hosts over SSH using passwords, OpenSSH/PuTTY keys, or `~/.ssh/config` and `ssh-agent`. | Nice to Have |
| `DG-072` | Custom SSL/TLS Certificates & Verification Modes | Configures CA, client certificate, and client private key files along with strict verification modes (`require`, `verify-ca`, `verify-full`). | Nice to Have |
| `DG-073` | Global Read-Only Connection Mode | Locks a data source as read-only to block all DML/DDL statements and grid edits, protecting production environments from accidental writes. | **Must Have** |
| `DG-074` | Environment Color Coding | Assigns distinct colors to connections (e.g., red for Prod, green for Dev) that tint explorer nodes, editor tabs, and toolbars. | **Must Have** |
| `DG-075` | Cloud IAM Authentication (AWS / GCP / Azure) | Authenticates to cloud-managed databases using temporary IAM session tokens and cloud credential profiles instead of static passwords. | Nice to Have |
| `DG-076` | Kerberos & Integrated Enterprise Auth | Supports Kerberos (JAAS/krb5), LDAP, and Windows Integrated/NTLM authentication for enterprise relational and big-data clusters. | Nice to Have |
| `DG-077` | Custom JDBC Drivers & Driver Version Switching | Adds custom third-party JDBC driver JARs or switches driver versions per data source to support niche or legacy databases. | Nice to Have |
| `DG-078` | Data Source Grouping & Folders | Organizes connections into collapsible hierarchical folders (e.g., by client, environment, or service) in the Database Explorer. | Nice to Have |
| `DG-079` | Shareable Data Source Configurations (XML) | Copies and pastes data source definitions as XML (without secrets) or stores them in `.idea/dataSources.xml` for Git-based team sharing. | Nice to Have |
| `DG-080` | Connection Startup Scripts | Automatically runs custom initialization SQL (e.g., `SET ROLE`, `SET search_path`, warehouse selection) whenever a new session opens. | Nice to Have |
| `DG-081` | Keep-Alive Queries & Auto-Disconnect | Sends periodic keep-alive queries to prevent firewall idle drops and optionally auto-disconnects idle sessions after a timeout. | Nice to Have |

### 1.7 Import, Export & Data Transfer (`DG-082` – `DG-091`)
| ID | Feature | Description | Priority |
| :--- | :--- | :--- | :--- |
| `DG-082` | Multi-Format Data Extractors | Exports or copies grid data as SQL `INSERT`/`UPDATE` statements, JSON, XML, Markdown tables, HTML, TSV, or Excel `.xlsx` in addition to CSV. | **Must Have** |
| `DG-083` | Custom Scripted Data Extractors (Groovy/JS) | Lets users write and share custom Groovy or JavaScript extractor scripts to format exported or copied data into any bespoke text format. | Nice to Have |
| `DG-084` | Multi-Cell Range Copy & Spreadsheet Paste | Copies arbitrary rectangular cell selections using the active extractor and pastes tabular TSV/CSV ranges directly from Excel/Sheets into the grid. | Nice to Have |
| `DG-085` | Visual File Import Wizard (CSV, TSV, JSON, Excel) | Imports local CSV, TSV, JSON, or `.xlsx` files into new or existing tables with automatic schema inference, type mapping, and live preview. | Nice to Have |
| `DG-086` | Cross-Database Copy Table Wizard (`F5`) | Copies table structures and data directly between schemas or completely different database engines via drag-and-drop or `F5`. | Nice to Have |
| `DG-087` | Native Dump & Restore Integration | Wraps native CLI utilities (`pg_dump`, `pg_restore`, `psql`, `mysqldump`, `mysql`) in GUI dialogs for full database backups and restores. | Nice to Have |
| `DG-088` | Export Entire Query Result to File | Streams full query results directly to a file on disk without loading all pages into the data grid first. | Nice to Have |
| `DG-089` | Export Query Results to Another Table | Exports the output of any SQL query directly into a newly created or existing table in the same or another data source. | Nice to Have |
| `DG-090` | Compare with Clipboard Diff Viewer | Compares any selected SQL snippet, DDL, or text cell directly against the current system clipboard in a side-by-side diff viewer. | Nice to Have |
| `DG-091` | Customizable CSV/TSV Format Profiles | Defines reusable delimiter, quoting, escaping, header, and null-value format profiles for consistent data import and export. | Nice to Have |

### 1.8 Versioning, Collaboration & Workspace Productivity (`DG-092` – `DG-100`)
| ID | Feature | Description | Priority |
| :--- | :--- | :--- | :--- |
| `DG-092` | Automatic Local History & Rollback | Continuously snapshots every edit to SQL consoles and files independently of Git, with a diff viewer to restore deleted or overwritten code. | Nice to Have |
| `DG-093` | Built-in Git & VCS Integration | Provides native Git commit, push/pull, branch switching, blame annotations, and visual merge conflict resolution for SQL projects. | Nice to Have |
| `DG-094` | Workspace Project Files & Attached Directories | Mounts local directories of SQL scripts, migrations, and documentation directly inside the IDE sidebar for organized project workflows. | Nice to Have |
| `DG-095` | Scratch Files & Scratch Buffers | Creates persistent, runnable SQL or text scratchpads outside any project directory for quick experiments and temporary notes. | Nice to Have |
| `DG-096` | Split Editor & Side-by-Side Tabs | Splits the workspace horizontally or vertically to view and edit multiple SQL consoles, data grids, and diagrams simultaneously. | Nice to Have |
| `DG-097` | Presentation, Distraction-Free & Zen Modes | Hides window chrome, toolbars, and side panels on demand for focused query authoring or live screen-sharing demos. | Nice to Have |
| `DG-098` | Customizable Keymaps & Vim Mode | Supports switching between IDE keymaps, rebinding any shortcut, or enabling full Vim modal editing via IdeaVim. | Nice to Have |
| `DG-099` | Plugin Ecosystem & Marketplace | Extends IDE capabilities with installable plugins for themes, keymaps, cloud toolkits, CSV editors, and additional database tools. | Nice to Have |
| `DG-100` | Settings Sync Across Machines | Synchronizes themes, keymaps, live templates, code styles, and plugin configurations across multiple workstations automatically. | Nice to Have |

---

## Part 2: TablePlus — Top 100 Missing Features (`TP-001` – `TP-100`)

### 2.1 Data Browsing & Inline Editing (`TP-001` – `TP-018`)
| ID | Feature | Description | Priority |
| :--- | :--- | :--- | :--- |
| `TP-001` | Inline Cell Editing | Double-click any cell in the data grid to edit values directly like a spreadsheet without writing `UPDATE` statements. | **Must Have** |
| `TP-002` | Add & Delete Rows Inline | Insert new rows or mark existing rows for deletion directly in the data grid toolbar or via keyboard shortcuts. | **Must Have** |
| `TP-003` | Duplicate Row | Clone one or more selected rows in place (`Cmd/Ctrl+D`) to quickly create similar records before committing. | **Must Have** |
| `TP-004` | Multi-Condition Visual Filter Builder | Stack multiple structured filter rules (column, operator such as equals/contains/`IS NULL`, and value) instead of typing raw `WHERE` clauses. | Nice to Have |
| `TP-005` | Right Sidebar Vertical Row Inspector | Press `Space` to inspect and edit all columns of the selected row vertically in a dedicated side panel without horizontal scrolling. | **Must Have** |
| `TP-006` | Row Inspector Field & Value Search | Filter fields in the right sidebar by column name or prefix with `>` to search across the selected row's cell values. | Nice to Have |
| `TP-007` | JSON Pretty & Minify Viewer | Format and minify JSON or text cell values inside the right sidebar with an optional Auto Pretty JSON setting. | **Must Have** |
| `TP-008` | Special Cell Value Presets | Right-click a cell (or press `Opt+Enter`) to explicitly assign `NULL`, `DEFAULT`, `EMPTY`, or `NOW()` without typing raw literals. | **Must Have** |
| `TP-009` | Inline Date & Time Picker | Pick dates and timestamps from a visual calendar and time selector when editing temporal columns in the grid or sidebar. | Nice to Have |
| `TP-010` | Binary / BLOB File Loader | Load local binary files into BLOB/`bytea` cells or inspect binary payloads directly from the cell value menu. | Nice to Have |
| `TP-011` | Foreign Key Quick Navigation | Jump directly from a foreign key cell value in the data grid to the referenced record in the parent table. | Nice to Have |
| `TP-012` | Copy Rows As SQL INSERT | Right-click selected rows to copy ready-to-run `INSERT INTO` SQL statements directly to the clipboard. | **Must Have** |
| `TP-013` | Copy Rows/Cells As JSON | Serialize selected grid rows or cell ranges directly to the clipboard as formatted JSON. | **Must Have** |
| `TP-014` | Copy Rows/Cells As Markdown & HTML | Copy selected grid rows as formatted Markdown tables, HTML tables, or plain text for docs and tickets. | **Must Have** |
| `TP-015` | Copy CSV with Header Toggle | Copy selected rows as CSV/TSV with customizable delimiters and an option to include or omit column header names. | **Must Have** |
| `TP-016` | NoSQL Document & Tree View | Browse and edit nested JSON documents and key structures in an expandable tree/document view for MongoDB, Redis, Elasticsearch, and DynamoDB. | Nice to Have |
| `TP-017` | Inline Editing of SQL Query Results | Edit cells directly inside compatible `SELECT` query result grids and commit generated updates back to the underlying table. | Nice to Have |
| `TP-018` | Row-by-Row Streaming & Async Loading | Stream large result sets asynchronously row-by-row so huge queries remain responsive without freezing the UI. | Nice to Have |

### 2.2 Safe Mode, Staging & Code Review (`TP-019` – `TP-026`)
| ID | Feature | Description | Priority |
| :--- | :--- | :--- | :--- |
| `TP-019` | Local Staged Changes Buffer | Hold all inline data edits, row additions, deletions, and schema alterations locally as pending changes until explicitly committed (`Cmd/Ctrl+S`). | **Must Have** |
| `TP-020` | Discard Pending Changes | Roll back all uncommitted local grid and structure modifications in a single action (`Cmd+Shift+Delete`) before touching the server. | **Must Have** |
| `TP-021` | Visual Pending-Change Highlighting | Color-code modified cells, newly inserted rows, and rows queued for deletion in the grid so pending changes are unmistakable. | **Must Have** |
| `TP-022` | SQL Code Preview & Review Panel | Open the Code Review view (`Cmd+Shift+P`) to inspect the exact auto-generated `INSERT`, `UPDATE`, `DELETE`, or `ALTER` SQL before committing. | **Must Have** |
| `TP-023` | Per-Connection Safe Mode Levels | Configure each connection with granular protection levels (Silent, Alert Mode 1/2, Safe Mode 1/2) to guard sensitive databases. | Nice to Have |
| `TP-024` | Read-Query Exclusion in Alert Mode | Allow read-only statements (`SELECT`, `SHOW`, `EXPLAIN`) to bypass Safe Mode prompts while still gating write operations. | Nice to Have |
| `TP-025` | Password & Touch ID Execution Gate | Require re-entering the database password or authenticating via macOS Touch ID before running destructive queries in Safe Mode. | Nice to Have |
| `TP-026` | Missing WHERE Clause Safeguard | Automatically warn the user before executing `UPDATE` or `DELETE` statements that omit a `WHERE` clause. | **Must Have** |

### 2.3 SQL Editor, Execution & Snippets (`TP-027` – `TP-042`)
| ID | Feature | Description | Priority |
| :--- | :--- | :--- | :--- |
| `TP-027` | Run All Statements | Execute every statement in the active SQL editor tab at once using `Cmd/Ctrl+Shift+Enter` alongside Run Current. | **Must Have** |
| `TP-028` | Multi-Query Split Result Tabs | Automatically display results from multiple statements executed together in separate result tabs below the editor. | Nice to Have |
| `TP-029` | Built-in SQL Formatter (Beautify/Minify) | Format, beautify, or minify SQL queries (`Cmd+I`) with configurable indentation and Standard, Tabular Left, or Tabular Right styles. | **Must Have** |
| `TP-030` | Auto-Uppercase SQL Keywords | Automatically convert SQL keywords to uppercase while typing or formatting in the editor. | Nice to Have |
| `TP-031` | Query Parameters & Variable Prompt | Use parameterized placeholders (`:name`, `%name%`, `?`, `${name}`, `$name`, `{{name}}`) that prompt for values in a dialog before execution. | Nice to Have |
| `TP-032` | Query Execution Row Limit Selector | Quickly cap returned rows (from 100 up to 500,000, or unlimited) via a dropdown next to the Run button. | Nice to Have |
| `TP-033` | Persistent Query History | Automatically log every executed SQL query with timestamps so past queries can be searched and reopened later. | **Must Have** |
| `TP-034` | Query Favorites Library | Save frequently used SQL scripts as named `.sql` favorites organized into reusable folders. | **Must Have** |
| `TP-035` | Keyword Binding & SQL Snippets | Bind saved favorite queries to short trigger keywords so typing the keyword in the editor expands the full SQL snippet via autocomplete. | **Must Have** |
| `TP-036` | Auto-Save Query Tabs & Favorites | Automatically persist unsaved SQL editor tabs and sync edits back to saved favorite `.sql` files across restarts. | **Must Have** |
| `TP-037` | Open & Save Local SQL Files | Open `.sql` files from disk into editor tabs and save modified query buffers back to the filesystem. | **Must Have** |
| `TP-038` | Editor Vim Keybinding Mode | Switch the SQL editor between default Sublime-style keybindings and full Vim modal editing and motions. | Nice to Have |
| `TP-039` | Line & Block Comment Toggle | Toggle SQL comments on the current line or selected block with a single shortcut (`Cmd/Ctrl+/`). | **Must Have** |
| `TP-040` | Console Log Bottom Panel | Inspect a live, syntax-highlighted log of up to 1,000 recent queries (including internal metadata queries) sent to the server with timestamps. | Nice to Have |
| `TP-041` | Split Editor & Workspace Panes | Split the workspace horizontally or vertically (`Cmd+Shift+D`) to compare tables and queries side-by-side. | Nice to Have |
| `TP-042` | Explain Query Execution | Run and inspect database `EXPLAIN` plans directly in the SQL editor workflow to diagnose slow queries. | **Must Have** |

### 2.4 Table Structure, Schema & DDL (`TP-043` – `TP-056`)
| ID | Feature | Description | Priority |
| :--- | :--- | :--- | :--- |
| `TP-043` | Dedicated Table Structure Tab | Switch any open table between its Data view and Structure view (`Ctrl+Cmd+]`) to inspect and edit schema metadata. | Nice to Have |
| `TP-044` | Visual Create Table Builder | Create new tables via a GUI form defining columns, data types, defaults, and constraints without hand-writing `CREATE TABLE` DDL. | Nice to Have |
| `TP-045` | Inline Column Editing | Modify existing column names, data types, nullability (`is_nullable`), default values, and comments directly in the Structure tab. | Nice to Have |
| `TP-046` | Drag-and-Drop Column Reordering | Reorder table columns visually by dragging row handles in the Structure tab for supported engines (MySQL, MariaDB, ClickHouse). | Nice to Have |
| `TP-047` | Visual Index & Check Constraint Manager | View, create, edit, and drop table indexes and `CHECK` constraints in a dedicated Index tab. | Nice to Have |
| `TP-048` | Visual Foreign Key Constraint Builder | Define foreign keys via a popover selecting referenced tables/columns and `ON UPDATE` / `ON DELETE` behaviors (`CASCADE`, `RESTRICT`, `SET NULL`, etc.). | Nice to Have |
| `TP-049` | Visual Trigger Editor | Create, edit, and drop `BEFORE`/`AFTER` `INSERT`/`UPDATE`/`DELETE` triggers with an embedded SQL editor from the Structure tab. | Nice to Have |
| `TP-050` | Database Create, Rename & Drop GUI | Create new databases, rename existing databases, or drop databases directly from the workspace switcher UI. | Nice to Have |
| `TP-051` | Truncate Table Action | Empty all rows from a table with a single right-click Truncate action and confirmation prompt while preserving its schema. | **Must Have** |
| `TP-052` | Clone / Duplicate Table | Duplicate an existing table's structure (and optionally data, depending on driver) directly from the sidebar context menu. | Nice to Have |
| `TP-053` | Copy Script As Creation DDL | Right-click any table or database object to copy its complete `CREATE` DDL script directly to the clipboard. | **Must Have** |
| `TP-054` | View & Function Definition Editor | Open, inspect, and alter stored views, functions, and routines directly from the object explorer. | Nice to Have |
| `TP-055` | Table Properties & Storage Info | Inspect table-level metadata such as engine, collation, character set, auto-increment counter, and comment in the Structure view. | Nice to Have |
| `TP-056` | Drop Table & Object GUI | Drop tables, views, indexes, or constraints via context menus with staged review or confirmation dialogs. | **Must Have** |

### 2.5 Connections, Security & Auth (`TP-057` – `TP-068`)
| ID | Feature | Description | Priority |
| :--- | :--- | :--- | :--- |
| `TP-057` | Built-in Native SSH Tunneling | Establish SSH tunnels natively inside the app without spawning unmanaged external `ssh` or PuTTY processes, ensuring clean teardown on close. | Nice to Have |
| `TP-058` | SSH Private Key & Config Support | Authenticate SSH tunnels using passwords, imported private key files (`.pem`, etc.), or entries from local `~/.ssh/config`. | Nice to Have |
| `TP-059` | Full SSL/TLS Certificate Configuration | Supply custom CA certificates, client certificates, and client private keys for strict mutual TLS (mTLS) database connections. | Nice to Have |
| `TP-060` | Unix Domain Socket Connections | Connect to local MySQL or PostgreSQL servers directly via Unix domain socket file paths instead of TCP/IP host and port. | Nice to Have |
| `TP-061` | Dynamic CLI / Cloud IAM Auth Tokens | Execute shell commands (e.g., `aws rds generate-db-auth-token`) in the connection auth field to fetch short-lived cloud IAM tokens automatically. | Nice to Have |
| `TP-062` | Connection Groups & Folders | Organize saved database connections into collapsible named groups by project, client, or infrastructure tier. | Nice to Have |
| `TP-063` | Environment Tags (Prod/Staging/Dev) | Label connections with built-in or custom environment tags (Production, Staging, Development, Local) displayed prominently in the workspace. | **Must Have** |
| `TP-064` | Custom Status Bar Colors | Assign high-visibility status colors (such as red for Production) to tint the workspace status bar as a constant visual safety cue. | **Must Have** |
| `TP-065` | Encrypted Connection Export & Import | Export saved connections as an encrypted bundle and import them seamlessly across macOS, Windows, and Linux installations. | Nice to Have |
| `TP-066` | Duplicate Saved Connection | Clone an existing connection profile in one click to rapidly configure similar staging or replica endpoints. | **Must Have** |
| `TP-067` | Extended Cloud & NoSQL Drivers | Connect natively to additional engines beyond QueryDeck's 10, including DuckDB, CockroachDB, Redshift, BigQuery, Cassandra, Elasticsearch, DynamoDB, Athena, libSQL, and Cloudflare D1. | Nice to Have |
| `TP-068` | Direct Local-to-Server Architecture | Guarantee all database traffic and credentials remain strictly between the user's machine and database server with zero cloud relay. | Nice to Have |

### 2.6 Navigation, Search & Visualization (`TP-069` – `TP-078`)
| ID | Feature | Description | Priority |
| :--- | :--- | :--- | :--- |
| `TP-069` | Open Anything Quick Switcher | Press `Cmd/Ctrl+P` to fuzzy-search and instantly jump to any table, view, function, schema, connection, diagram, or tool. | **Must Have** |
| `TP-070` | Global Database Data Search | Search for a specific value across every table and column in a database simultaneously when you do not know which table holds it. | Nice to Have |
| `TP-071` | Native Interactive ER Diagrams | Visualize database tables, columns, and foreign key relationships on an interactive schema diagram canvas. | Nice to Have |
| `TP-072` | Direct Schema Editing in ER Diagrams | Add tables, edit columns or indexes, and create or drop foreign keys directly inside the ER Diagram view and batch-commit (`Cmd+S`). | Nice to Have |
| `TP-073` | ER Diagram Auto-Layout & Color Grouping | Automatically color-code related tables linked by foreign keys, search the canvas (`Cmd+F`), sort tables, and auto-arrange layouts. | Nice to Have |
| `TP-074` | Built-in Metrics Board Canvas | Build live internal monitoring dashboards on a lockable grid canvas with SQL-driven widgets. | Nice to Have |
| `TP-075` | SQL-Driven Charts & Scoreboards | Visualize query results on the Metrics Board as bar charts, line charts, pie charts, scoreboards, and live data tables. | Nice to Have |
| `TP-076` | Interactive Metrics Board Controls | Add dropdowns and input fields to Metrics Boards that pass live filter parameters into connected SQL dashboard queries. | Nice to Have |
| `TP-077` | Quick Database Switcher | Switch active databases or schemas within the same server connection directly from a toolbar dropdown without opening a new connection. | Nice to Have |
| `TP-078` | Pane & Tab Keyboard Navigation | Cycle rapidly between split panes (`Opt+Cmd+[ / ]`), open tabs, and workspaces entirely from the keyboard. | Nice to Have |

### 2.7 Import, Export, Backup & Sync (`TP-079` – `TP-087`)
| ID | Feature | Description | Priority |
| :--- | :--- | :--- | :--- |
| `TP-079` | Import CSV into Table | Import data from CSV files directly into existing or new database tables via a guided GUI workflow. | Nice to Have |
| `TP-080` | Import JSON Data | Import structured JSON files directly into database tables or collections without writing custom scripts. | Nice to Have |
| `TP-081` | Import & Execute SQL Dump Files | Load and execute `.sql` dump files against a target database directly from the Import menu. | Nice to Have |
| `TP-082` | Export to JSON Format | Export full tables, filtered grid views, or SQL query results to valid JSON files. | **Must Have** |
| `TP-083` | Export to SQL Dump | Export tables or query results as runnable `.sql` scripts containing schema and/or `INSERT` statements. | **Must Have** |
| `TP-084` | Export to Excel (`.xlsx`) | Export table data, filtered views, or query results directly to Microsoft Excel spreadsheets. | Nice to Have |
| `TP-085` | 1-Click Sync Database Utility | Synchronize databases or selected tables between two servers or between a server and a local folder using native dump/restore tools over SSH. | Nice to Have |
| `TP-086` | Scheduled Automated Backups | Configure recurring database backups and restorations on automated schedules ranging from hourly to monthly. | Nice to Have |
| `TP-087` | Legacy File-Based Backup & Restore | Run manual dump-based database backups and restorations with granular driver options for PostgreSQL, MySQL, and MariaDB. | Nice to Have |

### 2.8 DBA, AI, Plugins & Workspace Productivity (`TP-088` – `TP-100`)
| ID | Feature | Description | Priority |
| :--- | :--- | :--- | :--- |
| `TP-088` | Database Users & Privileges Manager | Create/edit database users and grant or revoke granular permissions via a GUI without typing raw `GRANT`/`REVOKE` SQL. | Nice to Have |
| `TP-089` | Active Process List & Query Killer | Inspect live server sessions and slow-running queries in a process list and terminate problematic queries immediately. | Nice to Have |
| `TP-090` | Built-in Multi-Provider AI Assistant | Write, explain, and refactor SQL queries using an integrated sidebar AI assistant supporting OpenAI, Anthropic, Google AI, OpenRouter, and Ollama. | Nice to Have |
| `TP-091` | AI Chat in ER Diagrams & Metrics Boards | Ask the integrated AI assistant questions directly inside ER Diagrams and Metrics Boards to reason about schemas and performance metrics. | Nice to Have |
| `TP-092` | Built-in Model Context Protocol (MCP) Server | Run a local MCP server so external AI coding agents (Claude Code, Cursor, Codex, Copilot) can inspect schemas and query saved connections. | Nice to Have |
| `TP-093` | MCP Server Security & Approval Gates | Protect the built-in MCP server with custom port binding, TLS, auto-generated access tokens, and interactive approval prompts for write queries. | Nice to Have |
| `TP-094` | Extensible Plugin System & Manager | Install, manage, and build custom JavaScript/Lua plugins (such as UUID generators or visual explainers) via the Plugin Manager (`Cmd+L`). | Nice to Have |
| `TP-095` | Multiple Independent Workspace Windows | Open multiple separate database connection windows (`Cmd+N`) simultaneously for side-by-side multi-environment workflows. | Nice to Have |
| `TP-096` | Workspace & Session Restore on Launch | Automatically reopen previous workspace windows, connections, and tabs when restarting the application. | Nice to Have |
| `TP-097` | Custom JSON Themes & Built-in Color Palettes | Choose from curated built-in palettes or duplicate, edit, import, and export custom JSON themes. | Nice to Have |
| `TP-098` | Independent Font & Line-Height Controls | Customize font family, font size, and line height independently for the SQL Editor, Data Table, and general application UI. | Nice to Have |
| `TP-099` | Fully Customizable Keymap | Remap keyboard shortcuts across tabs, panes, query execution, formatting, and workspaces in Settings > Keymap with searchable preferences. | Nice to Have |
| `TP-100` | Native Cross-Platform & Mobile Ecosystem | Deliver lightweight native binaries across macOS, Windows, Linux, and iOS (iPhone & iPad) with low memory overhead. | Nice to Have |

---

## Part 3: DBeaver — Top 100 Missing Features (`DB-001` – `DB-100`)

### 3.1 Data Viewer & Editor (`DB-001` – `DB-022`)
| ID | Feature | Description | Priority |
| :--- | :--- | :--- | :--- |
| `DB-001` | Inline Cell Editing & Staged Commits | Edit cell values directly in the data grid with pending-change highlighting, undo/redo, and batch Save/Revert commits. | **Must Have** |
| `DB-002` | Row Insertion, Duplication & Deletion | Add new rows, duplicate existing rows, or mark rows for deletion (highlighted in red) directly from the grid toolbar before committing. | **Must Have** |
| `DB-003` | Record (Vertical) View Mode | Toggle between spreadsheet grid mode and a single-record vertical key-value layout for inspecting wide tables with many columns. | **Must Have** |
| `DB-004` | Value Viewer & Editor Side Panel | Dedicated side panel (`F7`) for viewing and editing long text, JSON, XML, HTML, or binary content with format switching and local file load/save. | **Must Have** |
| `DB-005` | Spatial (GIS) Map Viewer | Interactive map panel that renders PostGIS, MySQL, and GeoPackage geometry/geography columns with zoom, CRS switching, tile layers, and map export. | Nice to Have |
| `DB-006` | JSON & XML Tree Viewers | Structured tree navigation with syntax highlighting, code folding, validation, and auto-formatting for JSON and XML cell or document values. | Nice to Have |
| `DB-007` | Binary/BLOB Hex Editor & Image Preview | Inspect and edit binary/BLOB columns in a hexadecimal editor or render embedded image blobs directly inside the Value Panel. | Nice to Have |
| `DB-008` | Calc Panel (Selection Aggregations) | Side panel that automatically computes summary statistics (`COUNT`, `SUM`, `AVG`, `MIN`, `MAX`, distinct count) for currently selected grid cells. | **Must Have** |
| `DB-009` | Drag-and-Drop Grouping Panel | Dynamic `GROUP BY` panel where dragging column headers aggregates rows with configurable functions and lets you inspect the generated SQL. | Nice to Have |
| `DB-010` | References Panel (Master-Detail FK Navigation) | Side panel displaying parent referenced rows and child referencing rows via foreign keys, with one-click navigation into related tables. | Nice to Have |
| `DB-011` | Foreign Key Cell Hyperlinks & Value Hints | Inline cell hints and clickable links on foreign-key values to preview or jump directly to the referenced record without writing JOINs. | Nice to Have |
| `DB-012` | Multi-Column Sorting & Saved Column Filters | Sort by multiple columns simultaneously with priority order, apply quick per-column value filters, and persist filter/sort presets per table. | Nice to Have |
| `DB-013` | Conditional Row Coloring & Gradients | Highlight entire rows based on cell value matches, numeric ranges, regex rules, or color gradients for quick visual outlier detection. | Nice to Have |
| `DB-014` | Column Pinning, Hiding & Reordering | Pin key columns to the left edge, hide irrelevant columns, and reorder columns in the grid with per-table layout persistence. | Nice to Have |
| `DB-015` | Custom Data Formatters & Type Transformers | Customize display formatting for dates, timestamps, numbers, booleans, and UUIDs, or apply transformers (e.g., epoch-to-date, Base64 decode). | Nice to Have |
| `DB-016` | Advanced Multi-Cell Copy & Paste | Copy selected cells or rows as TSV, JSON, Markdown, HTML, SQL `INSERT`/`UPDATE` statements, or custom-delimited text with optional headers. | **Must Have** |
| `DB-017` | Virtual Foreign Keys & Virtual Columns | Define client-side logical foreign keys and computed virtual columns in the workspace when physical database constraints are absent. | Nice to Have |
| `DB-018` | In-Grid Find & Replace | Search across loaded result rows with regex/case options and perform inline find-and-replace across editable cells. | **Must Have** |
| `DB-019` | Auto-Refresh Data Grid | Configure an automatic polling interval on a Data Grid or query result tab to continuously refresh live table data. | Nice to Have |
| `DB-020` | Row-Level Metadata Inspector Panel | Side panel displaying column data types, nullability, precision, scale, and source table/schema metadata for the active result set. | Nice to Have |
| `DB-021` | Result Set Pinning & Side-by-Side Comparison | Pin query result tabs to prevent overwriting on subsequent runs and compare two result sets side by side. | Nice to Have |
| `DB-022` | Plain-Text Grid Presentation Mode | Switch the data viewer into monospaced ASCII/plain-text table presentation for quick copy-pasting into logs, tickets, or terminals. | Nice to Have |

### 3.2 ER Diagrams & Visualization (`DB-023` – `DB-030`)
| ID | Feature | Description | Priority |
| :--- | :--- | :--- | :--- |
| `DB-023` | Automatic Schema & Table ER Diagrams | Auto-generate interactive Entity-Relationship diagrams for any schema or table showing columns, data types, primary keys, and foreign-key relations. | Nice to Have |
| `DB-024` | Custom Multi-Connection ER Diagrams | Create standalone custom diagrams by dragging and dropping tables from one or multiple database connections onto a shared canvas. | Nice to Have |
| `DB-025` | ER Diagram Notations & Visual Customization | Switch between IDEF1X and Crow's Foot notations, toggle attribute visibility (PK only, data types, nullability), and apply auto-layout algorithms. | Nice to Have |
| `DB-026` | ER Diagram Notes, Grouping & Export | Annotate diagrams with text notes and colored containers, print diagrams, or export them to PNG, SVG, GraphML, and PDF. | Nice to Have |
| `DB-027` | Interactive Query Result Charts | Visualize SQL result sets as bar, line, pie, or scatter charts directly inside the data viewer with configurable axes and series. | Nice to Have |
| `DB-028` | Real-Time Database Performance Dashboards | Monitor live KPIs (active sessions, transactions/sec, I/O, disk/memory usage) using continuously polling SQL-backed dashboard widgets. | Nice to Have |
| `DB-029` | Predefined & Custom Dashboard Catalog | Use built-in monitoring dashboards for PostgreSQL, MySQL, Oracle, and other engines, or author and share custom SQL dashboard charts. | Nice to Have |
| `DB-030` | Graph-Based Execution Plan Visualizer | Render query execution plans as interactive node-link graphs (horizontal/vertical) highlighting high-cost operators, join types, and scan bottlenecks. | Nice to Have |

### 3.3 SQL Editor, Execution & AI (`DB-031` – `DB-048`)
| ID | Feature | Description | Priority |
| :--- | :--- | :--- | :--- |
| `DB-031` | Built-in & External SQL Formatter | Format SQL scripts (`Ctrl+Shift+F`) with configurable keyword casing, indentation, and line-break rules, or plug in external formatters like `pg_formatter`. | **Must Have** |
| `DB-032` | Explain / Analyze Execution Plan | Run `EXPLAIN` / `EXPLAIN ANALYZE` on any query (`Ctrl+Shift+E`) with tree, cost-table, and exportable JSON/image plan views. | **Must Have** |
| `DB-033` | Visual Query Builder (VQB) | Drag tables onto a visual canvas, connect columns to create JOINs, and configure SELECT/WHERE/GROUP BY/ORDER BY clauses synced bi-directionally with SQL. | Nice to Have |
| `DB-034` | Script Variables & Runtime Parameters | Define dynamic `${var}` placeholders and bind parameters (`:param`) with a Variables panel and interactive prompt dialogs before execution. | Nice to Have |
| `DB-035` | Client-Side Meta-Commands (`@set`, `@include`, `@echo`, `@export`) | Control script workflows using `@`-prefixed commands for variable assignment, including external scripts, logging, pausing, and inline exports. | Nice to Have |
| `DB-036` | SQL Templates & Snippet Expansion | Expand reusable SQL snippets via `Tab` or `Ctrl+Alt+Space` with context-aware macros like `${table}`, `${column}`, `${schema}`, `${date}`, and `${cursor}`. | **Must Have** |
| `DB-037` | Ctrl-Click Identifier Hyperlinks | Hold `Ctrl`/`Cmd` and click any table, view, schema, or function name in SQL to jump directly to its Object Editor or definition. | Nice to Have |
| `DB-038` | Multi-Statement Script Execution & Error Handling | Execute entire multi-statement scripts sequentially with configurable error policies (stop on error, ignore, or rollback) and per-statement result tabs. | **Must Have** |
| `DB-039` | Multiple Result Sets & Server Output Console | Display multiple concurrent result tabs from stored procedures or batch queries alongside a dedicated server output (`DBMS_OUTPUT` / `RAISE NOTICE`) console. | Nice to Have |
| `DB-040` | Query Execution Statistics & Timing Breakdown | Inspect detailed execution metrics including execute time, fetch time, rows updated/fetched, and network round-trip stats per statement. | Nice to Have |
| `DB-041` | SQL Outline View & Code Folding | Navigate long multi-statement SQL scripts and stored procedures via a structured Outline tree and collapsible code blocks. | Nice to Have |
| `DB-042` | Semantic SQL Syntax Validation & Error Markers | Real-time dialect-aware SQL parsing that highlights syntax errors and invalid statements inline before execution. | Nice to Have |
| `DB-043` | SQL-to-Code Conversion (Copy as Source Code) | Copy SQL queries formatted as escaped string literals for Java, Python, JavaScript, C#, PHP, or other target languages. | Nice to Have |
| `DB-044` | Transaction Mode Controls (Auto / Manual / Smart Commit) | Switch per-editor between Auto-Commit, Manual Commit (with explicit Commit/Rollback buttons), and Smart Commit (auto-starts a transaction on DML). | Nice to Have |
| `DB-045` | Transaction Log & Pending Changes Counter | Status-bar counter and popup log showing all uncommitted statements inside the current open transaction before committing or rolling back. | Nice to Have |
| `DB-046` | AI Assistant Chat & Inline `@ai` SQL Generation | Generate SQL from natural language via an integrated AI chat or inline `@ai` commands supporting OpenAI, Claude, Gemini, Bedrock, Copilot, and Ollama. | Nice to Have |
| `DB-047` | AI Query Explanation, Error Fixing & Plan Optimization | Use the AI Assistant to explain complex queries in plain language, automatically suggest fixes for failed SQL, and analyze execution plans. | Nice to Have |
| `DB-048` | AI Workspace Tools & MCP Server Integration | Allow the AI Assistant to read schema metadata, invoke workspace actions, and connect to external Model Context Protocol (MCP) servers. | Nice to Have |

### 3.4 Metadata, DDL & Schema Management (`DB-049` – `DB-060`)
| ID | Feature | Description | Priority |
| :--- | :--- | :--- | :--- |
| `DB-049` | Visual Table & Object Designer (DDL Editor) | Create and alter tables, columns, constraints, indexes, partitions, triggers, and views through a tabbed visual Object Editor with live DDL preview. | Nice to Have |
| `DB-050` | Full DDL & SQL Statement Generator | Generate customizable DDL, `SELECT`, `INSERT`, `UPDATE`, `DELETE`, `MERGE`, and multi-table `JOIN` scripts with options for qualified names, permissions, and partitions. | **Must Have** |
| `DB-051` | Schema Compare & Migration Script Generation | Compare two schemas, databases, or tables structurally, inspect metadata diffs side by side, and generate synchronization DDL or Liquibase changelogs. | Nice to Have |
| `DB-052` | Data Compare (Row-by-Row Diff) | Compare table data or query results across connections using primary/composite keys and custom column mappings to detect inserted, updated, or missing rows. | Nice to Have |
| `DB-053` | Database Metadata Search | Search across one or multiple connections for tables, columns, views, procedures, triggers, or constraints by name pattern without manually expanding the tree. | Nice to Have |
| `DB-054` | Database Full-Text Data Search | Search for literal text, numeric values, or LOB content across multiple tables and schemas without writing manual `SELECT ... LIKE` queries. | Nice to Have |
| `DB-055` | Navigator Object Filters (Include/Exclude Wildcards) | Apply persistent `%` / `_` wildcard include/exclude filters to any schema, table, or folder node in the Database Navigator with visual active-filter indicators. | **Must Have** |
| `DB-056` | Navigator View Presets (Simple / Advanced / Custom) | Switch tree granularity between Simple, Advanced, and Custom display profiles to show or hide system objects, statistics, and metadata nodes. | Nice to Have |
| `DB-057` | Table Statistics & Storage Properties Inspector | View table row counts, disk size, index size, bloat/fragmentation stats, table comments, and partition details inside the Object Editor. | Nice to Have |
| `DB-058` | Stored Procedure & Function Source Editor | Edit, compile, view dependencies, and execute stored procedures, triggers, and PL/SQL or PL/pgSQL functions with interactive parameter dialogs. | Nice to Have |
| `DB-059` | Object Dependencies & Usage Graph | Inspect incoming and outgoing dependencies between views, tables, functions, triggers, and sequences to assess DDL change impact. | Nice to Have |
| `DB-060` | Quick Table Truncate, Drop & Rename Wizards | Perform safe bulk DDL actions (Truncate, Cascade Drop, Rename, Copy Object) with SQL preview and confirmation safeguards. | **Must Have** |

### 3.5 Data Transfer, Import & Mock Data (`DB-061` – `DB-070`)
| ID | Feature | Description | Priority |
| :--- | :--- | :--- | :--- |
| `DB-061` | Multi-Format Data Export Wizard | Export tables or query results to JSON, XML, XLSX (Excel), HTML, Markdown, SQL `INSERT` scripts, SQLite DB, and Source Code in addition to CSV. | **Must Have** |
| `DB-062` | Multi-Format Data Import Wizard | Import data from CSV, TSV, XLSX, JSON, and XML files into existing or auto-created database tables with preview and encoding controls. | Nice to Have |
| `DB-063` | Cross-Database Table Migration | Transfer tables and data directly between heterogeneous database engines (e.g., MySQL to PostgreSQL or Oracle to Snowflake) in a single pipeline. | Nice to Have |
| `DB-064` | Interactive Column & Type Mapping Editor | Customize source-to-target column mappings, data type conversions, expressions, and skip rules during data import or migration. | Nice to Have |
| `DB-065` | High-Performance Batch & Multi-Row Insert Controls | Configure commit batch sizes, multi-row insert bundling, parallel thread counts, and bulk-load options for large data transfers. | Nice to Have |
| `DB-066` | Mock Data Generator | Populate tables with realistic synthetic test data using 20+ configurable generators (names, addresses, regex, sequences, UUIDs, coordinates) while respecting PK/FK/unique constraints. | Nice to Have |
| `DB-067` | Cloud Storage Direct Export & Import (S3 / GCS) | Read import files directly from or write query exports and backups straight to Amazon S3, Google Cloud Storage, or Azure Blob Storage. | Nice to Have |
| `DB-068` | Saved Data Transfer Templates | Save complex import/export configurations (mappings, delimiters, target paths) as reusable templates for one-click re-execution. | Nice to Have |
| `DB-069` | Data Transfer Conflict Resolution (Upsert / Skip / Truncate) | Configure duplicate-key handling during imports and migrations, including truncate-before-load, update-on-conflict, or skip-existing rows. | Nice to Have |
| `DB-070` | Native Database Dump & Restore Wizards | Run native CLI backup and restore utilities (`pg_dump`, `pg_restore`, `mysqldump`, `expdp`) via guided GUI wizards with local client configuration. | Nice to Have |

### 3.6 Administration, Security & Monitoring (`DB-071` – `DB-080`)
| ID | Feature | Description | Priority |
| :--- | :--- | :--- | :--- |
| `DB-071` | Active Session Manager | Inspect all live database sessions (user, client host, state, current SQL, duration) and terminate stuck or runaway queries. | Nice to Have |
| `DB-072` | Database Lock Manager | View active table/row locks, trace blocking-vs-waiting session chains, and inspect wait statements to diagnose deadlocks. | Nice to Have |
| `DB-073` | Query Manager (Persistent Audit & History Log) | Centralized log of every executed SQL, DDL, and metadata query with timestamps, duration, row counts, errors, filters, and optional disk persistence. | **Must Have** |
| `DB-074` | User, Role & Privilege Administration | Visually create, edit, and revoke database users, roles, schemas, and object-level permissions (`GRANT`/`REVOKE`) for supported engines. | Nice to Have |
| `DB-075` | Database Maintenance Tools (Vacuum / Analyze / Optimize) | Trigger engine-specific maintenance tasks such as PostgreSQL `VACUUM`/`ANALYZE`/`REINDEX`, MySQL `OPTIMIZE`/`CHECK TABLE`, and SQLite `VACUUM` from context menus. | Nice to Have |
| `DB-076` | Server Configuration & Variables Viewer | Inspect and modify live server parameters (`pg_settings`, MySQL `SHOW VARIABLES`, Oracle `V$PARAMETER`) from a searchable Administer panel. | Nice to Have |
| `DB-077` | Connection Types & Production Safety Guards | Assign connections to color-coded types (Development, Test, Production) that enforce confirmation prompts before DML/DDL, auto-close idle connections, and set default commit modes. | **Must Have** |
| `DB-078` | Connection-Level Read-Only Mode | Lock any connection as strictly read-only at the client level to prevent accidental data edits, DML queries, or schema modifications. | **Must Have** |
| `DB-079` | External Secret Managers & Vault Integration | Fetch database credentials dynamically from AWS Secrets Manager, HashiCorp Vault, CyberArk, or Azure Key Vault instead of local storage. | Nice to Have |
| `DB-080` | Enterprise Authentication (SSO, Kerberos, IAM, OAuth2) | Authenticate to databases using SAML/OIDC Single Sign-On, Kerberos tickets, AWS IAM tokens, GCP IAM, and Azure AD/Entra ID. | Nice to Have |

### 3.7 Connections, Tunnels & Cloud Discovery (`DB-081` – `DB-090`)
| ID | Feature | Description | Priority |
| :--- | :--- | :--- | :--- |
| `DB-081` | SSH Tunneling (Password, Key & Agent Auth) | Route database traffic through encrypted SSH jump hosts supporting password, private key/passphrase, and `ssh-agent`/`Pageant` authentication. | Nice to Have |
| `DB-082` | Multi-Hop SSH Jump Host Chaining | Chain multiple intermediate SSH jump servers to reach databases isolated inside private VPCs or multi-tier network perimeters. | Nice to Have |
| `DB-083` | SOCKS / HTTP Network Proxy Configuration | Route database connections and driver downloads through authenticated SOCKS5 or HTTP/HTTPS proxies. | Nice to Have |
| `DB-084` | Universal JDBC/ODBC Driver Manager | Download, update, customize, and add arbitrary third-party JDBC/ODBC drivers (100+ databases) with custom Maven repositories and local `.jar` classpaths. | Nice to Have |
| `DB-085` | Cloud Explorer (AWS, GCP & Azure Discovery) | Automatically discover and connect to cloud-hosted databases (RDS, Aurora, DynamoDB, Cloud SQL, BigQuery, Azure SQL, Cosmos DB) directly from cloud accounts. | Nice to Have |
| `DB-086` | Connection Shell Commands (Pre/Post-Connect Hooks) | Run custom local shell commands automatically before connecting or after disconnecting (e.g., starting a VPN, cloud proxy, or port forwarder). | Nice to Have |
| `DB-087` | Connection Initialization SQL & Isolation Level | Configure bootstrap SQL scripts, default schema/catalog, session time zone, and default transaction isolation level executed on every new connection. | Nice to Have |
| `DB-088` | Connection Keep-Alive & Auto-Reconnect | Configure periodic keep-alive heartbeats and automatic transparent reconnection when idle database sessions drop behind firewalls. | Nice to Have |
| `DB-089` | Connection Folders & Color Coding | Organize connections into nested folders and apply custom header/tab accent colors per connection to prevent cross-environment mistakes. | **Must Have** |
| `DB-090` | Connection Configuration Export & Import | Export and import connection profiles (encrypted or sanitized without secrets) to share setups across machines or teammates. | Nice to Have |

### 3.8 Workspace, Automation & Productivity (`DB-091` – `DB-100`)
| ID | Feature | Description | Priority |
| :--- | :--- | :--- | :--- |
| `DB-091` | Multi-Project Workspace Isolation | Group connections, SQL scripts, ER diagrams, bookmarks, and tasks into separate isolated Projects with independent configurations. | Nice to Have |
| `DB-092` | Git Version Control Integration | Built-in Git client (clone, branch, stage, commit, pull, push, diff, PAT auth) for versioning SQL scripts, ER diagrams, and project metadata. | Nice to Have |
| `DB-093` | Task Management System | Save repeatable operations (SQL scripts, Data Transfers, Backups, Restores, Schema Compares) as executable Tasks with run history and logs. | Nice to Have |
| `DB-094` | Task Scheduler & Composite Workflows | Schedule tasks via cron/OS scheduler and chain multiple tasks into sequential Composite Tasks for automated ETL and maintenance pipelines. | Nice to Have |
| `DB-095` | Database Object Bookmarks | Pin frequently used tables, schemas, views, or procedures as named Bookmarks organized in folders for instant double-click access. | Nice to Have |
| `DB-096` | Persistent SQL Script Explorer & Folder Organization | Manage saved `.sql` files in a dedicated Scripts tree linked to connections, with nested folders, rename/move, and automatic connection association. | **Must Have** |
| `DB-097` | Global Quick Switcher & Command Palette | Jump rapidly across open editors, scripts, connections, bookmarks, and workspace commands from the keyboard. | **Must Have** |
| `DB-098` | Local File System & Cloud Drive Explorer | Browse, edit, and run local SQL/CSV/JSON files or cloud-hosted files directly within the workspace Project Explorer. | Nice to Have |
| `DB-099` | Customizable Keyboard Shortcuts & Perspectives | Remap any action's keybinding and switch or save custom multi-pane window layouts (Perspectives) for DBA vs. Analyst workflows. | Nice to Have |
| `DB-100` | CLI / Headless Execution Mode | Execute saved DBeaver tasks, SQL scripts, and data transfers non-interactively from the command line or CI/CD pipelines. | Nice to Have |

---

## Part 4: Consolidated Must-Have Summary

### Priority Breakdown (300 Total Features)
| Source | Must Have | Nice to Have | Total |
| :--- | :---: | :---: | :---: |
| JetBrains DataGrip (`DG-001`–`DG-100`) | **17** | 83 | 100 |
| TablePlus (`TP-001`–`TP-100`) | **33** | 67 | 100 |
| DBeaver (`DB-001`–`DB-100`) | **21** | 79 | 100 |
| **Total** | **71** | **229** | **300** |

> All **71** Must-Have feature entries across DataGrip, TablePlus, and DBeaver deduplicate into **16** core capabilities tailored for QueryDeck (Electron + Monaco + multi-driver architecture, with zero external cloud dependencies or heavy native binary requirements).

### Deduplicated Must-Have Roadmap (`MH-01` – `MH-16`)
| ID | Core Capability | Mapped Feature IDs | Acceptance Criteria |
| :--- | :--- | :--- | :--- |
| `MH-01` | **Inline Cell Editing & Staged Changes Buffer (Pending Highlight, Discard, SQL Preview)** | `DG-019`, `TP-001`, `TP-019`, `TP-020`, `TP-021`, `TP-022`, `DB-001` | Double-click any cell in a table View Data grid to edit inline; hold edits in a local staged buffer with color-coded pending-change highlights; provide toolbar actions to **Preview SQL** (inspecting generated DML), **Discard** all pending changes, or **Commit** in a batch. |
| `MH-02` | **Add, Duplicate & Delete Rows in Data Grid** | `DG-020`, `TP-002`, `TP-003`, `DB-002` | Provide toolbar buttons and keyboard shortcuts (`Cmd/Ctrl+D` to duplicate, add-row, delete-row) that stage new, cloned, and deleted rows in the pending-changes buffer with clear visual row states (insert = green, delete = red) before committing. |
| `MH-03` | **Vertical Row & Value Inspector Side Panel (JSON Pretty/Minify & Special Value Presets)** | `DG-022`, `DG-024`, `TP-005`, `TP-007`, `TP-008`, `DB-003`, `DB-004` | Toggle a docked right-hand inspector panel (`Space` or toolbar button) showing the selected row vertically as a key-value form; include one-click **Pretty / Minify** JSON formatting and explicit special-value presets (`NULL`, `EMPTY`, `DEFAULT`, `NOW()`) via context menu or cell action. |
| `MH-04` | **Multi-Format Export & Copy (JSON, SQL INSERT, Markdown, TSV/CSV)** | `DG-082`, `TP-012`, `TP-013`, `TP-014`, `TP-015`, `TP-082`, `TP-083`, `DB-016`, `DB-061` | Copy selected rows/cells to clipboard and export full grid/query results as **CSV/TSV** (with header toggle), **JSON**, **SQL `INSERT` statements**, and **Markdown tables** from the grid context menu and Export toolbar dropdown. |
| `MH-05` | **Selection Aggregates / Calc Bar in Results Grid** | `DG-029`, `DB-008` | Display a live status-bar Calc summary whenever cells are selected in any View Data or SQL result grid, showing `COUNT`, non-null count, and for numeric selections `SUM`, `AVG`, `MIN`, and `MAX` with one-click value copy. |
| `MH-06` | **Persistent Query History** | `DG-066`, `TP-033`, `DB-073` | Persist every executed SQL statement locally with timestamp, connection name, duration, row count, and status; provide a searchable History drawer/panel to filter past queries and reopen or insert them into the active editor. |
| `MH-07` | **Saved Query Favorites & SQL Snippets** | `DG-004`, `TP-034`, `TP-035`, `DB-036`, `DB-096` | Save frequently used SQL queries into a named Favorites/Scripts library organized by folder, and support reusable SQL snippets bound to trigger keywords (e.g., `sel`, `ins`, `upd`) that expand in Monaco autocomplete with tab stops. |
| `MH-08` | **Built-in SQL Formatter & Line/Block Comment Toggle** | `DG-006`, `TP-029`, `TP-039`, `DB-031` | Format/beautify (and optionally minify) SQL in the Monaco editor via shortcut (`Cmd/Ctrl+Shift+F`) or toolbar button with dialect-aware indentation and keyword casing; toggle line (`--`) and block (`/* ... */`) comments with `Cmd/Ctrl+/`. |
| `MH-09` | **Run All Statements (Multi-Statement Script Execution)** | `TP-027`, `DB-038` | Execute all semicolon-separated statements in the active SQL tab sequentially (`Cmd/Ctrl+Shift+Enter`) alongside Run Current/Selection, reporting per-statement status/timing and stopping cleanly on error with statement index feedback. |
| `MH-10` | **Query Execution Plan (`EXPLAIN`)** | `DG-059`, `TP-042`, `DB-032` | Provide an **Explain** toolbar button and shortcut (`Cmd/Ctrl+Shift+E`) that executes the dialect-appropriate `EXPLAIN` query and renders the execution plan in a readable structured view (tree/table showing scan types, joins, and estimated costs). |
| `MH-11` | **Open & Save Local `.sql` Files + Auto-Save Tabs** | `TP-036`, `TP-037` | Support opening local `.sql` files into editor tabs (`Cmd/Ctrl+O`) and saving buffers back to disk (`Cmd/Ctrl+S` / Save As) with dirty indicators, plus automatic local persistence of open unsaved SQL tabs across restarts. |
| `MH-12` | **Production Safety Guards — Environment Tags & Color Coding** | `DG-074`, `TP-063`, `TP-064`, `DB-077`, `DB-089` | Tag each saved connection with an environment (`Production`, `Staging`, `Development`, `Local`, or custom) and an accent color (e.g., red for Prod, amber for Staging, green for Dev) that visually tints the connection badge, active tab accent, and status bar. |
| `MH-13` | **Production Safety Guards — Read-Only Mode & Missing-WHERE Safeguard** | `DG-073`, `TP-026`, `DB-078` | Provide a per-connection **Read-Only Mode** flag that disables grid editing/DDL actions and blocks write statements (`INSERT`, `UPDATE`, `DELETE`, `DROP`, `TRUNCATE`, `ALTER`); also intercept any `UPDATE` or `DELETE` without a `WHERE` clause and require explicit confirmation before execution. |
| `MH-14` | **Quick Switcher / Search Everywhere (`Cmd/Ctrl+P`)** | `DG-049`, `TP-069`, `DB-097` | Provide a keyboard-driven fuzzy command and object switcher (`Cmd/Ctrl+P`) to jump instantaneously to any loaded table, view, schema, saved connection, favorite query, or open tab. |
| `MH-15` | **Explorer Filter & In-Grid Text Search** | `DG-051`, `DG-055`, `DG-058`, `DB-018`, `DB-055` | Add a real-time filter input in the Database Explorer sidebar to filter schemas, tables, and views by name/pattern, plus a client-side **Find in Grid** bar (`Cmd/Ctrl+F`) that highlights and navigates matching cells in the current result page. |
| `MH-16` | **Duplicate Saved Connection & Table Truncate / Drop / Copy DDL Actions** | `DG-041`, `TP-051`, `TP-053`, `TP-056`, `TP-066`, `DB-050`, `DB-060` | Add **Duplicate Connection** to the connection context menu to clone saved connection profiles, and add **Copy CREATE DDL**, **Truncate Table**, and **Drop Table** actions to the Explorer table context menu with dialect-accurate DDL generation and explicit confirmation prompts (blocked in Read-Only mode). |
