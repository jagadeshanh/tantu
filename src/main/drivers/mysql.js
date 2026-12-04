// Driver for MySQL and MariaDB (uses mysql2/promise).
const { plain, loadDriverModule, buildTlsOptions } = require('./utils');

class MySQLDriver {
  constructor(c) {
    this.cfg = c;
    this.defaultDb = c.database || '';
    this.pool = null;
    this.running = new Map(); // queryId -> threadId
  }

  _pool() {
    if (!this.pool) {
      const mysql = loadDriverModule('mysql2/promise', this.cfg.type === 'mariadb' ? 'MariaDB' : 'MySQL');
      const c = this.cfg;
      this.pool = mysql.createPool({
        host: c.host || 'localhost',
        port: Number(c.port) || 3306,
        database: c.database || undefined,
        user: c.user || 'root',
        password: c.password || '',
        ssl: buildTlsOptions(c),
        waitForConnections: true,
        connectionLimit: 4,
        multipleStatements: true,
      });
    }
    return this.pool;
  }

  async connect() {
    const conn = await this._pool().getConnection();
    conn.release();
  }

  async close() {
    if (this.pool) {
      await this.pool.end().catch(() => {});
      this.pool = null;
    }
  }

  async listDatabases() {
    const [rows] = await this._pool().query('SHOW DATABASES');
    return rows
      .map((r) => Object.values(r)[0])
      .filter((n) => !['information_schema', 'performance_schema', 'sys'].includes(n));
  }

  async listSchemas(db) {
    return [db || this.defaultDb || 'default'];
  }

  async listObjects(db) {
    const target = db || this.defaultDb;
    const [tables] = await this._pool().query(
      `SELECT TABLE_NAME AS name, TABLE_TYPE AS type FROM information_schema.TABLES WHERE TABLE_SCHEMA = ? ORDER BY TABLE_NAME`,
      [target]
    );
    const [routines] = await this._pool().query(
      `SELECT ROUTINE_NAME AS name FROM information_schema.ROUTINES WHERE ROUTINE_SCHEMA = ? ORDER BY ROUTINE_NAME`,
      [target]
    );
    return {
      tables: tables.filter((t) => t.type === 'BASE TABLE').map((t) => t.name),
      views: tables.filter((t) => t.type === 'VIEW').map((t) => t.name),
      matviews: [],
      sequences: [],
      functions: routines.map((r) => r.name),
    };
  }

  async tableMeta(db, _schema, table) {
    const target = db || this.defaultDb;
    const [cols] = await this._pool().query(
      `SELECT COLUMN_NAME AS name, COLUMN_TYPE AS type, IS_NULLABLE = 'YES' AS nullable, COLUMN_KEY = 'PRI' AS pk
       FROM information_schema.COLUMNS WHERE TABLE_SCHEMA = ? AND TABLE_NAME = ? ORDER BY ORDINAL_POSITION`,
      [target, table]
    );
    const [idx] = await this._pool().query(
      `SELECT INDEX_NAME AS name, GROUP_CONCAT(COLUMN_NAME ORDER BY SEQ_IN_INDEX) AS def
       FROM information_schema.STATISTICS WHERE TABLE_SCHEMA = ? AND TABLE_NAME = ? GROUP BY INDEX_NAME ORDER BY INDEX_NAME`,
      [target, table]
    );
    const [cons] = await this._pool().query(
      `SELECT CONSTRAINT_NAME AS name, CONSTRAINT_TYPE AS type
       FROM information_schema.TABLE_CONSTRAINTS WHERE TABLE_SCHEMA = ? AND TABLE_NAME = ? ORDER BY CONSTRAINT_NAME`,
      [target, table]
    );
    return {
      columns: cols.map((c) => ({ name: c.name, type: c.type, nullable: Boolean(c.nullable), pk: Boolean(c.pk) })),
      indexes: idx.map((i) => ({ name: i.name, def: i.def })),
      constraints: cons.map((c) => ({
        name: c.name,
        type: c.type === 'PRIMARY KEY' ? 'p' : c.type === 'UNIQUE' ? 'u' : c.type === 'FOREIGN KEY' ? 'f' : 'c',
        def: c.type,
      })),
    };
  }

  async run(db, _schema, sql, queryId) {
    const conn = await this._pool().getConnection();
    const t0 = Date.now();
    try {
      if (db) await conn.query(`USE \`${db.replace(/`/g, '``')}\``);
      await conn.query(this.cfg.readOnly ? 'SET SESSION TRANSACTION READ ONLY' : 'SET SESSION TRANSACTION READ WRITE');
      if (conn.threadId) this.running.set(queryId, conn.threadId);
      const [rows, fields] = await conn.query({ sql, rowsAsArray: true });
      if (Array.isArray(fields) && fields.length && !Array.isArray(fields[0])) {
        return {
          columns: fields.map((f) => f.name),
          rows: (rows || []).map((r) => r.map(plain)),
          rowCount: rows.length,
          command: 'SELECT',
          statements: 1,
          ms: Date.now() - t0,
        };
      }
      return {
        columns: [],
        rows: [],
        rowCount: rows?.affectedRows ?? 0,
        command: 'OK',
        statements: 1,
        ms: Date.now() - t0,
      };
    } finally {
      this.running.delete(queryId);
      conn.release();
    }
  }

  async cancel(queryId) {
    const threadId = this.running.get(queryId);
    if (!threadId) return false;
    await this._pool().query('KILL QUERY ?', [threadId]);
    return true;
  }
}

module.exports = { MySQLDriver };
