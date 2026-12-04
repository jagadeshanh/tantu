// Pure client-side helpers for Tantu Must-Have features:
// SQL Formatter (MH-08), Multi-Format Export/Copy (MH-04),
// Missing-WHERE Safeguard (MH-13), Selection Aggregates (MH-05), Environment Presets (MH-12).

(function (root) {
  const ENV_PRESETS = {
    local: { label: 'LOCAL', color: '#64748b' },
    dev: { label: 'DEV', color: '#16a34a' },
    staging: { label: 'STAGING', color: '#d97706' },
    prod: { label: 'PROD', color: '#dc2626' },
  };

  // ---- MH-08: Built-in SQL Formatter ----
  const MAJOR_CLAUSES = [
    'SELECT', 'FROM', 'WHERE', 'GROUP BY', 'HAVING', 'ORDER BY',
    'LIMIT', 'OFFSET', 'FETCH FIRST', 'FETCH NEXT', 'VALUES', 'SET',
    'INNER JOIN', 'LEFT OUTER JOIN', 'RIGHT OUTER JOIN', 'FULL OUTER JOIN',
    'LEFT JOIN', 'RIGHT JOIN', 'FULL JOIN', 'CROSS JOIN', 'JOIN',
    'UNION ALL', 'UNION', 'INTERSECT', 'EXCEPT',
    'INSERT INTO', 'UPDATE', 'DELETE FROM', 'CREATE TABLE', 'ALTER TABLE',
    'RETURNING', 'ON CONFLICT',
  ];

  const SQL_KEYWORDS = new Set([
    'SELECT', 'DISTINCT', 'FROM', 'WHERE', 'AND', 'OR', 'NOT', 'IN', 'IS', 'NULL',
    'AS', 'ON', 'USING', 'JOIN', 'INNER', 'LEFT', 'RIGHT', 'FULL', 'OUTER', 'CROSS',
    'GROUP', 'BY', 'HAVING', 'ORDER', 'ASC', 'DESC', 'NULLS', 'FIRST', 'LAST',
    'LIMIT', 'OFFSET', 'FETCH', 'NEXT', 'ROWS', 'ONLY', 'TOP', 'UNION', 'ALL',
    'INTERSECT', 'EXCEPT', 'INSERT', 'INTO', 'VALUES', 'UPDATE', 'SET', 'DELETE',
    'CREATE', 'TABLE', 'VIEW', 'INDEX', 'DROP', 'ALTER', 'ADD', 'COLUMN', 'TRUNCATE',
    'PRIMARY', 'KEY', 'FOREIGN', 'REFERENCES', 'CONSTRAINT', 'UNIQUE', 'DEFAULT',
    'CASE', 'WHEN', 'THEN', 'ELSE', 'END', 'CAST', 'COALESCE', 'EXISTS', 'BETWEEN',
    'LIKE', 'ILIKE', 'WITH', 'RECURSIVE', 'RETURNING', 'EXPLAIN', 'ANALYZE', 'TRUE', 'FALSE',
  ]);

  function formatSql(input) {
    const src = String(input || '').trim();
    if (!src) return '';

    // Tokenize preserving strings, quoted identifiers, and comments
    const tokens = [];
    let i = 0;
    while (i < src.length) {
      const ch = src[i];
      if (/\s/.test(ch)) {
        while (i < src.length && /\s/.test(src[i])) i++;
        tokens.push({ t: 'ws', v: ' ' });
      } else if (ch === '-' && src[i + 1] === '-') {
        let j = i;
        while (j < src.length && src[j] !== '\n') j++;
        tokens.push({ t: 'comment', v: src.slice(i, j) });
        i = j;
      } else if (ch === '/' && src[i + 1] === '*') {
        let j = src.indexOf('*/', i + 2);
        j = j < 0 ? src.length : j + 2;
        tokens.push({ t: 'comment', v: src.slice(i, j) });
        i = j;
      } else if (ch === "'" || ch === '"' || ch === '`') {
        const q = ch;
        let j = i + 1;
        while (j < src.length) {
          if (src[j] === q && src[j + 1] === q) { j += 2; continue; }
          if (src[j] === q) { j++; break; }
          j++;
        }
        tokens.push({ t: 'str', v: src.slice(i, j) });
        i = j;
      } else if (/[a-zA-Z_]/.test(ch)) {
        let j = i + 1;
        while (j < src.length && /[a-zA-Z0-9_$]/.test(src[j])) j++;
        const word = src.slice(i, j);
        const upper = word.toUpperCase();
        tokens.push({ t: SQL_KEYWORDS.has(upper) ? 'kw' : 'id', v: SQL_KEYWORDS.has(upper) ? upper : word });
        i = j;
      } else {
        tokens.push({ t: 'sym', v: ch });
        i++;
      }
    }

    // Reassemble with clause breaks
    let out = '';
    let depth = 0;
    for (let k = 0; k < tokens.length; k++) {
      const tok = tokens[k];
      if (tok.t === 'ws') {
        if (out && !out.endsWith(' ') && !out.endsWith('\n') && !out.endsWith('(')) out += ' ';
        continue;
      }
      if (tok.t === 'comment') {
        out = out.trimEnd() + (out ? '\n' : '') + '  '.repeat(depth) + tok.v + '\n' + '  '.repeat(depth);
        continue;
      }
      if (tok.t === 'sym' && tok.v === '(') {
        depth++;
        out += '(';
        continue;
      }
      if (tok.t === 'sym' && tok.v === ')') {
        depth = Math.max(0, depth - 1);
        out = out.trimEnd() + ')';
        continue;
      }
      if (tok.t === 'sym' && tok.v === ';') {
        out = out.trimEnd() + ';\n\n';
        continue;
      }
      if (tok.t === 'sym' && tok.v === ',') {
        out = out.trimEnd() + ', ';
        continue;
      }

      // Check multi-word major clauses at top-level or inside subqueries
      if (tok.t === 'kw') {
        const nextKw1 = tokens[k + 2]?.t === 'kw' && tokens[k + 1]?.t === 'ws' ? tokens[k + 2].v : '';
        const nextKw2 = tokens[k + 4]?.t === 'kw' && tokens[k + 3]?.t === 'ws' ? tokens[k + 4].v : '';
        const tri = nextKw1 && nextKw2 ? `${tok.v} ${nextKw1} ${nextKw2}` : '';
        const bi = nextKw1 ? `${tok.v} ${nextKw1}` : '';

        if (tri && MAJOR_CLAUSES.includes(tri)) {
          if (out.trim()) out = out.trimEnd() + '\n' + '  '.repeat(depth);
          out += tri;
          k += 4;
          continue;
        }
        if (bi && MAJOR_CLAUSES.includes(bi)) {
          if (out.trim()) out = out.trimEnd() + '\n' + '  '.repeat(depth);
          out += bi;
          k += 2;
          continue;
        }
        if (MAJOR_CLAUSES.includes(tok.v)) {
          if (out.trim() && !out.endsWith('(')) out = out.trimEnd() + '\n' + '  '.repeat(depth);
          out += tok.v;
          continue;
        }
        if (tok.v === 'AND' || tok.v === 'OR') {
          out = out.trimEnd() + '\n' + '  '.repeat(depth + 1) + tok.v;
          continue;
        }
      }

      out += tok.v;
    }

    return out.replace(/[ \t]+\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim();
  }

  // ---- MH-04: Multi-Format Export & Copy ----
  function sqlLit(v) {
    if (v === null || v === undefined) return 'NULL';
    if (typeof v === 'boolean') return v ? 'TRUE' : 'FALSE';
    if (typeof v === 'number' && Number.isFinite(v)) return String(v);
    const s = typeof v === 'object' ? JSON.stringify(v) : String(v);
    return `'${s.replace(/'/g, "''")}'`;
  }

  function formatRowsAs(format, columns, rows, tableName = 'table_name') {
    const cols = columns || [];
    const data = rows || [];

    if (format === 'json') {
      const objs = data.map((row) => {
        const o = {};
        cols.forEach((c, idx) => { o[c] = row[idx] ?? null; });
        return o;
      });
      return JSON.stringify(objs, null, 2);
    }

    if (format === 'tsv') {
      const escTsv = (v) => (v === null || v === undefined ? '' : String(v).replace(/[\t\r\n]/g, ' '));
      return [cols.map(escTsv).join('\t'), ...data.map((r) => r.map(escTsv).join('\t'))].join('\n');
    }

    if (format === 'markdown') {
      const escMd = (v) => (v === null || v === undefined ? '*NULL*' : String(v).replace(/\|/g, '\\|').replace(/\r?\n/g, ' '));
      const header = `| ${cols.map(escMd).join(' | ')} |`;
      const sep = `| ${cols.map(() => '---').join(' | ')} |`;
      const body = data.map((r) => `| ${r.map(escMd).join(' | ')} |`);
      return [header, sep, ...body].join('\n');
    }

    if (format === 'sql-insert') {
      const colList = cols.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(', ');
      const tbl = tableName && /["`\[]/.test(tableName) ? tableName : `"${String(tableName || 'table_name').replace(/"/g, '""')}"`;
      return data
        .map((r) => `INSERT INTO ${tbl} (${colList}) VALUES (${r.map(sqlLit).join(', ')});`)
        .join('\n');
    }

    // default: csv
    const cell = (v) => (v === null || v === undefined ? '' : /[",\n\r]/.test(String(v)) ? `"${String(v).replace(/"/g, '""')}"` : String(v));
    return [cols.map(cell).join(','), ...data.map((r) => r.map(cell).join(','))].join('\n');
  }

  // ---- MH-13: Missing-WHERE Safeguard ----
  function stripSqlCommentsAndStrings(sql) {
    return String(sql || '')
      .replace(/--[^\n]*/g, ' ')
      .replace(/\/\*[\s\S]*?\*\//g, ' ')
      .replace(/'(?:''|[^'])*'/g, "''");
  }

  function detectMissingWhere(sql) {
    const clean = stripSqlCommentsAndStrings(sql);
    const stmts = clean.split(';').map((s) => s.trim()).filter(Boolean);
    const flagged = [];
    for (const s of stmts) {
      if (/^(UPDATE|DELETE)\b/i.test(s) && !/\bWHERE\b/i.test(s)) {
        flagged.push(s.split(/\s+/).slice(0, 4).join(' '));
      }
    }
    return flagged;
  }

  // ---- MH-05: Selection Aggregates / Calc Bar ----
  function computeCellStats(values) {
    const count = values.length;
    let nonNull = 0;
    const distinctSet = new Set();
    let numericCount = 0;
    let sum = 0;
    let min = Infinity;
    let max = -Infinity;

    for (const raw of values) {
      if (raw === null || raw === undefined) continue;
      nonNull++;
      distinctSet.add(String(raw));
      const num = typeof raw === 'number' ? raw : (raw !== '' && !isNaN(Number(raw)) ? Number(raw) : NaN);
      if (Number.isFinite(num)) {
        numericCount++;
        sum += num;
        if (num < min) min = num;
        if (num > max) max = num;
      }
    }

    return {
      count,
      nonNull,
      distinct: distinctSet.size,
      numericCount,
      sum: numericCount ? Number(sum.toFixed(6)) : null,
      avg: numericCount ? Number((sum / numericCount).toFixed(4)) : null,
      min: numericCount ? min : null,
      max: numericCount ? max : null,
    };
  }

  // ---- Date / Time / Timestamp Picker Helpers ----
  function temporalKind(colType) {
    const t = String(colType || '').toLowerCase().trim();
    if (!t) return null;
    if (/^(timestamp|timestamptz|datetime|datetime2|smalldatetime|datetimeoffset)/.test(t)) return 'datetime';
    if (/^date\b/.test(t)) return 'date';
    if (/^(time|timetz)\b/.test(t)) return 'time';
    return null;
  }

  const pad2 = (n) => String(n).padStart(2, '0');

  function toPickerValue(kind, raw) {
    if (raw === null || raw === undefined || raw === '') return '';
    const s = String(raw).trim();
    if (kind === 'date') {
      const m = s.match(/^(\d{4}-\d{2}-\d{2})/);
      if (m) return m[1];
      const d = new Date(s);
      return isNaN(d.getTime()) ? '' : `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
    }
    if (kind === 'time') {
      const m = s.match(/(\d{2}:\d{2}(?::\d{2})?)/);
      return m ? (m[1].length === 5 ? `${m[1]}:00` : m[1]) : '';
    }
    if (kind === 'datetime') {
      // Handle "YYYY-MM-DD HH:MM:SS" or ISO "YYYY-MM-DDTHH:MM:SS.000Z"
      const m = s.match(/^(\d{4}-\d{2}-\d{2})[T ](\d{2}:\d{2}(?::\d{2})?)/);
      if (m && !/[zZ]|[+-]\d{2}:?\d{2}$/.test(s)) {
        const tm = m[2].length === 5 ? `${m[2]}:00` : m[2];
        return `${m[1]}T${tm}`;
      }
      const d = new Date(s);
      if (isNaN(d.getTime())) return '';
      return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}T${pad2(d.getHours())}:${pad2(d.getMinutes())}:${pad2(d.getSeconds())}`;
    }
    return s;
  }

  function fromPickerValue(kind, pickerVal) {
    const v = String(pickerVal || '').trim();
    if (!v) return null; // Clearing a date/time/timestamp sets NULL (prevents invalid syntax for "")
    if (kind === 'datetime') return v.replace('T', ' ');
    return v;
  }

  function nowForTemporal(kind) {
    const d = new Date();
    const datePart = `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
    const timePart = `${pad2(d.getHours())}:${pad2(d.getMinutes())}:${pad2(d.getSeconds())}`;
    if (kind === 'date') return datePart;
    if (kind === 'time') return timePart;
    return `${datePart} ${timePart}`;
  }

  // ---- Goal 4: Foreign Key Parser for Grid Jump Links ----
  function parseForeignKeys(constraints) {
    const map = new Map();
    for (const con of constraints || []) {
      if (con.type !== 'f' || !con.def) continue;
      // Matches: FOREIGN KEY (user_id) REFERENCES public.users(id) or FOREIGN KEY ("user_id") REFERENCES "users"("id")
      const m = String(con.def).match(/FOREIGN\s+KEY\s*\(([^)]+)\)\s*REFERENCES\s+([^\s(]+)\s*\(([^)]+)\)/i);
      if (!m) continue;
      const localCol = m[1].split(',')[0].trim().replace(/^["`\[]|["`\]]$/g, '');
      const refFull = m[2].trim();
      const refCol = m[3].split(',')[0].trim().replace(/^["`\[]|["`\]]$/g, '');
      const parts = refFull.split('.').map((p) => p.replace(/^["`\[]|["`\]]$/g, ''));
      const refSchema = parts.length > 1 ? parts[parts.length - 2] : null;
      const refTable = parts[parts.length - 1];
      if (localCol && refTable && refCol) {
        map.set(localCol, { refSchema, refTable, refCol });
      }
    }
    return map;
  }

  // ---- Goal 5: Visual Multi-Condition Filter Builder ----
  function quoteColForFilter(type, col) {
    if (type === 'mysql' || type === 'mariadb' || type === 'clickhouse') return '`' + String(col).replace(/`/g, '``') + '`';
    if (type === 'mssql') return '[' + String(col).replace(/\]/g, ']]') + ']';
    return '"' + String(col).replace(/"/g, '""') + '"';
  }

  function buildFilterClause(type, rules) {
    const active = (rules || []).filter((r) => r && r.col);
    if (!active.length) return '';

    if (type === 'mongodb') {
      const obj = {};
      for (const r of active) {
        const val = r.val !== '' && !isNaN(Number(r.val)) ? Number(r.val) : r.val;
        if (r.op === '=') obj[r.col] = val;
        else if (r.op === '!=') obj[r.col] = { $ne: val };
        else if (r.op === '>') obj[r.col] = { $gt: val };
        else if (r.op === '<') obj[r.col] = { $lt: val };
        else if (r.op === '>=') obj[r.col] = { $gte: val };
        else if (r.op === '<=') obj[r.col] = { $lte: val };
        else if (r.op === 'CONTAINS') obj[r.col] = { $regex: String(r.val || ''), $options: 'i' };
        else if (r.op === 'IS NULL') obj[r.col] = null;
        else if (r.op === 'IS NOT NULL') obj[r.col] = { $ne: null };
        else if (r.op === 'IN') obj[r.col] = { $in: String(r.val || '').split(',').map((s) => s.trim()) };
      }
      return JSON.stringify(obj);
    }

    const parts = [];
    for (const r of active) {
      const col = quoteColForFilter(type, r.col);
      if (r.op === 'IS NULL') { parts.push(`${col} IS NULL`); continue; }
      if (r.op === 'IS NOT NULL') { parts.push(`${col} IS NOT NULL`); continue; }
      const raw = String(r.val ?? '');
      if (r.op === 'IN') {
        const vals = raw.split(',').map((s) => s.trim()).filter(Boolean).map((s) => (!isNaN(Number(s)) ? s : sqlLit(s)));
        if (vals.length) parts.push(`${col} IN (${vals.join(', ')})`);
        continue;
      }
      if (r.op === 'CONTAINS') {
        const likeOp = type === 'postgres' ? 'ILIKE' : 'LIKE';
        parts.push(`${col} ${likeOp} ${sqlLit(`%${raw}%`)}`);
        continue;
      }
      const lit = raw !== '' && !isNaN(Number(raw)) && ['=', '!=', '>', '<', '>=', '<='].includes(r.op) ? raw : sqlLit(raw);
      parts.push(`${col} ${r.op} ${lit}`);
    }
    return parts.join(' AND ');
  }

  // ---- Goal 7: Result Set Diff ----
  function diffResultSets(resA, resB) {
    const colsA = resA?.columns || [];
    const colsB = resB?.columns || [];
    const rowsA = resA?.rows || [];
    const rowsB = resB?.rows || [];
    const key = (row) => JSON.stringify(row);
    const mapB = new Map();
    rowsB.forEach((r, idx) => { const k = key(r); if (!mapB.has(k)) mapB.set(k, []); mapB.get(k).push(idx); });

    const onlyInA = [];
    const matchedB = new Set();
    rowsA.forEach((r, idx) => {
      const k = key(r);
      const list = mapB.get(k);
      if (list && list.length) {
        matchedB.add(list.shift());
      } else {
        onlyInA.push({ idx: idx + 1, row: r });
      }
    });
    const onlyInB = [];
    rowsB.forEach((r, idx) => {
      if (!matchedB.has(idx)) onlyInB.push({ idx: idx + 1, row: r });
    });
    return {
      columnsMatch: JSON.stringify(colsA) === JSON.stringify(colsB),
      colsA,
      colsB,
      onlyInA,
      onlyInB,
      identicalCount: matchedB.size,
      totalA: rowsA.length,
      totalB: rowsB.length,
    };
  }

  const api = {
    ENV_PRESETS,
    formatSql,
    formatRowsAs,
    detectMissingWhere,
    computeCellStats,
    temporalKind,
    toPickerValue,
    fromPickerValue,
    nowForTemporal,
    parseForeignKeys,
    buildFilterClause,
    diffResultSets,
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.QDFeatures = api;
})(typeof window !== 'undefined' ? window : globalThis);
