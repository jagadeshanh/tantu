// Multi-driver table data query builder and executor supporting all 10 Tantu drivers:
// postgres, mysql, mariadb, sqlite, mssql, oracle, mongodb, redis, clickhouse, snowflake.

function quoteIdent(type, name) {
  const s = String(name ?? '');
  if (type === 'mysql' || type === 'mariadb' || type === 'clickhouse') {
    return '`' + s.replace(/`/g, '``') + '`';
  }
  if (type === 'mssql') {
    return '[' + s.replace(/\]/g, ']]') + ']';
  }
  return '"' + s.replace(/"/g, '""') + '"';
}

function qualifiedTable(type, db, schema, table) {
  if (type === 'mysql' || type === 'mariadb' || type === 'clickhouse') {
    return db ? `${quoteIdent(type, db)}.${quoteIdent(type, table)}` : quoteIdent(type, table);
  }
  if (type === 'sqlite') {
    return quoteIdent(type, table);
  }
  if (type === 'mssql') {
    return schema ? `${quoteIdent(type, schema)}.${quoteIdent(type, table)}` : quoteIdent(type, table);
  }
  if (type === 'oracle') {
    return schema ? `${quoteIdent(type, schema)}.${quoteIdent(type, table)}` : quoteIdent(type, table);
  }
  if (type === 'snowflake') {
    if (db && schema) return `${quoteIdent(type, db)}.${quoteIdent(type, schema)}.${quoteIdent(type, table)}`;
    if (schema) return `${quoteIdent(type, schema)}.${quoteIdent(type, table)}`;
    return quoteIdent(type, table);
  }
  if (type === 'mongodb') {
    return db ? `${db}.${table}` : String(table);
  }
  if (type === 'redis') {
    return String(table);
  }
  // postgres (default)
  return schema ? `${quoteIdent(type, schema)}.${quoteIdent(type, table)}` : quoteIdent(type, table);
}

function normalizeSortDir(dir) {
  return String(dir || '').toUpperCase() === 'DESC' ? 'DESC' : 'ASC';
}

function buildTableQuery(type, db, schema, table, opts = {}) {
  const limit = Math.max(1, Math.min(5000, Number(opts.limit) || 200));
  const offset = Math.max(0, Number(opts.offset) || 0);
  const filter = (opts.filter || '').trim();
  const sortCol = (opts.sortCol || '').trim();
  const sortDir = normalizeSortDir(opts.sortDir);

  if (type === 'mongodb') {
    const filterExpr = filter || '{}';
    const parts = [`db.${table}.find(${filterExpr})`];
    if (sortCol) parts.push(`.sort(${JSON.stringify({ [sortCol]: sortDir === 'DESC' ? -1 : 1 })})`);
    if (offset > 0) parts.push(`.skip(${offset})`);
    parts.push(`.limit(${limit})`);
    return parts.join('');
  }

  if (type === 'redis') {
    const escaped = String(table).replace(/"/g, '\\"');
    return `GET "${escaped}"`;
  }

  const qual = qualifiedTable(type, db, schema, table);
  const whereClause = filter ? `\nWHERE ${filter}` : '';
  const orderClause = sortCol ? `\nORDER BY ${quoteIdent(type, sortCol)} ${sortDir}` : '';

  if (type === 'mssql') {
    if (offset === 0 && !orderClause) {
      return `SELECT TOP ${limit} *\nFROM ${qual}${whereClause};`;
    }
    const effectiveOrder = orderClause || '\nORDER BY (SELECT NULL)';
    return `SELECT *\nFROM ${qual}${whereClause}${effectiveOrder}\nOFFSET ${offset} ROWS FETCH NEXT ${limit} ROWS ONLY;`;
  }

  if (type === 'oracle') {
    const pageClause = offset > 0
      ? `\nOFFSET ${offset} ROWS FETCH NEXT ${limit} ROWS ONLY`
      : `\nFETCH FIRST ${limit} ROWS ONLY`;
    return `SELECT *\nFROM ${qual}${whereClause}${orderClause}${pageClause}`;
  }

  // postgres, mysql, mariadb, sqlite, clickhouse, snowflake
  const offsetClause = offset > 0 ? ` OFFSET ${offset}` : '';
  return `SELECT *\nFROM ${qual}${whereClause}${orderClause}\nLIMIT ${limit}${offsetClause};`;
}

async function fetchTableData(driver, type, db, schema, table, opts = {}, queryId = 'table-data') {
  const limit = Math.max(1, Math.min(5000, Number(opts.limit) || 200));
  const offset = Math.max(0, Number(opts.offset) || 0);
  const filter = (opts.filter || '').trim();
  const sortCol = (opts.sortCol || '').trim();
  const sortDir = normalizeSortDir(opts.sortDir);

  // Drivers with native non-SQL tableData implementation (MongoDB, Redis)
  if (typeof driver.fetchTableData === 'function') {
    return driver.fetchTableData(db, schema, table, { limit, offset, filter, sortCol, sortDir });
  }

  // Fetch limit + 1 rows so we know if there is a next page without an extra COUNT(*) query.
  const fetchSql = buildTableQuery(type, db, schema, table, {
    limit: limit + 1,
    offset,
    filter,
    sortCol,
    sortDir,
  });
  const displayQuery = buildTableQuery(type, db, schema, table, {
    limit,
    offset,
    filter,
    sortCol,
    sortDir,
  });

  const res = await driver.run(db, schema, fetchSql, queryId);
  const hasMore = (res.rows || []).length > limit;
  const rows = hasMore ? res.rows.slice(0, limit) : (res.rows || []);

  return {
    columns: res.columns || [],
    rows,
    rowCount: rows.length,
    hasMore,
    offset,
    limit,
    command: res.command || 'SELECT',
    ms: res.ms ?? 0,
    query: displayQuery,
    qualifiedName: qualifiedTable(type, db, schema, table),
  };
}

function sqlLiteral(val) {
  if (val === null || val === undefined) return 'NULL';
  if (typeof val === 'boolean') return val ? 'TRUE' : 'FALSE';
  if (typeof val === 'number' && Number.isFinite(val)) return String(val);
  const str = typeof val === 'object' ? JSON.stringify(val) : String(val);
  return `'${str.replace(/'/g, "''")}'`;
}

function buildWhereFromMatch(type, matchObj) {
  const entries = Object.entries(matchObj || {});
  if (!entries.length) throw new Error('Cannot build WHERE clause without identifying columns');
  return entries
    .map(([col, val]) =>
      val === null || val === undefined
        ? `${quoteIdent(type, col)} IS NULL`
        : `${quoteIdent(type, col)} = ${sqlLiteral(val)}`
    )
    .join(' AND ');
}

function generateDmlStatements(type, db, schema, table, changes = {}, pkCols = []) {
  if (type === 'mongodb' || type === 'redis') {
    throw new Error(`Inline SQL DML editing is not yet supported for ${type}. Use the query console.`);
  }
  const pkSet = new Set(pkCols || []);
  const qual = qualifiedTable(type, db, schema, table);
  const stmts = [];

  for (const row of changes.inserts || []) {
    const entries = Object.entries(row).filter(([, v]) => v !== undefined);
    if (!entries.length) continue;
    const cols = entries.map(([k]) => quoteIdent(type, k)).join(', ');
    const vals = entries.map(([, v]) => sqlLiteral(v)).join(', ');
    stmts.push(`INSERT INTO ${qual} (${cols}) VALUES (${vals});`);
  }

  for (const upd of changes.updates || []) {
    const setEntries = Object.entries(upd.changes || {});
    if (!setEntries.length) continue;
    for (const [k] of setEntries) {
      if (pkSet.has(k)) {
        throw new Error(`Primary key column "${k}" is protected and cannot be edited.`);
      }
    }
    const setSql = setEntries.map(([k, v]) => `${quoteIdent(type, k)} = ${sqlLiteral(v)}`).join(', ');
    const whereSql = buildWhereFromMatch(type, upd.match);
    stmts.push(`UPDATE ${qual} SET ${setSql} WHERE ${whereSql};`);
  }

  for (const del of changes.deletes || []) {
    const whereSql = buildWhereFromMatch(type, del.match);
    stmts.push(`DELETE FROM ${qual} WHERE ${whereSql};`);
  }

  return stmts;
}

async function commitTableChanges(driver, type, db, schema, table, changes, readOnly, pkCols = []) {
  if (readOnly) {
    throw new Error('Connection is in Read-Only mode. Disable Read-Only in connection settings to commit changes.');
  }
  const statements = generateDmlStatements(type, db, schema, table, changes, pkCols);
  if (!statements.length) return { applied: 0, statements: [], atomic: true };

  const t0 = Date.now();

  // Execute all DML statements inside a single atomic transaction (BEGIN ... COMMIT / ROLLBACK on error)
  if (type === 'postgres') {
    const client = await driver.pool(db).connect();
    try {
      if (schema) await client.query('select set_config($1, $2, false)', ['search_path', `"${schema.replace(/"/g, '""')}", public`]);
      else await client.query('reset search_path');
      await client.query('SET default_transaction_read_only = off');
      await client.query('BEGIN');
      for (const stmt of statements) {
        await client.query(stmt);
      }
      await client.query('COMMIT');
      return { applied: statements.length, statements, atomic: true, ms: Date.now() - t0 };
    } catch (err) {
      await client.query('ROLLBACK').catch(() => {});
      throw new Error(`Transaction rolled back — no changes were applied: ${err.message}`);
    } finally {
      client.release();
    }
  }

  if (type === 'mysql' || type === 'mariadb') {
    const conn = await driver._pool().getConnection();
    try {
      if (db) await conn.query(`USE \`${db.replace(/`/g, '``')}\``);
      await conn.query('SET SESSION TRANSACTION READ WRITE');
      await conn.beginTransaction();
      for (const stmt of statements) {
        await conn.query(stmt);
      }
      await conn.commit();
      return { applied: statements.length, statements, atomic: true, ms: Date.now() - t0 };
    } catch (err) {
      await conn.rollback().catch(() => {});
      throw new Error(`Transaction rolled back — no changes were applied: ${err.message}`);
    } finally {
      conn.release();
    }
  }

  if (type === 'sqlite') {
    const sqliteDb = driver._open();
    try {
      const runBatch = sqliteDb.transaction((stmts) => {
        for (const stmt of stmts) sqliteDb.prepare(stmt).run();
      });
      runBatch(statements);
      return { applied: statements.length, statements, atomic: true, ms: Date.now() - t0 };
    } catch (err) {
      throw new Error(`Transaction rolled back — no changes were applied: ${err.message}`);
    }
  }

  if (type === 'mssql') {
    const mssql = require('mssql');
    const pool = await driver._pool(db);
    const tx = new mssql.Transaction(pool);
    await tx.begin();
    try {
      for (const stmt of statements) {
        await new mssql.Request(tx).query(stmt);
      }
      await tx.commit();
      return { applied: statements.length, statements, atomic: true, ms: Date.now() - t0 };
    } catch (err) {
      await tx.rollback().catch(() => {});
      throw new Error(`Transaction rolled back — no changes were applied: ${err.message}`);
    }
  }

  if (type === 'oracle') {
    const conn = await driver._conn();
    try {
      for (const stmt of statements) {
        await conn.execute(stmt.replace(/;\s*$/, ''), [], { autoCommit: false });
      }
      await conn.commit();
      return { applied: statements.length, statements, atomic: true, ms: Date.now() - t0 };
    } catch (err) {
      await conn.rollback().catch(() => {});
      throw new Error(`Transaction rolled back — no changes were applied: ${err.message}`);
    }
  }

  if (type === 'snowflake') {
    if (db) await driver._exec(`USE DATABASE "${db.replace(/"/g, '""')}"`);
    if (schema) await driver._exec(`USE SCHEMA "${schema.replace(/"/g, '""')}"`);
    await driver._exec('BEGIN TRANSACTION');
    try {
      for (const stmt of statements) {
        await driver._exec(stmt);
      }
      await driver._exec('COMMIT');
      return { applied: statements.length, statements, atomic: true, ms: Date.now() - t0 };
    } catch (err) {
      await driver._exec('ROLLBACK').catch(() => {});
      throw new Error(`Transaction rolled back — no changes were applied: ${err.message}`);
    }
  }

  // Fallback for engines without multi-statement OLTP transactions (e.g., ClickHouse)
  for (let i = 0; i < statements.length; i++) {
    await driver.run(db, schema, statements[i], `commit-${Date.now()}-${i}`);
  }
  return { applied: statements.length, statements, atomic: false, ms: Date.now() - t0 };
}

function buildExplainQuery(type, sql, analyze = false) {
  const clean = String(sql || '').trim().replace(/;+\s*$/, '');
  if (!clean) throw new Error('No SQL statement to explain.');
  if (type === 'postgres') return analyze ? `EXPLAIN (ANALYZE, BUFFERS, FORMAT JSON) ${clean}` : `EXPLAIN (FORMAT JSON) ${clean}`;
  if (type === 'sqlite') return analyze ? `EXPLAIN ${clean}` : `EXPLAIN QUERY PLAN ${clean}`;
  if (type === 'mysql' || type === 'mariadb') return analyze ? `EXPLAIN ANALYZE ${clean}` : `EXPLAIN FORMAT=JSON ${clean}`;
  if (type === 'clickhouse') return analyze ? `EXPLAIN PIPELINE ${clean}` : `EXPLAIN ${clean}`;
  if (type === 'snowflake') return analyze ? `EXPLAIN USING TABULAR ${clean}` : `EXPLAIN ${clean}`;
  if (type === 'oracle') return `EXPLAIN PLAN FOR ${clean}`;
  if (type === 'mssql') {
    return analyze
      ? `SET STATISTICS PROFILE ON;\n${clean};\nSET STATISTICS PROFILE OFF;`
      : `SET SHOWPLAN_TEXT ON;\n${clean};\nSET SHOWPLAN_TEXT OFF;`;
  }
  throw new Error(`EXPLAIN is not supported for ${type}.`);
}

function generateTableDdl(type, db, schema, table, meta = {}) {
  const qual = qualifiedTable(type, db, schema, table);
  const cols = meta.columns || [];
  const lines = cols.map((c) => {
    const parts = [`  ${quoteIdent(type, c.name)} ${c.type || 'TEXT'}`];
    if (c.nullable === false) parts.push('NOT NULL');
    return parts.join(' ');
  });

  const pkCols = cols.filter((c) => c.pk).map((c) => quoteIdent(type, c.name));
  if (pkCols.length) {
    lines.push(`  PRIMARY KEY (${pkCols.join(', ')})`);
  }

  for (const con of meta.constraints || []) {
    if (con.type === 'f' && con.def) {
      lines.push(`  CONSTRAINT ${quoteIdent(type, con.name)} ${con.def}`);
    } else if (con.type === 'u' && con.def && !/PRIMARY KEY/i.test(con.def)) {
      lines.push(`  CONSTRAINT ${quoteIdent(type, con.name)} ${con.def}`);
    }
  }

  const out = [`CREATE TABLE ${qual} (\n${lines.join(',\n')}\n);`];
  for (const idx of meta.indexes || []) {
    if (idx.def && /^CREATE\s/i.test(idx.def)) {
      out.push(idx.def.endsWith(';') ? idx.def : `${idx.def};`);
    }
  }
  return out.join('\n\n');
}

function buildTruncateSql(type, db, schema, table) {
  const qual = qualifiedTable(type, db, schema, table);
  if (type === 'sqlite') return `DELETE FROM ${qual};`;
  if (type === 'mongodb' || type === 'redis') throw new Error(`Truncate SQL is not applicable to ${type}.`);
  return `TRUNCATE TABLE ${qual};`;
}

function buildDropSql(type, db, schema, table, objectKind = 'TABLE') {
  const qual = qualifiedTable(type, db, schema, table);
  if (type === 'mongodb' || type === 'redis') throw new Error(`DROP SQL is not applicable to ${type}.`);
  const kind = ['TABLE', 'VIEW', 'MATERIALIZED VIEW'].includes(String(objectKind).toUpperCase())
    ? String(objectKind).toUpperCase()
    : 'TABLE';
  return `DROP ${kind} ${qual};`;
}

const READ_ONLY_ALLOW = /^(SELECT|WITH|SHOW|DESCRIBE|DESC|EXPLAIN|PRAGMA\s+table_|PRAGMA\s+index_|PRAGMA\s+foreign_key_|VALUES|TABLE|GET|MGET|HGET|HGETALL|LRANGE|SMEMBERS|ZRANGE|XRANGE|TTL|TYPE|SCAN|PING|INFO|DBSIZE|KEYS)\b/i;
const MUTATING_SQL_KEYWORDS = /\b(INSERT|UPDATE|DELETE|MERGE|UPSERT|REPLACE|DROP|TRUNCATE|ALTER|CREATE|GRANT|REVOKE|COPY|VACUUM|CLUSTER|REINDEX|LOCK|CALL|EXEC|EXECUTE|SET\s+ROLE|SET\s+SESSION)\b/i;

function isWriteQuery(type, sql) {
  const stripped = String(sql || '')
    .replace(/--[^\n]*/g, ' ')
    .replace(/\/\*[\s\S]*?\*\//g, ' ')
    .replace(/'(?:''|[^'])*'/g, "''")
    .trim();
  if (!stripped) return false;
  if (type === 'mongodb') {
    return !/^db\.[a-zA-Z0-9_.-]+\.find\(/.test(stripped);
  }
  // Split multiple statements and check if ANY statement is non-read-only or contains CTE-wrapped DML/DDL
  const statements = stripped.split(';').map((s) => s.trim()).filter(Boolean);
  return statements.some((stmt) => {
    if (!READ_ONLY_ALLOW.test(stmt)) return true;
    // Block data-modifying CTEs (e.g. WITH d AS (DELETE FROM ...) SELECT * FROM d)
    if (/^WITH\b/i.test(stmt) && MUTATING_SQL_KEYWORDS.test(stmt)) return true;
    return false;
  });
}

module.exports = {
  quoteIdent,
  qualifiedTable,
  buildTableQuery,
  fetchTableData,
  sqlLiteral,
  generateDmlStatements,
  commitTableChanges,
  buildExplainQuery,
  generateTableDdl,
  buildTruncateSql,
  buildDropSql,
  isWriteQuery,
};
