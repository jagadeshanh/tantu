// Driver for Oracle Database (uses node-oracledb in Thin mode).
const { plain, loadDriverModule, resolveSslMode } = require('./utils');

class OracleDriver {
  constructor(c) {
    this.cfg = c;
    this.defaultDb = c.database || 'ORCLPDB1';
    this.conn = null;
  }

  async _conn() {
    if (!this.conn) {
      const oracledb = loadDriverModule('oracledb', 'Oracle Database');
      const c = this.cfg;
      const proto = resolveSslMode(c) !== 'disable' ? 'tcps' : 'tcp';
      const connectString = `${proto}://${c.host || 'localhost'}:${Number(c.port) || 1521}/${c.database || 'ORCLPDB1'}`;
      this.conn = await oracledb.getConnection({
        user: c.user || 'system',
        password: c.password || '',
        connectString,
      });
      if (c.readOnly) {
        await this.conn.execute('SET TRANSACTION READ ONLY').catch(() => {});
      }
    }
    return this.conn;
  }

  async connect() {
    const conn = await this._conn();
    await conn.execute('SELECT 1 FROM DUAL');
  }

  async close() {
    if (this.conn) {
      await this.conn.close().catch(() => {});
      this.conn = null;
    }
  }

  async listDatabases() {
    return [this.defaultDb];
  }

  async listSchemas() {
    const conn = await this._conn();
    const r = await conn.execute(`SELECT USERNAME FROM ALL_USERS ORDER BY USERNAME`);
    return (r.rows || []).map((row) => row[0]);
  }

  async listObjects(_db, schema) {
    const conn = await this._conn();
    const r = await conn.execute(
      `SELECT OBJECT_NAME, OBJECT_TYPE FROM ALL_OBJECTS WHERE OWNER = :owner AND OBJECT_TYPE IN ('TABLE','VIEW','MATERIALIZED VIEW','SEQUENCE','FUNCTION','PROCEDURE') ORDER BY OBJECT_NAME`,
      [schema]
    );
    const pick = (types) => (r.rows || []).filter((x) => types.includes(x[1])).map((x) => x[0]);
    return {
      tables: pick(['TABLE']),
      views: pick(['VIEW']),
      matviews: pick(['MATERIALIZED VIEW']),
      sequences: pick(['SEQUENCE']),
      functions: pick(['FUNCTION', 'PROCEDURE']),
    };
  }

  async tableMeta(_db, schema, table) {
    const conn = await this._conn();
    const cols = await conn.execute(
      `SELECT COLUMN_NAME, DATA_TYPE, NULLABLE FROM ALL_TAB_COLUMNS WHERE OWNER = :owner AND TABLE_NAME = :tbl ORDER BY COLUMN_ID`,
      [schema, table]
    );
    const idx = await conn.execute(
      `SELECT INDEX_NAME, UNIQUENESS FROM ALL_INDEXES WHERE OWNER = :owner AND TABLE_NAME = :tbl ORDER BY INDEX_NAME`,
      [schema, table]
    );
    return {
      columns: (cols.rows || []).map((r) => ({ name: r[0], type: r[1], nullable: r[2] === 'Y', pk: false })),
      indexes: (idx.rows || []).map((r) => ({ name: r[0], def: r[1] })),
      constraints: [],
    };
  }

  async run(_db, _schema, sql) {
    const conn = await this._conn();
    const t0 = Date.now();
    const res = await conn.execute(sql.replace(/;\s*$/, ''));
    if (res.metaData) {
      return {
        columns: res.metaData.map((m) => m.name),
        rows: (res.rows || []).map((row) => row.map(plain)),
        rowCount: (res.rows || []).length,
        command: 'SELECT',
        statements: 1,
        ms: Date.now() - t0,
      };
    }
    return { columns: [], rows: [], rowCount: res.rowsAffected ?? 0, command: 'OK', statements: 1, ms: Date.now() - t0 };
  }

  async cancel() {
    if (this.conn?.breakExecution) {
      await this.conn.breakExecution();
      return true;
    }
    return false;
  }
}

module.exports = { OracleDriver };
