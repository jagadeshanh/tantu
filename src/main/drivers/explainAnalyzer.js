// Query Execution Plan parser & intelligent optimizer for PostgreSQL, MySQL/MariaDB, SQLite, and generic SQL.
// Normalizes engine-specific EXPLAIN / EXPLAIN ANALYZE output into a unified tree + plain-English summary + actionable fixes.

const HUMAN_OP_MAP = {
  'Seq Scan': 'Full Table Scan',
  'Index Scan': 'Index Lookup',
  'Index Only Scan': 'Index-Only Lookup',
  'Bitmap Heap Scan': 'Bitmap Table Scan',
  'Bitmap Index Scan': 'Bitmap Index Lookup',
  'Nested Loop': 'Nested Loop Join',
  'Hash Join': 'Hash Join',
  'Merge Join': 'Merge Join',
  'Hash': 'Build Hash Table',
  'Sort': 'Sort Rows',
  'Aggregate': 'Aggregate / Group',
  'HashAggregate': 'Hash Aggregate',
  'GroupAggregate': 'Group Aggregate',
  'Limit': 'Limit Rows',
  'Materialize': 'Materialize Subquery',
  'Gather': 'Parallel Gather',
  'Gather Merge': 'Parallel Gather Merge',
  'CTE Scan': 'CTE Scan',
  'Subquery Scan': 'Subquery Scan',
  'Append': 'Union / Append',
  'Result': 'Compute Result',
  'ALL': 'Full Table Scan',
  'index': 'Full Index Scan',
  'range': 'Index Range Scan',
  'ref': 'Index Lookup',
  'eq_ref': 'Unique Index Lookup',
  'const': 'Constant Lookup',
};

function humanOpName(op) {
  return HUMAN_OP_MAP[op] || op || 'Operation';
}

function extractFilterColumns(filterStr) {
  if (!filterStr) return [];
  const clean = String(filterStr).replace(/'(?:''|[^'])*'/g, "''");
  const cols = new Set();
  const re = /\b([a-zA-Z_][a-zA-Z0-9_]*)\s*(?:<=|>=|<>|!=|=|<|>|\b(?:IS\s+NOT|IS|IN|LIKE|ILIKE)\b)/gi;
  let m;
  const ignore = new Set(['AND', 'OR', 'NOT', 'NULL', 'TRUE', 'FALSE', 'ANY', 'ALL', 'CASE', 'WHEN', 'THEN', 'ELSE', 'END']);
  while ((m = re.exec(clean)) !== null) {
    const col = m[1];
    if (!ignore.has(col.toUpperCase())) cols.add(col);
  }
  return [...cols].slice(0, 3);
}

// ---- PostgreSQL JSON Plan Parser ----
function parsePostgresNode(raw, idCounter, totalTimeRef) {
  const id = `n${++idCounter.n}`;
  const op = raw['Node Type'] || 'Operation';
  const loops = Number(raw['Actual Loops']) || 1;
  const inclusiveMs = raw['Actual Total Time'] !== undefined ? Number(raw['Actual Total Time']) * loops : null;
  const children = (raw.Plans || []).map((child) => parsePostgresNode(child, idCounter, totalTimeRef));
  const childrenMs = children.reduce((sum, ch) => sum + (ch.totalTime || 0), 0);
  const selfTime = inclusiveMs !== null ? Math.max(0, inclusiveMs - childrenMs) : null;

  const estRows = raw['Plan Rows'] !== undefined ? Number(raw['Plan Rows']) : null;
  const actualRows = raw['Actual Rows'] !== undefined ? Number(raw['Actual Rows']) * loops : null;
  const rowsRemoved = Number(raw['Rows Removed by Filter'] || 0) * loops;

  const node = {
    id,
    op,
    humanOp: humanOpName(op),
    relation: raw['Relation Name'] || raw['Alias'] || '',
    indexName: raw['Index Name'] || '',
    filter: raw['Filter'] || raw['Index Cond'] || raw['Recheck Cond'] || '',
    sortKey: Array.isArray(raw['Sort Key']) ? raw['Sort Key'].join(', ') : '',
    joinCond: raw['Hash Cond'] || raw['Merge Cond'] || raw['Join Filter'] || '',
    totalTime: inclusiveMs !== null ? Number(inclusiveMs.toFixed(3)) : null,
    selfTime: selfTime !== null ? Number(selfTime.toFixed(3)) : null,
    totalCost: raw['Total Cost'] !== undefined ? Number(raw['Total Cost']) : null,
    estRows,
    actualRows,
    loops,
    rowsRemoved,
    sharedHit: Number(raw['Shared Hit Blocks'] || 0),
    sharedRead: Number(raw['Shared Read Blocks'] || 0),
    sortMethod: raw['Sort Method'] || '',
    sortSpaceType: raw['Sort Space Type'] || '',
    pct: 0,
    severity: 'ok',
    children,
  };
  return node;
}

function parsePostgresPlan(rows) {
  const firstCell = rows?.[0]?.[0];
  let parsed = firstCell;
  if (typeof firstCell === 'string') {
    parsed = JSON.parse(firstCell);
  }
  const top = Array.isArray(parsed) ? parsed[0] : parsed;
  if (!top || !top.Plan) return null;

  const idCounter = { n: 0 };
  const root = parsePostgresNode(top.Plan, idCounter);
  const executionMs = top['Execution Time'] !== undefined ? Number(top['Execution Time']) : root.totalTime;
  const planningMs = top['Planning Time'] !== undefined ? Number(top['Planning Time']) : null;
  return { root, executionMs, planningMs, hasActuals: root.totalTime !== null };
}

// ---- MySQL / MariaDB JSON Plan Parser ----
function parseMySqlPlan(rows) {
  const firstCell = rows?.[0]?.[0];
  if (!firstCell) return null;
  let parsed = firstCell;
  if (typeof firstCell === 'string') parsed = JSON.parse(firstCell);
  const qb = parsed?.query_block;
  if (!qb) return null;

  let seq = 0;
  const makeNode = (op, extra = {}, children = []) => ({
    id: `n${++seq}`,
    op,
    humanOp: humanOpName(op),
    relation: extra.relation || '',
    indexName: extra.indexName || '',
    filter: extra.filter || '',
    sortKey: extra.sortKey || '',
    joinCond: '',
    totalTime: null,
    selfTime: null,
    totalCost: extra.cost ?? null,
    estRows: extra.rows ?? null,
    actualRows: null,
    loops: 1,
    rowsRemoved: 0,
    sharedHit: 0,
    sharedRead: 0,
    sortMethod: extra.filesort ? 'filesort' : '',
    sortSpaceType: extra.tempTable ? 'Disk' : '',
    pct: 0,
    severity: 'ok',
    children,
  });

  const walkTable = (tbl) => {
    const access = tbl.access_type || 'table';
    return makeNode(access, {
      relation: tbl.table_name || '',
      indexName: tbl.key || '',
      filter: tbl.attached_condition || '',
      rows: tbl.rows_examined_per_scan ?? tbl.rows_produced_per_join ?? null,
      cost: tbl.cost_info?.read_cost ? Number(tbl.cost_info.read_cost) : null,
      filesort: Boolean(tbl.using_filesort),
      tempTable: Boolean(tbl.using_temporary_table),
    });
  };

  const walkBlock = (obj) => {
    if (!obj || typeof obj !== 'object') return null;
    if (obj.ordering_operation) {
      const child = walkBlock(obj.ordering_operation);
      return makeNode('Sort', { filesort: Boolean(obj.ordering_operation.using_filesort), tempTable: Boolean(obj.ordering_operation.using_temporary_table) }, child ? [child] : []);
    }
    if (obj.grouping_operation) {
      const child = walkBlock(obj.grouping_operation);
      return makeNode('Aggregate', { tempTable: Boolean(obj.grouping_operation.using_temporary_table) }, child ? [child] : []);
    }
    if (Array.isArray(obj.nested_loop)) {
      const kids = obj.nested_loop.map((x) => (x.table ? walkTable(x.table) : walkBlock(x))).filter(Boolean);
      return makeNode('Nested Loop', { cost: obj.cost_info?.query_cost ? Number(obj.cost_info.query_cost) : null }, kids);
    }
    if (obj.table) return walkTable(obj.table);
    return null;
  };

  const root = walkBlock(qb) || makeNode('Query Block', { cost: qb.cost_info?.query_cost ? Number(qb.cost_info.query_cost) : null });
  return { root, executionMs: null, planningMs: null, hasActuals: false };
}

// ---- SQLite EXPLAIN QUERY PLAN Parser ----
function parseSqlitePlan(columns, rows) {
  if (!rows?.length) return null;
  const detailIdx = columns.findIndex((c) => /detail/i.test(c));
  const idIdx = columns.findIndex((c) => /^id$/i.test(c));
  const parentIdx = columns.findIndex((c) => /parent/i.test(c));
  if (detailIdx < 0) return null;

  const nodes = new Map();
  const roots = [];
  rows.forEach((r, idx) => {
    const id = idIdx >= 0 ? String(r[idIdx]) : `s${idx}`;
    const parent = parentIdx >= 0 ? String(r[parentIdx]) : '0';
    const detail = String(r[detailIdx] || '');
    const isScan = /^SCAN\b/i.test(detail);
    const isSearch = /^SEARCH\b/i.test(detail);
    const isTempSort = /USE TEMP B-TREE/i.test(detail);
    const tblMatch = detail.match(/(?:SCAN|SEARCH)\s+(?:TABLE\s+)?([a-zA-Z0-9_"]+)/i);
    const idxMatch = detail.match(/USING\s+(?:COVERING\s+)?INDEX\s+([a-zA-Z0-9_"]+)/i);

    const node = {
      id: `n${idx + 1}`,
      op: isTempSort ? 'Sort' : isScan ? 'Seq Scan' : isSearch ? 'Index Scan' : 'Step',
      humanOp: isTempSort ? 'Temporary B-Tree Sort' : isScan ? 'Full Table Scan' : isSearch ? 'Index Lookup' : detail,
      relation: tblMatch ? tblMatch[1].replace(/"/g, '') : '',
      indexName: idxMatch ? idxMatch[1].replace(/"/g, '') : '',
      filter: detail,
      sortKey: '',
      joinCond: '',
      totalTime: null,
      selfTime: null,
      totalCost: null,
      estRows: null,
      actualRows: null,
      loops: 1,
      rowsRemoved: 0,
      sharedHit: 0,
      sharedRead: 0,
      sortMethod: isTempSort ? 'temp B-tree' : '',
      sortSpaceType: '',
      pct: 0,
      severity: isScan ? 'warn' : 'ok',
      children: [],
      _parent: parent,
    };
    nodes.set(id, node);
  });

  for (const node of nodes.values()) {
    if (node._parent && nodes.has(node._parent)) {
      nodes.get(node._parent).children.push(node);
    } else {
      roots.push(node);
    }
    delete node._parent;
  }

  const root = roots.length === 1
    ? roots[0]
    : {
      id: 'n0', op: 'Query Plan', humanOp: 'Query Plan', relation: '', indexName: '', filter: '',
      sortKey: '', joinCond: '', totalTime: null, selfTime: null, totalCost: null, estRows: null,
      actualRows: null, loops: 1, rowsRemoved: 0, sharedHit: 0, sharedRead: 0, sortMethod: '',
      sortSpaceType: '', pct: 100, severity: 'ok', children: roots,
    };
  return { root, executionMs: null, planningMs: null, hasActuals: false };
}

// ---- Tree Metrics, Plain-English Summary & Intelligent Optimizer ----
function flattenNodes(root, out = []) {
  if (!root) return out;
  out.push(root);
  (root.children || []).forEach((c) => flattenNodes(c, out));
  return out;
}

function analyzeNormalizedPlan(parsed, dialect, ms) {
  const { root, executionMs, planningMs, hasActuals } = parsed;
  const all = flattenNodes(root);
  const totalMs = executionMs ?? root.totalTime ?? ms ?? 0;
  const rootCost = root.totalCost || all.reduce((m, n) => Math.max(m, n.totalCost || 0), 0);

  let totalHit = 0;
  let totalRead = 0;
  let seqScans = 0;
  let indexScans = 0;

  // Compute percentages & per-node severity
  for (const n of all) {
    totalHit += n.sharedHit || 0;
    totalRead += n.sharedRead || 0;
    if (n.op === 'Seq Scan' || n.op === 'ALL') seqScans++;
    if (/Index/i.test(n.op) || n.op === 'ref' || n.op === 'eq_ref' || n.op === 'range') indexScans++;

    if (hasActuals && totalMs > 0 && n.selfTime !== null) {
      n.pct = Math.round((n.selfTime / totalMs) * 100);
    } else if (rootCost > 0 && n.totalCost !== null) {
      n.pct = Math.round((n.totalCost / rootCost) * 100);
    }

    if (n.pct >= 50 || n.sortSpaceType === 'Disk') n.severity = 'bad';
    else if (n.pct >= 25 || n.op === 'Seq Scan' || n.op === 'ALL') n.severity = 'warn';
    else n.severity = 'ok';
  }

  const insights = [];
  const plainSteps = [];

  for (const n of all) {
    // 1. Full Table Scan detection + Index suggestion
    if (n.op === 'Seq Scan' || n.op === 'ALL') {
      const scanned = (n.actualRows ?? n.estRows ?? 0) + (n.rowsRemoved || 0);
      const isSignificant = !hasActuals || scanned >= 500 || n.rowsRemoved >= 100 || n.pct >= 30;
      const filterCols = extractFilterColumns(n.filter);
      const tbl = n.relation || 'table_name';
      const idxSql = filterCols.length
        ? `CREATE INDEX idx_${tbl}_${filterCols.join('_')} ON ${tbl} (${filterCols.join(', ')});`
        : null;

      plainSteps.push(
        `Full table scan on "${tbl}"${n.rowsRemoved ? ` (checked ${scanned.toLocaleString()} rows, discarded ${n.rowsRemoved.toLocaleString()} by filter)` : scanned ? ` (~${scanned.toLocaleString()} rows)` : ''}${n.selfTime !== null ? ` in ${n.selfTime} ms` : ''}.`
      );

      if (isSignificant) {
        insights.push({
          severity: (n.pct >= 45 || n.rowsRemoved >= 1000) ? 'high' : 'medium',
          title: `Full Table Scan on "${tbl}"`,
          detail: n.filter
            ? `The database scanned "${tbl}" row-by-row instead of using an index, filtering by ${n.filter}${n.rowsRemoved ? ` (${n.rowsRemoved.toLocaleString()} rows discarded)` : ''}.`
            : `The database read every row of "${tbl}" sequentially. If you only need a subset of rows, add a WHERE filter and an index.`,
          suggestion: idxSql
            ? 'Adding an index on the filtered column(s) can turn this into a fast Index Lookup.'
            : 'Consider adding an index on the column(s) used in your WHERE or JOIN clauses.',
          fixSql: idxSql,
          nodeId: n.id,
        });
      }
    } else if (/Index/i.test(n.op) || n.op === 'ref' || n.op === 'eq_ref' || n.op === 'range') {
      plainSteps.push(
        `Used ${n.humanOp}${n.indexName ? ` ("${n.indexName}")` : ''}${n.relation ? ` on "${n.relation}"` : ''}${n.actualRows !== null ? ` returning ${n.actualRows.toLocaleString()} row(s)` : ''}${n.selfTime !== null ? ` in ${n.selfTime} ms` : ''}.`
      );
    } else if (/Join|Nested Loop/i.test(n.op)) {
      plainSteps.push(
        `Combined rows using ${n.humanOp}${n.joinCond ? ` on ${n.joinCond}` : ''}${n.selfTime !== null ? ` (${n.selfTime} ms)` : ''}.`
      );
    } else if (/Sort/i.test(n.op)) {
      plainSteps.push(
        `Sorted rows${n.sortKey ? ` by ${n.sortKey}` : ''}${n.sortMethod ? ` using ${n.sortMethod}` : ''}${n.selfTime !== null ? ` (${n.selfTime} ms)` : ''}.`
      );
    }

    // 2. Disk Spill on Sort / Temp table
    if (n.sortSpaceType === 'Disk' || /external/i.test(n.sortMethod)) {
      insights.push({
        severity: 'high',
        title: `Sort Spilled to Disk${n.sortKey ? ` (${n.sortKey})` : ''}`,
        detail: `Sorting exceeded available memory (${n.sortMethod || 'Disk spill'}), forcing slow temporary disk I/O.`,
        suggestion: 'Add an index matching your ORDER BY columns, limit the rows before sorting, or increase work_mem.',
        fixSql: null,
        nodeId: n.id,
      });
    }

    // 3. Row Misestimation (Stale Statistics)
    if (n.actualRows !== null && n.estRows !== null && Math.max(n.actualRows, n.estRows) >= 100) {
      const ratio = Math.max(n.actualRows, 1) / Math.max(n.estRows, 1);
      if (ratio >= 10 || ratio <= 0.1) {
        const factor = ratio >= 1 ? Math.round(ratio) : Math.round(1 / ratio);
        const tbl = n.relation || '';
        insights.push({
          severity: factor >= 50 ? 'high' : 'medium',
          title: `Planner Misestimated Rows (${factor}× off)${tbl ? ` on "${tbl}"` : ''}`,
          detail: `Estimated ${n.estRows.toLocaleString()} rows, but actually got ${n.actualRows.toLocaleString()}. Stale table statistics can trick the planner into choosing a slow join or scan.`,
          suggestion: tbl ? `Refresh table statistics by running ANALYZE on "${tbl}".` : 'Run ANALYZE on the involved tables to update planner statistics.',
          fixSql: tbl && dialect === 'postgres' ? `ANALYZE ${tbl};` : tbl && (dialect === 'mysql' || dialect === 'mariadb') ? `ANALYZE TABLE ${tbl};` : null,
          nodeId: n.id,
        });
      }
    }

    // 4. High-Loop Nested Loop amplification
    if (n.loops >= 100 && (n.totalTime === null || n.totalTime >= 10)) {
      insights.push({
        severity: n.loops >= 1000 ? 'high' : 'medium',
        title: `Repeated Execution Inside Loop (${n.loops.toLocaleString()} loops)`,
        detail: `"${n.humanOp}"${n.relation ? ` on "${n.relation}"` : ''} executed ${n.loops.toLocaleString()} times inside a loop${n.totalTime !== null ? ` (total ${n.totalTime} ms)` : ''}.`,
        suggestion: 'Ensure the join column on the inner table is indexed, or check if stale statistics prevented a Hash Join.',
        fixSql: null,
        nodeId: n.id,
      });
    }
  }

  // 5. Cache Hit Ratio (from BUFFERS)
  const totalBlocks = totalHit + totalRead;
  const cacheHitPct = totalBlocks > 0 ? Math.round((totalHit / totalBlocks) * 100) : null;
  if (cacheHitPct !== null && cacheHitPct < 90 && totalRead >= 50) {
    insights.push({
      severity: cacheHitPct < 60 ? 'high' : 'medium',
      title: `High Disk I/O (${cacheHitPct}% RAM Cache Hit)`,
      detail: `Read ${totalRead.toLocaleString()} data blocks from disk vs. ${totalHit.toLocaleString()} from RAM cache.`,
      suggestion: 'Cold cache reads are slower on the first run; if this persists, reduce scanned rows with better indexes.',
      fixSql: null,
      nodeId: root.id,
    });
  }

  // Sort insights by severity
  const sevRank = { high: 0, medium: 1, low: 2 };
  insights.sort((a, b) => (sevRank[a.severity] ?? 9) - (sevRank[b.severity] ?? 9));

  const highCount = insights.filter((i) => i.severity === 'high').length;
  const medCount = insights.filter((i) => i.severity === 'medium').length;
  const health = highCount > 0 ? 'bad' : medCount > 0 ? 'warn' : 'good';

  let headline = 'Query Plan Looks Healthy';
  if (health === 'bad') {
    headline = `${highCount} Major Bottleneck${highCount === 1 ? '' : 's'} Found`;
  } else if (health === 'warn') {
    headline = `${medCount} Optimization Opportunit${medCount === 1 ? 'y' : 'ies'} Found`;
  } else if (hasActuals) {
    headline = totalMs < 20 ? 'Fast & Well-Optimized Query' : 'Clean Execution Plan';
  }

  if (!plainSteps.length) {
    plainSteps.push(`Executed ${all.length} plan step(s) starting with ${root.humanOp}.`);
  }

  return {
    root,
    nodes: all,
    hasActuals,
    summary: {
      health,
      headline,
      plainEnglish: plainSteps.slice(0, 6),
      metrics: {
        totalMs: Number((totalMs || 0).toFixed(2)),
        planningMs: planningMs !== null ? Number(planningMs.toFixed(2)) : null,
        executionMs: executionMs !== null ? Number(executionMs.toFixed(2)) : null,
        totalRows: root.actualRows ?? root.estRows ?? null,
        nodeCount: all.length,
        cacheHitPct,
        seqScans,
        indexScans,
      },
    },
    insights,
  };
}

function analyzeExplainResult(dialect, columns, rows, ms) {
  let parsed = null;
  try {
    if (dialect === 'postgres') parsed = parsePostgresPlan(rows);
    else if (dialect === 'mysql' || dialect === 'mariadb') parsed = parseMySqlPlan(rows);
    else if (dialect === 'sqlite') parsed = parseSqlitePlan(columns, rows);
  } catch {
    parsed = null;
  }

  if (!parsed) {
    // Graceful fallback for engines returning plain text EXPLAIN (Oracle, MSSQL, ClickHouse, Snowflake, MySQL ANALYZE text)
    const lines = (rows || []).map((r) => r.filter((v) => v !== null).join(' | ')).filter(Boolean);
    const hasSeqScan = lines.some((l) => /Table scan|Full table scan|Seq Scan|TABLE ACCESS FULL/i.test(l));
    const fallbackRoot = {
      id: 'n1',
      op: 'Execution Plan',
      humanOp: `${dialect.toUpperCase()} Execution Plan`,
      relation: '',
      indexName: '',
      filter: lines.slice(0, 3).join(' · '),
      sortKey: '',
      joinCond: '',
      totalTime: ms ?? null,
      selfTime: ms ?? null,
      totalCost: null,
      estRows: null,
      actualRows: null,
      loops: 1,
      rowsRemoved: 0,
      sharedHit: 0,
      sharedRead: 0,
      sortMethod: '',
      sortSpaceType: '',
      pct: 100,
      severity: hasSeqScan ? 'warn' : 'ok',
      children: [],
    };
    const insights = hasSeqScan
      ? [{
        severity: 'medium',
        title: 'Full Table Scan Detected in Plan Text',
        detail: 'The raw execution plan mentions a full table scan. Inspect the Results tab for the exact table and filter.',
        suggestion: 'Consider adding an index on the filtered or joined columns.',
        fixSql: null,
        nodeId: 'n1',
      }]
      : [];
    return {
      root: fallbackRoot,
      nodes: [fallbackRoot],
      hasActuals: false,
      summary: {
        health: hasSeqScan ? 'warn' : 'good',
        headline: hasSeqScan ? 'Full Table Scan Mentioned' : 'Plan Captured (Text Format)',
        plainEnglish: lines.length ? lines.slice(0, 5) : ['Execution plan returned with no detail rows.'],
        metrics: { totalMs: ms || 0, planningMs: null, executionMs: null, totalRows: null, nodeCount: lines.length || 1, cacheHitPct: null, seqScans: hasSeqScan ? 1 : 0, indexScans: 0 },
      },
      insights,
    };
  }

  return analyzeNormalizedPlan(parsed, dialect, ms);
}

module.exports = { analyzeExplainResult };
