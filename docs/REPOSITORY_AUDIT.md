# Repository audit and discoverability recommendations

Snapshot: 2026-12-10. Source inspection identifies implemented paths, not proof of runtime compatibility across every server or platform.

## Inventory and limitations

The Electron main process, preload bridge, renderer, connection vault, SSH manager, ten catalog entries and database-specific drivers are present. The UI includes SQL consoles, browser, grid, import/export, comparisons, explain views, monitoring, environment tags and read-only controls. Database and server support varies: for example, EXPLAIN and administrative operations explicitly reject some engines. PostgreSQL and MySQL set server-side session read-only options; other implementations differ. Credential vault code uses AES-256-GCM with an Electron safeStorage-wrapped master key. No independent security review is established.

`package.json` has no test script and no project test suite was found in tracked source. Release CI builds packages on macOS, Windows and Linux; the public v1.0.0 release has assets. CI configuration and asset existence do not prove install or end-to-end operation on each platform. Signing/notarization are conditional on credentials; verify release artifacts before describing them as signed. MIT license and original copyright notice remain unchanged. There is no implemented MCP or AI-agent integration.

The README previously provided real screenshots and substantial feature detail but lacked a quick-start, contribution path, documented limitations and maintainer attribution. The new README emphasizes installation and task-oriented explanations; added policies and templates make routes for contribution and reporting visible. Search rankings, adoption and conversion cannot be inferred without measurement.

## Competitive research

Public README review: [DBeaver](https://github.com/dbeaver/dbeaver), [Beekeeper Studio](https://github.com/beekeeper-studio/beekeeper-studio), and [DbGate](https://github.com/dbgate/dbgate). All place product positioning, downloads and screenshots near the top; database coverage and contributor paths are prominent. Their editions and capabilities differ, so no feature parity comparison is asserted. SQL Studio and Outerbase Studio were not independently reviewed in this audit. Tantu's documented combination of schema/result comparison, plan views, connection controls and SQL/NoSQL drivers is useful positioning, not an exclusivity claim.

## GitHub settings to review

Public API inspection showed a long description, ten topics, no homepage, GitHub Pages or Discussions, issues enabled, and a published v1.0.0 release. Social-preview configuration and private vulnerability reporting availability could not be determined from the public API. Before these local changes, no issue/PR templates, contribution guide or security policy existed in the checkout. No hosted site was identified, so there are no website metadata, canonical, sitemap or robots files to edit. A small static page linking the download, screenshots, supported databases and docs could be considered after choosing a canonical domain; add metadata, Open Graph, sitemap and robots only when the site exists.

**Suggested description (under 160 characters):** Open-source database client and SQL editor for PostgreSQL, MySQL, SQLite, MongoDB and more. Desktop apps for macOS, Windows and Linux.

**Suggested topics (priority order):** `database-client`, `database-gui`, `sql`, `sql-editor`, `postgresql`, `mysql`, `sqlite`, `mongodb`, `redis`, `database-tools`, `database-management`, `schema-comparison`, `query-editor`, `electron`, `desktop-app`, `cross-platform`, `developer-tools`, `open-source`.

After reviewing, an owner with GitHub CLI installed and authenticated could apply these changes. These commands modify remote settings and are provided for review only:

```sh
gh repo edit jagadeshanh/tantu --description "Open-source database client and SQL editor for PostgreSQL, MySQL, SQLite, MongoDB and more. Desktop apps for macOS, Windows and Linux."
gh repo edit jagadeshanh/tantu --add-topic database-client --add-topic database-gui --add-topic sql --add-topic sql-editor --add-topic postgresql --add-topic mysql --add-topic sqlite --add-topic mongodb --add-topic redis --add-topic database-tools --add-topic database-management --add-topic schema-comparison --add-topic query-editor --add-topic electron --add-topic desktop-app --add-topic cross-platform --add-topic developer-tools --add-topic open-source
```

Adding topics preserves existing topics; review and remove irrelevant or redundant ones in GitHub settings if desired. Review social preview, private reporting, Discussions and a homepage separately; enable only when there is an owner and a plan to maintain them.

## Priorities

1. Test installation and basic query paths on each published OS and several database versions; build automated tests and a capability matrix.
2. Sign/notarize builds and publish checksums or attestations; verify them against downloaded artifacts.
3. Capture the missing real UI assets in [LAUNCH_PLAN.md](LAUNCH_PLAN.md#assets-to-capture) and make a social preview.
4. Verify a private security contact/reporting path, then review repository settings and release distribution channels.
5. Consider a maintained static landing page and measure search impressions, downloads and qualified feedback over time.
