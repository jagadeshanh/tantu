// Driver for Snowflake (uses snowflake-sdk).
const { plain, loadDriverModule } = require('./utils');

class SnowflakeDriver {
  constructor(c) {
    this.cfg = c;
    this.defaultDb = c.database || '';
    this.conn = null;
  }

  _exec(sqlText) {
    return new Promise((resolve, reject) => {
      this.conn.execute({
        sqlText,
        complete: (err, stmt, rows) => (err ? reject(err) : resolve({ stmt, rows: rows || [] })),
      });
    });
  }

  async connect() {
    const snowflake = loadDriverModule('snowflake-sdk', 'Snowflake');
    const c = this.cfg;
    this.conn = snowflake.createConnection({
      account: c.host,
      username: c.user,
      password: c.password,
      warehouse: c.warehouse || undefined,
      database: c.database || undefined,
      schema: c.schema || undefined,
    });
    await new Promise((resolve, reject) => {
      this.conn.connect((err) => (err ? reject(err) : resolve()));
    });
  }

  async close() {
    if (this.conn) {
      await new Promise((resolve) => this.conn.destroy(() => resolve()));
      this.conn = null;
    }
  }

  async listDatabases() {
    const { rows } = await this._exec('SHOW DATABASES');
    return rows.map((r) => r.name);
  }

  async listSchemas(db) {
    const target = db || this.defaultDb;
    const { rows } = await this._exec(`SHOW SCHEMAS IN DATABASE "${target.replace(/"/g, '""')}"`);
    return rows.map((r) => r.name).filter((n) => n !== 'INFORMATION_SCHEMA');
  }

  async listObjects(db, schema) {
    const qual = `"${(db || this.defaultDb).replace(/"/g, '""')}"."${schema.replace(/"/g, '""')}"`;
    const [tables, views] = await Promise.all([
      this._exec(`SHOW TABLES IN SCHEMA ${qual}`).catch(() => ({ rows: [] })),
      this._exec(`SHOW VIEWS IN SCHEMA ${qual}`).catch(() => ({ rows: [] })),
    ]);
    return {
      tables: tables.rows.map((r) => r.name),
      views: views.rows.map((r) => r.name),
      matviews: [],
      sequences: [],
      functions: [],
    };
  }

  async tableMeta(db, schema, table) {
    const qual = `"${(db || this.defaultDb).replace(/"/g, '""')}"."${schema.replace(/"/g, '""')}"."${table.replace(/"/g, '""')}"`;
    const { rows } = await this._exec(`DESCRIBE TABLE ${qual}`);
    return {
      columns: rows.map((r) => ({
        name: r.name,
        type: r.type,
        nullable: r['null?'] === 'Y',
        pk: r['primary key'] === 'Y',
      })),
      indexes: [],
      constraints: [],
    };
  }

  async run(db, schema, sql) {
    const t0 = Date.now();
    if (db) await this._exec(`USE DATABASE "${db.replace(/"/g, '""')}"`);
    if (schema) await this._exec(`USE SCHEMA "${schema.replace(/"/g, '""')}"`);
    const { stmt, rows } = await this._exec(sql);
    const cols = stmt.getColumns ? stmt.getColumns().map((c) => c.getName()) : rows[0] ? Object.keys(rows[0]) : [];
    return {
      columns: cols,
      rows: rows.map((r) => cols.map((c) => plain(r[c]))),
      rowCount: rows.length,
      command: 'SELECT',
      statements: 1,
      ms: Date.now() - t0,
    };
  }

  async cancel() {
    return false;
  }
}

module.exports = { SnowflakeDriver };
