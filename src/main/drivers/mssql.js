// Driver for Microsoft SQL Server (uses mssql / tedious).
const { plain, loadDriverModule, resolveSslMode, buildTlsOptions } = require('./utils');

class MSSQLDriver {
  constructor(c) {
    this.cfg = c;
    this.defaultDb = c.database || 'master';
    this.pools = new Map();
    this.running = new Map(); // queryId -> request
  }

  async _pool(db) {
    db = db || this.defaultDb;
    if (!this.pools.has(db)) {
      const mssql = loadDriverModule('mssql', 'SQL Server');
      const c = this.cfg;
      const sslMode = resolveSslMode(c);
      const tlsOpts = buildTlsOptions(c);
      const cryptoCredentialsDetails = {};
      if (tlsOpts?.ca) cryptoCredentialsDetails.ca = tlsOpts.ca;
      if (tlsOpts?.cert) cryptoCredentialsDetails.cert = tlsOpts.cert;
      if (tlsOpts?.key) cryptoCredentialsDetails.key = tlsOpts.key;
      const pool = await new mssql.ConnectionPool({
        server: c.host || 'localhost',
        port: Number(c.port) || 1433,
        database: db,
        user: c.user || 'sa',
        password: c.password || '',
        options: {
          encrypt: sslMode !== 'disable',
          trustServerCertificate: sslMode === 'require',
          ...(Object.keys(cryptoCredentialsDetails).length ? { cryptoCredentialsDetails } : {}),
        },
      }).connect();
      this.pools.set(db, pool);
    }
    return this.pools.get(db);
  }

  async connect() {
    const p = await this._pool();
    await p.request().query('SELECT 1');
  }

  async close() {
    await Promise.all([...this.pools.values()].map((p) => p.close().catch(() => {})));
    this.pools.clear();
  }

  async listDatabases() {
    const p = await this._pool();
    const r = await p.request().query(`SELECT name FROM sys.databases WHERE state = 0 ORDER BY name`);
    return r.recordset.map((x) => x.name);
  }

  async listSchemas(db) {
    const p = await this._pool(db);
    const r = await p.request().query(
      `SELECT name FROM sys.schemas WHERE name NOT IN ('sys', 'INFORMATION_SCHEMA', 'guest') AND name NOT LIKE 'db_%' ORDER BY name`
    );
    return r.recordset.map((x) => x.name);
  }

  async listObjects(db, schema) {
    const p = await this._pool(db);
    const r = await p.request().input('s', schema).query(
      `SELECT o.name, o.type FROM sys.objects o JOIN sys.schemas s ON s.schema_id = o.schema_id
       WHERE s.name = @s AND o.type IN ('U','V','FN','IF','TF','P','SO') ORDER BY o.name`
    );
    const pick = (types) => r.recordset.filter((x) => types.includes(x.type.trim())).map((x) => x.name);
    return {
      tables: pick(['U']),
      views: pick(['V']),
      matviews: [],
      sequences: pick(['SO']),
      functions: pick(['FN', 'IF', 'TF', 'P']),
    };
  }

  async tableMeta(db, schema, table) {
    const p = await this._pool(db);
    const cols = await p.request().input('s', schema).input('t', table).query(
      `SELECT c.COLUMN_NAME AS name, c.DATA_TYPE AS type, CASE WHEN c.IS_NULLABLE = 'YES' THEN 1 ELSE 0 END AS nullable,
              CASE WHEN k.COLUMN_NAME IS NOT NULL THEN 1 ELSE 0 END AS pk
       FROM INFORMATION_SCHEMA.COLUMNS c
       LEFT JOIN (
         SELECT ku.TABLE_SCHEMA, ku.TABLE_NAME, ku.COLUMN_NAME
         FROM INFORMATION_SCHEMA.TABLE_CONSTRAINTS tc
         JOIN INFORMATION_SCHEMA.KEY_COLUMN_USAGE ku ON tc.CONSTRAINT_NAME = ku.CONSTRAINT_NAME
         WHERE tc.CONSTRAINT_TYPE = 'PRIMARY KEY'
       ) k ON k.TABLE_SCHEMA = c.TABLE_SCHEMA AND k.TABLE_NAME = c.TABLE_NAME AND k.COLUMN_NAME = c.COLUMN_NAME
       WHERE c.TABLE_SCHEMA = @s AND c.TABLE_NAME = @t ORDER BY c.ORDINAL_POSITION`
    );
    const idx = await p.request().input('s', schema).input('t', table).query(
      `SELECT i.name, i.type_desc AS def FROM sys.indexes i
       JOIN sys.tables t ON t.object_id = i.object_id JOIN sys.schemas s ON s.schema_id = t.schema_id
       WHERE s.name = @s AND t.name = @t AND i.name IS NOT NULL ORDER BY i.name`
    );
    return {
      columns: cols.recordset.map((c) => ({ name: c.name, type: c.type, nullable: Boolean(c.nullable), pk: Boolean(c.pk) })),
      indexes: idx.recordset,
      constraints: [],
    };
  }

  async run(db, _schema, sql, queryId) {
    const p = await this._pool(db);
    const req = p.request();
    this.running.set(queryId, req);
    const t0 = Date.now();
    try {
      const res = await req.query(sql);
      const rs = res.recordset;
      if (rs && rs.columns) {
        const columns = Object.keys(rs.columns);
        const rows = rs.map((r) => columns.map((c) => plain(r[c])));
        return { columns, rows, rowCount: rows.length, command: 'SELECT', statements: 1, ms: Date.now() - t0 };
      }
      return {
        columns: [],
        rows: [],
        rowCount: (res.rowsAffected || []).reduce((a, b) => a + b, 0),
        command: 'OK',
        statements: 1,
        ms: Date.now() - t0,
      };
    } finally {
      this.running.delete(queryId);
    }
  }

  async cancel(queryId) {
    const req = this.running.get(queryId);
    if (!req) return false;
    req.cancel();
    return true;
  }
}

module.exports = { MSSQLDriver };
