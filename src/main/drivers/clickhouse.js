// Driver for ClickHouse (uses @clickhouse/client).
const { plain, loadDriverModule, resolveSslMode, readCertFile } = require('./utils');

class ClickHouseDriver {
  constructor(c) {
    this.cfg = c;
    this.defaultDb = c.database || 'default';
    this.client = null;
  }

  _client() {
    if (!this.client) {
      const { createClient } = loadDriverModule('@clickhouse/client', 'ClickHouse');
      const c = this.cfg;
      const sslMode = resolveSslMode(c);
      const proto = sslMode !== 'disable' ? 'https' : 'http';
      const opts = {
        url: `${proto}://${c.host || 'localhost'}:${Number(c.port) || 8123}`,
        database: c.database || 'default',
        username: c.user || 'default',
        password: c.password || '',
      };
      if (sslMode !== 'disable') {
        const ca_cert = readCertFile(c.sslCaPath, 'SSL CA certificate');
        const cert = readCertFile(c.sslCertPath, 'SSL client certificate');
        const key = readCertFile(c.sslKeyPath, 'SSL client private key');
        if (ca_cert || cert || key) {
          opts.tls = { ...(ca_cert ? { ca_cert } : {}), ...(cert ? { cert } : {}), ...(key ? { key } : {}) };
        }
      }
      if (c.readOnly) {
        opts.clickhouse_settings = { readonly: '1' };
      }
      this.client = createClient(opts);
    }
    return this.client;
  }

  async connect() {
    const rs = await this._client().query({ query: 'SELECT 1', format: 'JSON' });
    await rs.json();
  }

  async close() {
    if (this.client) {
      await this.client.close().catch(() => {});
      this.client = null;
    }
  }

  async listDatabases() {
    const rs = await this._client().query({ query: 'SELECT name FROM system.databases ORDER BY name', format: 'JSON' });
    const json = await rs.json();
    return (json.data || []).map((r) => r.name);
  }

  async listSchemas(db) {
    return [db || this.defaultDb];
  }

  async listObjects(db) {
    const target = (db || this.defaultDb).replace(/'/g, "''");
    const rs = await this._client().query({
      query: `SELECT name, engine FROM system.tables WHERE database = '${target}' ORDER BY name`,
      format: 'JSON',
    });
    const json = await rs.json();
    const rows = json.data || [];
    return {
      tables: rows.filter((r) => !/View$/.test(r.engine)).map((r) => r.name),
      views: rows.filter((r) => r.engine === 'View').map((r) => r.name),
      matviews: rows.filter((r) => r.engine === 'MaterializedView').map((r) => r.name),
      sequences: [],
      functions: [],
    };
  }

  async tableMeta(db, _schema, table) {
    const d = (db || this.defaultDb).replace(/'/g, "''");
    const t = table.replace(/'/g, "''");
    const rs = await this._client().query({
      query: `SELECT name, type, is_in_primary_key FROM system.columns WHERE database = '${d}' AND table = '${t}' ORDER BY position`,
      format: 'JSON',
    });
    const json = await rs.json();
    return {
      columns: (json.data || []).map((c) => ({
        name: c.name,
        type: c.type,
        nullable: /^Nullable\(/.test(c.type),
        pk: Boolean(c.is_in_primary_key),
      })),
      indexes: [],
      constraints: [],
    };
  }

  async run(_db, _schema, sql) {
    const t0 = Date.now();
    const rs = await this._client().query({ query: sql, format: 'JSON' });
    const json = await rs.json();
    const columns = (json.meta || []).map((m) => m.name);
    const rows = (json.data || []).map((r) => columns.map((c) => plain(r[c])));
    return { columns, rows, rowCount: rows.length, command: 'SELECT', statements: 1, ms: Date.now() - t0 };
  }

  async cancel() {
    return false;
  }
}

module.exports = { ClickHouseDriver };
