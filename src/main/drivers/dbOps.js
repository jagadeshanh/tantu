// High-value database engineering operations:
// 1. Live Activity, Locks & Table Size Monitor + Kill Session
// 2. Manual Transaction Manager (BEGIN / COMMIT / ROLLBACK)
// 3. CSV / JSON File Parser & Batch Table Importer
// 4. Cross-Connection / Cross-Schema Diff Engine

const fs = require('fs');
const path = require('path');
const { quoteIdent, qualifiedTable, sqlLiteral } = require('./tableData');

// ==================== 1. LIVE ACTIVITY, LOCKS & STORAGE MONITOR ====================

async function getActivity(driver, type, db) {
  const safeRun = async (sql) => {
    try {
      const r = await driver.run(db, null, sql, `act-${Date.now()}`);
      return (r.rows || []).map((row) => {
        const o = {};
        (r.columns || []).forEach((c, i) => { o[c] = row[i]; });
        return o;
      });
    } catch {
      return [];
    }
  };

  if (type === 'postgres') {
    const [sessions, locks, storage] = await Promise.all([
      safeRun(`
        SELECT pid, usename AS user, datname AS database, state,
               ROUND(EXTRACT(EPOCH FROM (now() - query_start))::numeric, 2) AS duration_s,
               wait_event_type || ':' || wait_event AS wait_event,
               LEFT(query, 300) AS query
        FROM pg_stat_activity
        WHERE pid <> pg_backend_pid()
        ORDER BY query_start DESC NULLS LAST
        LIMIT 100
      `),
      safeRun(`
        SELECT blocked.pid AS blocked_pid,
               blocked.usename AS blocked_user,
               blocking.pid AS blocking_pid,
               blocking.usename AS blocking_user,
               LEFT(blocked.query, 200) AS blocked_query,
               LEFT(blocking.query, 200) AS blocking_query
        FROM pg_stat_activity blocked
        JOIN pg_locks bl ON bl.pid = blocked.pid AND NOT bl.granted
        JOIN pg_locks kl ON kl.locktype = bl.locktype
          AND kl.database IS NOT DISTINCT FROM bl.database
          AND kl.relation IS NOT DISTINCT FROM bl.relation
          AND kl.page IS NOT DISTINCT FROM bl.page
          AND kl.tuple IS NOT DISTINCT FROM bl.tuple
          AND kl.transactionid IS NOT DISTINCT FROM bl.transactionid
          AND kl.pid <> bl.pid AND kl.granted
        JOIN pg_stat_activity blocking ON blocking.pid = kl.pid
        LIMIT 50
      `),
      safeRun(`
        SELECT n.nspname AS schema, c.relname AS table,
               pg_size_pretty(pg_total_relation_size(c.oid)) AS total_size,
               pg_size_pretty(pg_relation_size(c.oid)) AS table_size,
               pg_size_pretty(pg_indexes_size(c.oid)) AS index_size,
               c.reltuples::bigint AS est_rows
        FROM pg_class c
        JOIN pg_namespace n ON n.oid = c.relnamespace
        WHERE c.relkind IN ('r', 'p', 'm')
          AND n.nspname NOT IN ('pg_catalog', 'information_schema')
        ORDER BY pg_total_relation_size(c.oid) DESC
        LIMIT 50
      `),
    ]);
    return { sessions, locks, storage, canKill: true };
  }

  if (type === 'mysql' || type === 'mariadb') {
    const [sessions, storage] = await Promise.all([
      safeRun(`SHOW FULL PROCESSLIST`),
      safeRun(`
        SELECT TABLE_SCHEMA AS \`schema\`, TABLE_NAME AS \`table\`,
               ROUND((DATA_LENGTH + INDEX_LENGTH) / 1024 / 1024, 2) AS total_mb,
               ROUND(DATA_LENGTH / 1024 / 1024, 2) AS table_mb,
               ROUND(INDEX_LENGTH / 1024 / 1024, 2) AS index_mb,
               TABLE_ROWS AS est_rows
        FROM information_schema.TABLES
        WHERE TABLE_SCHEMA NOT IN ('information_schema', 'mysql', 'performance_schema', 'sys')
        ORDER BY (DATA_LENGTH + INDEX_LENGTH) DESC
        LIMIT 50
      `),
    ]);
    const normSessions = sessions.map((s) => ({
      pid: s.Id,
      user: s.User,
      database: s.db,
      state: s.Command || s.State,
      duration_s: s.Time,
      query: s.Info || '',
    }));
    return { sessions: normSessions, locks: [], storage, canKill: true };
  }

  if (type === 'mssql') {
    const [sessions, locks] = await Promise.all([
      safeRun(`
        SELECT r.session_id AS pid, s.login_name AS [user], DB_NAME(r.database_id) AS [database],
               r.status AS state, CAST(r.total_elapsed_time / 1000.0 AS DECIMAL(10,2)) AS duration_s,
               r.wait_type AS wait_event, SUBSTRING(t.text, 1, 300) AS query
        FROM sys.dm_exec_requests r
        JOIN sys.dm_exec_sessions s ON s.session_id = r.session_id
        CROSS APPLY sys.dm_exec_sql_text(r.sql_handle) t
        WHERE r.session_id <> @@SPID
      `),
      safeRun(`
        SELECT request_session_id AS blocked_pid, resource_type, request_mode, request_status
        FROM sys.dm_tran_locks
        WHERE request_status = 'WAIT'
      `),
    ]);
    return { sessions, locks, storage: [], canKill: true };
  }

  if (type === 'clickhouse') {
    const [sessions, storage] = await Promise.all([
      safeRun(`SELECT query_id AS pid, user, elapsed AS duration_s, leftUTF8(query, 300) AS query FROM system.processes`),
      safeRun(`
        SELECT database AS schema, table, formatReadableSize(sum(bytes)) AS total_size, sum(rows) AS est_rows
        FROM system.parts WHERE active
        GROUP BY database, table ORDER BY sum(bytes) DESC LIMIT 50
      `),
    ]);
    return { sessions, locks: [], storage, canKill: true };
  }

  if (type === 'sqlite') {
    const storage = await safeRun(`SELECT name AS "table", type FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%' ORDER BY name`);
    return { sessions: [], locks: [], storage, canKill: false };
  }

  return { sessions: [], locks: [], storage: [], canKill: false };
}

async function killSession(driver, type, db, pid, readOnly) {
  if (readOnly) throw new Error('Connection is in Read-Only mode. Disable Read-Only to terminate sessions.');
  const safePid = String(pid || '').trim();
  if (!safePid) throw new Error('Invalid session ID.');

  if (type === 'postgres') {
    if (!/^\d+$/.test(safePid)) throw new Error('Invalid PostgreSQL PID.');
    await driver.run(db, null, `SELECT pg_terminate_backend(${safePid})`, `kill-${Date.now()}`);
    return { ok: true };
  }
  if (type === 'mysql' || type === 'mariadb') {
    if (!/^\d+$/.test(safePid)) throw new Error('Invalid MySQL thread ID.');
    await driver.run(db, null, `KILL ${safePid}`, `kill-${Date.now()}`);
    return { ok: true };
  }
  if (type === 'mssql') {
    if (!/^\d+$/.test(safePid)) throw new Error('Invalid SQL Server SPID.');
    await driver.run(db, null, `KILL ${safePid}`, `kill-${Date.now()}`);
    return { ok: true };
  }
  if (type === 'clickhouse') {
    const escId = safePid.replace(/'/g, "''");
    await driver.run(db, null, `KILL QUERY WHERE query_id = '${escId}'`, `kill-${Date.now()}`);
    return { ok: true };
  }
  throw new Error(`Killing sessions is not supported for ${type}.`);
}

// ==================== 2. MANUAL TRANSACTION MANAGER ====================

function createTransactionManager() {
  // key = `${connId}:${tabId}` -> { type, client, db, schema, statements: number, release: fn }
  const active = new Map();

  async function begin(key, driver, type, db, schema) {
    if (active.has(key)) return { active: true, statements: active.get(key).statements };

    if (type === 'postgres') {
      const client = await driver.pool(db).connect();
      try {
        if (schema) await client.query('select set_config($1, $2, false)', ['search_path', `"${schema.replace(/"/g, '""')}", public`]);
        await client.query('BEGIN');
      } catch (e) {
        client.release();
        throw e;
      }
      active.set(key, {
        type, client, db, schema, statements: 0,
        run: async (sql) => {
          const { plain } = require('./utils');
          const t0 = Date.now();
          const res = await client.query({ text: sql, rowMode: 'array' });
          const results = Array.isArray(res) ? res : [res];
          const last = [...results].reverse().find((r) => r.fields && r.fields.length) || results[results.length - 1];
          return {
            columns: (last.fields || []).map((f) => f.name),
            rows: (last.rows || []).map((row) => row.map(plain)),
            rowCount: last.rowCount ?? 0,
            command: last.command,
            statements: results.length,
            ms: Date.now() - t0,
          };
        },
        commit: async () => { try { await client.query('COMMIT'); } finally { client.release(); } },
        rollback: async () => { try { await client.query('ROLLBACK'); } finally { client.release(); } },
      });
      return { active: true, statements: 0 };
    }

    if (type === 'mysql' || type === 'mariadb') {
      const conn = await driver._pool().getConnection();
      try {
        if (db) await conn.query(`USE \`${db.replace(/`/g, '``')}\``);
        await conn.beginTransaction();
      } catch (e) {
        conn.release();
        throw e;
      }
      active.set(key, {
        type, client: conn, db, schema, statements: 0,
        run: async (sql) => {
          const { plain } = require('./utils');
          const t0 = Date.now();
          const [rows, fields] = await conn.query({ sql, rowsAsArray: true });
          if (Array.isArray(fields) && fields.length && !Array.isArray(fields[0])) {
            return { columns: fields.map((f) => f.name), rows: (rows || []).map((r) => r.map(plain)), rowCount: rows.length, command: 'SELECT', statements: 1, ms: Date.now() - t0 };
          }
          return { columns: [], rows: [], rowCount: rows?.affectedRows ?? 0, command: 'OK', statements: 1, ms: Date.now() - t0 };
        },
        commit: async () => { try { await conn.commit(); } finally { conn.release(); } },
        rollback: async () => { try { await conn.rollback(); } finally { conn.release(); } },
      });
      return { active: true, statements: 0 };
    }

    if (type === 'sqlite') {
      await driver.run(db, schema, 'BEGIN TRANSACTION', `tx-begin-${Date.now()}`);
      active.set(key, {
        type, db, schema, statements: 0,
        run: (sql) => driver.run(db, schema, sql, `tx-run-${Date.now()}`),
        commit: () => driver.run(db, schema, 'COMMIT', `tx-commit-${Date.now()}`),
        rollback: () => driver.run(db, schema, 'ROLLBACK', `tx-rollback-${Date.now()}`),
      });
      return { active: true, statements: 0 };
    }

    throw new Error(`Manual transactions are supported for PostgreSQL, MySQL, MariaDB, and SQLite (not ${type}).`);
  }

  async function run(key, sql) {
    const tx = active.get(key);
    if (!tx) throw new Error('No active transaction.');
    const res = await tx.run(sql);
    tx.statements += 1;
    return { ...res, txStatements: tx.statements };
  }

  async function commit(key) {
    const tx = active.get(key);
    if (!tx) return { active: false };
    active.delete(key);
    await tx.commit();
    return { active: false, committed: tx.statements };
  }

  async function rollback(key) {
    const tx = active.get(key);
    if (!tx) return { active: false };
    active.delete(key);
    await tx.rollback();
    return { active: false, rolledBack: tx.statements };
  }

  async function rollbackForConnection(connId) {
    const prefix = `${connId}:`;
    for (const key of [...active.keys()]) {
      if (key.startsWith(prefix)) {
        await rollback(key).catch(() => {});
      }
    }
  }

  async function rollbackAll() {
    for (const key of [...active.keys()]) {
      await rollback(key).catch(() => {});
    }
  }

  return { begin, run, commit, rollback, has: (k) => active.has(k), rollbackForConnection, rollbackAll };
}

// ==================== 3. CSV / JSON FILE PARSER & BATCH IMPORTER ====================

function parseCsvText(text) {
  const rows = [];
  let row = [];
  let cell = '';
  let inQuotes = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (inQuotes) {
      if (ch === '"' && text[i + 1] === '"') { cell += '"'; i++; }
      else if (ch === '"') inQuotes = false;
      else cell += ch;
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      row.push(cell); cell = '';
    } else if (ch === '\r') {
      continue;
    } else if (ch === '\n') {
      row.push(cell); cell = '';
      if (row.some((c) => c !== '')) rows.push(row);
      row = [];
    } else {
      cell += ch;
    }
  }
  row.push(cell);
  if (row.some((c) => c !== '')) rows.push(row);
  if (!rows.length) return { columns: [], rows: [] };
  const columns = rows[0].map((c, idx) => String(c || `col_${idx + 1}`).trim());
  const dataRows = rows.slice(1).map((r) => columns.map((_, idx) => (r[idx] === undefined || r[idx] === '' ? null : r[idx])));
  return { columns, rows: dataRows };
}

function parseImportFile(filePath) {
  if (!filePath || !fs.existsSync(filePath)) throw new Error('Import file not found.');
  const ext = path.extname(filePath).toLowerCase();
  const raw = fs.readFileSync(filePath, 'utf8');

  let format = 'csv';
  let columns = [];
  let rows = [];

  if (ext === '.json') {
    format = 'json';
    const parsed = JSON.parse(raw);
    const arr = Array.isArray(parsed) ? parsed : [parsed];
    const colSet = new Set();
    arr.forEach((o) => { if (o && typeof o === 'object') Object.keys(o).forEach((k) => colSet.add(k)); });
    columns = [...colSet];
    rows = arr.map((o) => columns.map((k) => (o && o[k] !== undefined ? o[k] : null)));
  } else {
    const res = parseCsvText(raw);
    columns = res.columns;
    rows = res.rows;
  }

  return {
    filePath,
    fileName: path.basename(filePath),
    format,
    columns,
    totalRows: rows.length,
    previewRows: rows.slice(0, 10),
  };
}

async function importFileIntoTable(driver, type, db, schema, table, filePath, opts = {}, readOnly = false) {
  if (readOnly) throw new Error('Connection is in Read-Only mode. Disable Read-Only to import data.');
  if (type === 'mongodb' || type === 'redis') {
    throw new Error(`SQL table import is not supported for ${type}.`);
  }

  const parsed = parseImportFile(filePath);
  const raw = fs.readFileSync(filePath, 'utf8');
  let allRows;
  if (parsed.format === 'json') {
    const arr = JSON.parse(raw);
    const list = Array.isArray(arr) ? arr : [arr];
    allRows = list.map((o) => parsed.columns.map((k) => (o && o[k] !== undefined ? o[k] : null)));
  } else {
    allRows = parseCsvText(raw).rows;
  }

  if (!parsed.columns.length || !allRows.length) {
    throw new Error('File contains no data rows to import.');
  }

  const targetCols = Array.isArray(opts.targetColumns) && opts.targetColumns.length === parsed.columns.length
    ? opts.targetColumns
    : parsed.columns;
  const qual = qualifiedTable(type, db, schema, table);
  const t0 = Date.now();

  if (opts.createTable) {
    const colDefs = targetCols.map((c) => `  ${quoteIdent(type, c)} TEXT`).join(',\n');
    await driver.run(db, schema, `CREATE TABLE ${qual} (\n${colDefs}\n);`, `imp-ddl-${Date.now()}`);
  }

  const colList = targetCols.map((c) => quoteIdent(type, c)).join(', ');
  const BATCH = 100;
  let inserted = 0;

  for (let i = 0; i < allRows.length; i += BATCH) {
    const chunk = allRows.slice(i, i + BATCH);
    if (type === 'oracle') {
      for (const row of chunk) {
        const vals = row.map(sqlLiteral).join(', ');
        await driver.run(db, schema, `INSERT INTO ${qual} (${colList}) VALUES (${vals})`, `imp-${i}`);
      }
    } else {
      const tuples = chunk.map((row) => `(${row.map(sqlLiteral).join(', ')})`).join(',\n');
      await driver.run(db, schema, `INSERT INTO ${qual} (${colList}) VALUES\n${tuples};`, `imp-${i}`);
    }
    inserted += chunk.length;
  }

  return { inserted, ms: Date.now() - t0, table: qual };
}

// ==================== 4. SCHEMA DIFF ENGINE ====================

async function compareSchemas(driverA, dbA, schemaA, driverB, dbB, schemaB) {
  const [objsA, objsB] = await Promise.all([
    driverA.listObjects(dbA, schemaA),
    driverB.listObjects(dbB, schemaB),
  ]);
  const tablesA = new Set(objsA.tables || []);
  const tablesB = new Set(objsB.tables || []);

  const onlyInA = [...tablesA].filter((t) => !tablesB.has(t)).sort();
  const onlyInB = [...tablesB].filter((t) => !tablesA.has(t)).sort();
  const common = [...tablesA].filter((t) => tablesB.has(t)).sort();

  const altered = [];
  let identicalCount = 0;

  for (const tbl of common) {
    const [metaA, metaB] = await Promise.all([
      driverA.tableMeta(dbA, schemaA, tbl).catch(() => ({ columns: [] })),
      driverB.tableMeta(dbB, schemaB, tbl).catch(() => ({ columns: [] })),
    ]);
    const mapA = new Map((metaA.columns || []).map((c) => [c.name, c]));
    const mapB = new Map((metaB.columns || []).map((c) => [c.name, c]));

    const colOnlyA = [...mapA.keys()].filter((k) => !mapB.has(k));
    const colOnlyB = [...mapB.keys()].filter((k) => !mapA.has(k));
    const colChanged = [];

    for (const [k, ca] of mapA.entries()) {
      const cb = mapB.get(k);
      if (!cb) continue;
      if (String(ca.type).toLowerCase() !== String(cb.type).toLowerCase() || Boolean(ca.nullable) !== Boolean(cb.nullable)) {
        colChanged.push({
          name: k,
          aType: `${ca.type}${ca.nullable ? '' : ' NOT NULL'}`,
          bType: `${cb.type}${cb.nullable ? '' : ' NOT NULL'}`,
        });
      }
    }

    if (colOnlyA.length || colOnlyB.length || colChanged.length) {
      altered.push({ table: tbl, onlyInA: colOnlyA, onlyInB: colOnlyB, changed: colChanged });
    } else {
      identicalCount++;
    }
  }

  return { onlyInA, onlyInB, altered, identicalCount, totalA: tablesA.size, totalB: tablesB.size };
}

module.exports = {
  getActivity,
  killSession,
  createTransactionManager,
  parseCsvText,
  parseImportFile,
  importFileIntoTable,
  compareSchemas,
};
