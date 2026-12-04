// Driver for SQLite (uses better-sqlite3).
const path = require('path');
const { plain, loadDriverModule } = require('./utils');

class SQLiteDriver {
  constructor(c) {
    this.cfg = c;
    this.filePath = c.filePath || c.database || ':memory:';
    this.db = null;
  }

  _open() {
    if (!this.db) {
      const Database = loadDriverModule('better-sqlite3', 'SQLite');
      const isRo = Boolean(this.cfg.readOnly);
      const opts = isRo && this.filePath !== ':memory:' ? { readonly: true } : undefined;
      this.db = new Database(this.filePath, opts);
      if (isRo) {
        this.db.pragma('query_only = ON');
      }
    }
    return this.db;
  }

  async connect() {
    this._open().prepare('SELECT 1').get();
  }

  async close() {
    if (this.db) {
      try { this.db.close(); } catch {}
      this.db = null;
    }
  }

  async listDatabases() {
    const name = this.filePath === ':memory:' ? ':memory:' : path.basename(this.filePath);
    return [name];
  }

  async listSchemas() {
    return ['main'];
  }

  async listObjects() {
    const rows = this._open()
      .prepare(`SELECT name, type FROM sqlite_master WHERE type IN ('table','view') AND name NOT LIKE 'sqlite_%' ORDER BY name`)
      .all();
    return {
      tables: rows.filter((r) => r.type === 'table').map((r) => r.name),
      views: rows.filter((r) => r.type === 'view').map((r) => r.name),
      matviews: [],
      sequences: [],
      functions: [],
    };
  }

  async tableMeta(_db, _schema, table) {
    const safe = table.replace(/"/g, '""');
    const db = this._open();
    const cols = db.prepare(`PRAGMA table_info("${safe}")`).all();
    const idx = db.prepare(`PRAGMA index_list("${safe}")`).all();
    const fks = db.prepare(`PRAGMA foreign_key_list("${safe}")`).all();
    const pkCols = cols.filter((c) => c.pk).map((c) => c.name);
    const constraints = [];
    if (pkCols.length) constraints.push({ name: 'PRIMARY', type: 'p', def: `PRIMARY KEY (${pkCols.join(', ')})` });
    fks.forEach((fk, i) =>
      constraints.push({ name: `fk_${i + 1}`, type: 'f', def: `FOREIGN KEY (${fk.from}) REFERENCES ${fk.table}(${fk.to})` })
    );
    return {
      columns: cols.map((c) => ({ name: c.name, type: c.type || 'ANY', nullable: !c.notnull, pk: Boolean(c.pk) })),
      indexes: idx.map((i) => ({ name: i.name, def: i.unique ? 'UNIQUE' : 'INDEX' })),
      constraints,
    };
  }

  async run(_db, _schema, sql) {
    const db = this._open();
    const t0 = Date.now();
    const stmt = db.prepare(sql);
    if (stmt.reader) {
      const cols = stmt.columns().map((c) => c.name);
      const rows = stmt.raw(true).all().map((r) => r.map(plain));
      return { columns: cols, rows, rowCount: rows.length, command: 'SELECT', statements: 1, ms: Date.now() - t0 };
    }
    const info = stmt.run();
    return { columns: [], rows: [], rowCount: info.changes ?? 0, command: 'OK', statements: 1, ms: Date.now() - t0 };
  }

  async cancel() {
    return false;
  }
}

module.exports = { SQLiteDriver };
