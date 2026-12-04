// Driver interface: connect, close, listDatabases, listSchemas, listObjects, tableMeta, run, cancel.
// One pool per database (Postgres can't switch databases on an open connection), created lazily.
const { plain, loadDriverModule, buildTlsOptions } = require('./utils');

class PostgresDriver {
  constructor(c) {
    this.cfg = c;
    this.defaultDb = c.database;
    this.pools = new Map();
    this.running = new Map(); // queryId -> { pid, db }
  }
  pool(db) {
    db = db || this.defaultDb;
    if (!this.pools.has(db)) {
      const { Pool } = loadDriverModule('pg', 'PostgreSQL');
      const c = this.cfg;
      this.pools.set(db, new Pool({
        host: c.host, port: Number(c.port) || 5432, database: db, user: c.user, password: c.password,
        max: 4, ssl: buildTlsOptions(c),
      }));
    }
    return this.pools.get(db);
  }
  async connect() { const cl = await this.pool().connect(); cl.release(); }
  async close() { await Promise.all([...this.pools.values()].map((p) => p.end().catch(() => {}))); this.pools.clear(); }

  async listDatabases() {
    const r = await this.pool().query(`select datname as name from pg_database where not datistemplate and datallowconn order by 1`);
    return r.rows.map((x) => x.name);
  }
  async listSchemas(db) {
    const r = await this.pool(db).query(`select nspname as name from pg_namespace
      where nspname !~ '^pg_' and nspname <> 'information_schema' order by 1`);
    return r.rows.map((x) => x.name);
  }
  async listObjects(db, schema) {
    const p = this.pool(db);
    const rel = await p.query(`select c.relname as name, c.relkind as kind
      from pg_class c join pg_namespace n on n.oid = c.relnamespace
      where n.nspname = $1 and c.relkind in ('r','p','f','v','m','S') order by c.relname`, [schema]);
    const fn = await p.query(`select p.proname || '(' || pg_get_function_identity_arguments(p.oid) || ')' as name
      from pg_proc p join pg_namespace n on n.oid = p.pronamespace
      where n.nspname = $1 and p.prokind in ('f','p') order by p.proname`, [schema]);
    const pick = (kinds) => rel.rows.filter((x) => kinds.includes(x.kind)).map((x) => x.name);
    return { tables: pick(['r', 'p', 'f']), views: pick(['v']), matviews: pick(['m']), sequences: pick(['S']), functions: fn.rows.map((x) => x.name) };
  }
  async tableMeta(db, schema, table) {
    const p = this.pool(db);
    const cols = await p.query(`select a.attname as name, format_type(a.atttypid, a.atttypmod) as type,
        not a.attnotnull as nullable, coalesce(bool_or(i.indisprimary), false) as pk
      from pg_attribute a
      join pg_class c on c.oid = a.attrelid join pg_namespace n on n.oid = c.relnamespace
      left join pg_index i on i.indrelid = c.oid and i.indisprimary and a.attnum = any(i.indkey)
      where n.nspname = $1 and c.relname = $2 and a.attnum > 0 and not a.attisdropped
      group by a.attnum, a.attname, a.atttypid, a.atttypmod, a.attnotnull order by a.attnum`, [schema, table]);
    const idx = await p.query(`select indexname as name, indexdef as def from pg_indexes
      where schemaname = $1 and tablename = $2 order by 1`, [schema, table]);
    const con = await p.query(`select conname as name, contype as type, pg_get_constraintdef(oid) as def
      from pg_constraint where conrelid = (quote_ident($1) || '.' || quote_ident($2))::regclass
      order by contype, conname`, [schema, table]);
    return { columns: cols.rows, indexes: idx.rows, constraints: con.rows };
  }

  async run(db, schema, sql, queryId) {
    const client = await this.pool(db).connect();
    const t0 = Date.now();
    try {
      // Pooled sessions are reused, so set (or reset) search_path and read-only enforcement on every run.
      if (schema) await client.query('select set_config($1, $2, false)', ['search_path', `"${schema.replace(/"/g, '""')}", public`]);
      else await client.query('reset search_path');
      await client.query(this.cfg.readOnly ? 'SET default_transaction_read_only = on' : 'SET default_transaction_read_only = off');
      const { rows } = await client.query('select pg_backend_pid() as pid');
      this.running.set(queryId, { pid: rows[0].pid, db });
      const res = await client.query({ text: sql, rowMode: 'array' });
      const results = Array.isArray(res) ? res : [res];
      const last = [...results].reverse().find((r) => r.fields && r.fields.length) || results[results.length - 1];
      return {
        columns: (last.fields || []).map((f) => f.name),
        rows: (last.rows || []).map((row) => row.map(plain)),
        rowCount: last.rowCount ?? 0, command: last.command, statements: results.length, ms: Date.now() - t0,
      };
    } finally {
      this.running.delete(queryId);
      client.release();
    }
  }
  async cancel(queryId) {
    const q = this.running.get(queryId); if (!q) return false;
    await this.pool(q.db).query('select pg_cancel_backend($1)', [q.pid]);
    return true;
  }
}
module.exports = { PostgresDriver };
