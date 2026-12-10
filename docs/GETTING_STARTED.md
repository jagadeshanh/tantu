# Getting started

1. [Install Tantu](INSTALLATION.md) and start the app.
2. Select **+** in Explorer. Choose a database type and enter its connection fields. For SQLite, choose a database file; for a network database, use the host, port, database and credentials supplied by your administrator. Configure TLS or SSH only as required by your environment.
3. Choose a password storage mode, select **Test connection**, and save. Select the connection from the top bar and expand it in Explorer. Select a database and schema if applicable.
4. In a console, enter `SELECT 1;` for PostgreSQL, MySQL or SQLite (use a query appropriate to your engine) and select **Run**. Results appear under the editor. Use **Export…** to save results in an available format.
5. Expand a table to explore its structure or open its data. Available operations depend on the database and permissions.

For production access, use a least-privilege account and established backup and change procedures. Tantu's read-only option and warnings are supplementary controls, not a replacement for server permissions. EXPLAIN ANALYZE may execute a query.
