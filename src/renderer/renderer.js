const $ = (s) => document.querySelector(s);
const uid = () => Math.random().toString(36).slice(2, 10);
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

// ---------- Icons (inline SVG, lucide-style) ----------
const ICONS = {
  play: '<path d="M6 3l14 9-14 9V3z"/>', stop: '<rect x="6" y="6" width="12" height="12" rx="2"/>',
  download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><path d="M7 10l5 5 5-5"/><path d="M12 15V3"/>',
  plus: '<path d="M12 5v14M5 12h14"/>', x: '<path d="M18 6 6 18M6 6l12 12"/>',
  refresh: '<path d="M3 12a9 9 0 0 1 15-6.7L21 8"/><path d="M21 3v5h-5"/><path d="M21 12a9 9 0 0 1-15 6.7L3 16"/><path d="M3 21v-5h5"/>',
  chevR: '<path d="m9 6 6 6-6 6"/>', chevL: '<path d="m15 6-6 6 6 6"/>', chevD: '<path d="m6 9 6 6 6-6"/>',
  code: '<polyline points="16 18 22 12 16 6"/><polyline points="8 6 2 12 8 18"/>',
  copy: '<rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>',
  plug: '<path d="M12 22v-5"/><path d="M9 8V2"/><path d="M15 8V2"/><path d="M18 8v5a4 4 0 0 1-4 4h-4a4 4 0 0 1-4-4V8Z"/>',
  server: '<rect x="2" y="2" width="20" height="8" rx="2"/><rect x="2" y="14" width="20" height="8" rx="2"/><path d="M6 6h.01M6 18h.01"/>',
  database: '<ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M3 5v14a9 3 0 0 0 18 0V5"/><path d="M3 12a9 3 0 0 0 18 0"/>',
  folder: '<path d="M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.7-.9l-.8-1.2A2 2 0 0 0 7.9 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z"/>',
  layers: '<path d="m12 2 10 5-10 5L2 7l10-5z"/><path d="m2 17 10 5 10-5"/><path d="m2 12 10 5 10-5"/>',
  table: '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M3 15h18M9 3v18"/>',
  cols: '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M9 3v18M15 3v18"/>',
  eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  hash: '<path d="M4 9h16M4 15h16M10 3 8 21M16 3l-2 18"/>',
  func: '<path d="M16 4h-2a3 3 0 0 0-3 3v10a3 3 0 0 1-3 3H6"/><path d="M8 11h7"/>',
  key: '<circle cx="8" cy="15" r="4"/><path d="m10.8 12.2 9.2-9.2M16 7l3 3"/>',
  link: '<path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7"/><path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7"/>',
  zap: '<path d="M13 2 3 14h9l-1 8 10-12h-9l1-8z"/>', dot: '<circle cx="12" cy="12" r="2.5"/>',
  power: '<path d="M12 2v10"/><path d="M18.4 6.6a9 9 0 1 1-12.8 0"/>',
  pencil: '<path d="M17 3a2.8 2.8 0 0 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z"/>',
  trash: '<path d="M3 6h18"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6"/><path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  moon: '<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9z"/>',
  monitor: '<rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8M12 17v4"/>',
  alert: '<circle cx="12" cy="12" r="10"/><path d="M12 8v4M12 16h.01"/>', loader: '<path d="M21 12a9 9 0 1 1-6.2-8.6"/>',
  grid: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
  shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="m9 12 2 2 4-4"/>',
  lock: '<rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>',
  search: '<circle cx="11" cy="11" r="7"/><path d="m21 21-4.3-4.3"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  star: '<polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>',
  sidebar: '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M15 3v18"/>',
  fileText: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/>',
  gitBranch: '<line x1="6" y1="3" x2="6" y2="15"/><circle cx="18" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><path d="M18 9a9 9 0 0 1-9 9"/>',
  activity: '<polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>',
  upload: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/>',
  diff: '<path d="M12 3v18"/><path d="M5 8h4M7 6v4"/><path d="M15 16h4"/>',
  filter: '<polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"/>',
};
const svg = (name, cls = 'h-4 w-4') =>
  `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" class="${cls}">${ICONS[name]}</svg>`;
document.querySelectorAll('[data-icon]').forEach((el) => { el.outerHTML = svg(el.dataset.icon, el.dataset.cls || 'h-4 w-4'); });
const emptyState = (icon, title, sub = '') =>
  `<div class="empty">${svg(icon, 'h-9 w-9 opacity-40')}<div class="font-medium text-ink/80">${esc(title)}</div>${sub ? `<div class="text-xs">${sub}</div>` : ''}</div>`;

const S = {
  drivers: [], conns: [], security: null, favorites: [], savedConsoles: [],
  activeConn: null, activeDb: null, activeSchema: null, connected: new Set(),
  cache: new Map(),      // tree key -> API result (loaded lazily)
  loading: new Set(), expanded: new Set(),
  tabs: [], activeTab: null, editor: null, monaco: null,
  treeFilter: '', gridSearch: '', inspectorOpen: false,
  selectedCells: [], selectedRowIdx: null,
  explainView: 'summary', // 'raw' | 'summary' | 'optimizer' | 'graph'
  selectedPlanNodeId: null,
};
const driverDef = (type) => S.drivers.find((d) => d.id === type) || S.drivers[0] || {
  id: 'postgres', name: 'PostgreSQL', shortName: 'PG', accent: '#336791', defaultPort: 5432,
  defaultDatabase: 'postgres', defaultUser: 'postgres', fields: {}, capabilities: [],
};

// ---------- Monaco ----------
const base = new URL('../../node_modules/monaco-editor/min', location.href).href;
require.config({ paths: { vs: base + '/vs' } });
window.MonacoEnvironment = {
  getWorkerUrl: () => 'data:text/javascript;charset=utf-8,' + encodeURIComponent(
    `self.MonacoEnvironment={baseUrl:'${base}/'};importScripts('${base}/vs/base/worker/workerMain.js');`),
};
require(['vs/editor/editor.main'], async (monaco) => {
  S.monaco = monaco;
  monaco.editor.defineTheme('deck-light', { base: 'vs', inherit: true, rules: [], colors: {
    'editor.background': '#ffffff', 'editorGutter.background': '#ffffff', 'editor.lineHighlightBackground': '#f4f5fa',
    'editorLineNumber.foreground': '#a3aabb', 'editorLineNumber.activeForeground': '#4f46e5',
    'editor.selectionBackground': '#c7d2fe', 'editorCursor.foreground': '#4f46e5' } });
  monaco.editor.defineTheme('deck-dark', { base: 'vs-dark', inherit: true, rules: [], colors: {
    'editor.background': '#161820', 'editorGutter.background': '#161820', 'editor.lineHighlightBackground': '#1f222c',
    'editorLineNumber.foreground': '#586074', 'editorLineNumber.activeForeground': '#818cf8',
    'editor.selectionBackground': '#2e3566', 'editorCursor.foreground': '#818cf8' } });
  S.editor = monaco.editor.create($('#editor'), {
    theme: Theme.isDark() ? 'deck-dark' : 'deck-light', language: 'sql', automaticLayout: true, minimap: { enabled: false },
    fontSize: 13.5, lineHeight: 22, fontFamily: "'JetBrains Mono', ui-monospace, Menlo, Consolas, monospace",
    padding: { top: 12, bottom: 12 }, scrollBeyondLastLine: false, smoothScrolling: true, cursorSmoothCaretAnimation: 'on',
    renderLineHighlight: 'line', overviewRulerBorder: false, model: null,
  });
  S.editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.Enter, () => runQuery(false));
  S.editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyMod.Shift | monaco.KeyCode.Enter, () => runQuery(true));
  S.editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyMod.Shift | monaco.KeyCode.KeyF, formatActiveSql);
  S.editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.Slash, () => S.editor.getAction('editor.action.commentLine')?.run());
  S.editor.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.KeyT, () => newTab());
  S.editor.onDidChangeModelContent(() => scheduleSaveTabs());
  monaco.languages.registerCompletionItemProvider('sql', { provideCompletionItems: completions });
  await bootPromise;
  await restoreSavedTabs();
});

// Autocomplete from whatever has been loaded in the tree + saved favorite snippets.
function completions(model, pos) {
  const w = model.getWordUntilPosition(pos);
  const range = { startLineNumber: pos.lineNumber, endLineNumber: pos.lineNumber, startColumn: w.startColumn, endColumn: w.endColumn };
  const K = S.monaco.languages.CompletionItemKind, out = [];
  const scope = `${S.activeConn}:${S.activeDb}:`;
  for (const [k, v] of S.cache) {
    if (!v.ok) continue;
    if (k.startsWith('sc:' + scope)) {
      const schema = k.slice(('sc:' + scope).length);
      [...v.tables, ...v.views, ...v.matviews].forEach((n) => out.push({ label: n, kind: K.Struct, detail: schema, insertText: n, range }));
    } else if (k.startsWith('t:' + scope)) v.columns.forEach((c) => out.push({ label: c.name, kind: K.Field, detail: c.type, insertText: c.name, range }));
  }
  for (const fav of S.favorites || []) {
    if (fav.trigger) {
      out.push({ label: fav.trigger, kind: K.Snippet, detail: `Snippet: ${fav.name}`, insertText: fav.sql, range });
    }
  }
  return { suggestions: out };
}

// ---------- Connections & Drivers ----------
async function loadDrivers() { S.drivers = await api.listDrivers(); }
async function loadSecurityStatus() { S.security = await api.securityStatus(); }
async function loadFavorites() { S.favorites = (await api.listFavorites()) || []; }
async function loadSavedConsoles() { S.savedConsoles = (await api.listConsoles()) || []; }
async function loadConnections() {
  const res = await api.listConnections();
  if (Array.isArray(res)) {
    S.conns = res;
  } else {
    S.conns = res?.items || [];
    if (res && !res.ok && res.error) setStatus('Storage error: ' + res.error, 'err');
  }
  renderTree();
}
// Load saved connections immediately on startup (do not block on Monaco AMD loader)
const bootPromise = (async () => {
  await Promise.all([loadDrivers(), loadSecurityStatus(), loadFavorites(), loadSavedConsoles()]);
  await loadConnections();
})();

// schema === undefined keeps the current schema when the connection+database are unchanged.
function setActive(connId, db, schema) {
  const same = S.activeConn === connId && S.activeDb === db;
  S.activeConn = connId; S.activeDb = db;
  S.activeSchema = schema !== undefined ? schema : same ? S.activeSchema : null;
  updateConnLabel();
}
function updateConnLabel() { syncPicker(); }
function dropCache(id) {
  const hit = (k) => k.includes(':' + id + ':') || k.endsWith(':' + id);
  [...S.cache.keys()].filter(hit).forEach((k) => S.cache.delete(k));
  [...S.expanded].filter(hit).forEach((k) => S.expanded.delete(k));
}

// Loaders: fetch one level, and pre-expand the useful default child group.
const loadDatabases = (id) => () => api.databases(id);
const loadSchemas = (id, db) => () => api.schemas(id, db);
const loadObjects = (id, db, s) => async () => { const r = await api.objects(id, db, s); S.expanded.add(`g:sc:${id}:${db}:${s}:tables`); return r; };
const loadMeta = (id, db, s, t) => async () => { const r = await api.meta(id, db, s, t); S.expanded.add(`t:${id}:${db}:${s}:${t}|columns`); return r; };

function promptForPassword(conn, reason) {
  return new Promise((resolve) => {
    const dlg = $('#pw-dialog');
    const inp = $('#pw-input');
    const form = $('#pw-form');
    const cancelBtn = $('#pw-cancel');
    $('#pw-title').textContent = `Password for ${conn?.name || 'database'}`;
    $('#pw-sub').textContent = conn ? `${conn.user ? conn.user + '@' : ''}${connSubtitle(conn)}` : '';
    $('#pw-hint').textContent = reason === 'session'
      ? 'Remembered in memory for this session only — never written to disk.'
      : 'Used once to connect — never saved to disk or memory.';
    inp.value = '';
    const cleanup = (val) => {
      form.onsubmit = null;
      cancelBtn.onclick = null;
      dlg.oncancel = null;
      inp.value = '';
      if (dlg.open) dlg.close();
      resolve(val);
    };
    form.onsubmit = (e) => { e.preventDefault(); cleanup(inp.value); };
    cancelBtn.onclick = () => cleanup(null);
    dlg.oncancel = (e) => { e.preventDefault(); cleanup(null); };
    dlg.showModal();
    setTimeout(() => inp.focus(), 20);
  });
}

async function connect(id, overridePassword) {
  setStatus('Connecting…');
  const r = await api.openConnection(id, overridePassword);
  if (!r.ok && r.needsPassword) {
    const c = S.conns.find((x) => x.id === id);
    setStatus('Password required');
    const entered = await promptForPassword(c, r.reason);
    if (entered === null) { setStatus('Connection cancelled'); return; }
    return connect(id, entered);
  }
  if (!r.ok) { syncPicker(); const m = 'Connection failed: ' + r.error; notify(m, 'err'); return setStatus(m, 'err'); }
  const c = S.conns.find((x) => x.id === id);
  S.connected.add(id); S.expanded.add('c:' + id);
  const dbs = await load('c:' + id, loadDatabases(id));
  const initialDb = (c.type === 'redis' && c.database !== undefined && c.database !== '' ? `db${String(c.database).replace(/^db/i, '')}` : c.database) || (dbs.ok ? dbs.items[0] : '');
  setActive(id, initialDb);
  // Open the default database and its default schema so there is something to see immediately.
  if (initialDb) {
    const dk = `db:${id}:${initialDb}`; S.expanded.add(dk);
    const sr = await load(dk, loadSchemas(id, initialDb));
    if (sr.ok) {
      const preferred = c.schema && sr.items.includes(c.schema)
        ? c.schema
        : sr.items.includes('public') ? 'public' : sr.items.includes('dbo') ? 'dbo' : sr.items[0];
      setActive(id, initialDb, preferred || null);
      if (preferred) { const sk = `sc:${id}:${initialDb}:${preferred}`; S.expanded.add(sk); await load(sk, loadObjects(id, initialDb, preferred)); }
    }
  }
  setStatus('Connected', 'ok');
}
async function refreshAll() {
  const ids = [...S.connected];
  for (const id of ids) { dropCache(id); await connect(id); }
  if (!ids.length) setStatus('Nothing to refresh');
}

// ---------- Tree engine ----------
async function load(key, loader) {
  S.loading.add(key); renderTree();
  const r = await loader(); S.cache.set(key, r); S.loading.delete(key); renderTree(); return r;
}
function toggle(key, loader) {
  if (S.expanded.has(key)) { S.expanded.delete(key); return renderTree(); }
  S.expanded.add(key);
  if (loader && !S.cache.get(key)?.ok) return load(key, loader); // also retries after an error
  renderTree();
}
const localToggle = (k) => { S.expanded.has(k) ? S.expanded.delete(k) : S.expanded.add(k); renderTree(); };

function row(depth, o) {
  const d = document.createElement('div');
  d.className = 'node' + (o.active ? ' active' : '');
  d.style.paddingLeft = 6 + depth * 14 + 'px';
  const arrow = o.key ? svg('chevR', 'h-3.5 w-3.5 transition-transform' + (S.expanded.has(o.key) ? ' rotate-90' : '')) : '';
  d.innerHTML = `<span class="arr">${arrow}</span><span class="ic">${o.icon || ''}</span><span class="lbl">${esc(o.label)}</span>` +
    (o.sub ? `<span class="type">${esc(o.sub)}</span>` : '') + (o.actions || '');
  d.title = o.title || o.label;
  if (o.onClick) d.onclick = o.onClick;
  if (o.onDbl) d.ondblclick = o.onDbl;
  if (o.onContextMenu) d.oncontextmenu = o.onContextMenu;
  $('#tree').append(d);
}
// Returns the cached result for an expanded node, or draws a loading/error row and returns null.
function result(key, depth) {
  if (S.loading.has(key)) { row(depth, { label: 'Loading…', icon: svg('loader', 'h-3.5 w-3.5 animate-spin text-muted') }); return null; }
  const r = S.cache.get(key);
  if (r && !r.ok) { row(depth, { label: r.error, icon: svg('alert', 'h-3.5 w-3.5 text-err') }); return null; }
  return r || null;
}

const GROUPS = [
  ['Tables', 'tables', 'table', 'text-emerald-500'], ['Views', 'views', 'eye', 'text-violet-500'],
  ['Materialized views', 'matviews', 'layers', 'text-fuchsia-500'], ['Sequences', 'sequences', 'hash', 'text-orange-500'],
  ['Functions', 'functions', 'func', 'text-pink-500'],
];

function connSubtitle(c) {
  const def = driverDef(c.type);
  if (def.isFileBased) return c.filePath || c.database || ':memory:';
  if (c.type === 'snowflake') return c.host || 'snowflake';
  return `${c.host || 'localhost'}${c.port ? ':' + c.port : ''}`;
}

function envColorFor(c) {
  if (!c) return '';
  if (c.color) return c.color;
  return QDFeatures.ENV_PRESETS[c.environment]?.color || '';
}

function buildConnectionUrl(c) {
  const def = driverDef(c?.type);
  if (def.isFileBased) {
    return `sqlite://${c.filePath || c.database || ':memory:'}`;
  }
  const scheme = (def.urlSchemes && def.urlSchemes[0]) || c.type || 'postgresql';
  const auth = c.user ? `${encodeURIComponent(c.user)}@` : '';
  const host = c.host || 'localhost';
  const port = c.port ? `:${c.port}` : '';
  const db = c.database ? `/${encodeURIComponent(c.database)}` : '';
  const params = new URLSearchParams();
  if (c.sslMode && c.sslMode !== 'disable') params.set('sslmode', c.sslMode);
  if (c.warehouse) params.set('warehouse', c.warehouse);
  if (c.schema) params.set('schema', c.schema);
  const qs = params.toString();
  return `${scheme}://${auth}${host}${port}${db}${qs ? '?' + qs : ''}`;
}

async function copyConnectionUrl(c) {
  const url = buildConnectionUrl(c);
  await navigator.clipboard.writeText(url);
  setStatus(`Copied URL for "${c.name || c.database || c.type}"`, 'ok');
  notify('Copied sanitized connection URL (password omitted)', 'ok');
}

async function duplicateConn(c) {
  const r = await api.duplicateConnection(c.id);
  if (r?.ok) {
    await loadConnections();
    setStatus(`Duplicated "${c.name}"`, 'ok');
    notify(`Duplicated "${c.name}"`, 'ok');
  } else if (r?.error) {
    setStatus(r.error, 'err');
    notify(r.error, 'err');
  }
}

function renderTree() {
  $('#tree').innerHTML = '';
  const q = (S.treeFilter || '').trim().toLowerCase();
  if (!S.conns.length) {
    const d = document.createElement('div');
    d.className = 'mx-4 mt-8 flex flex-col items-center gap-3 text-center text-muted';
    d.innerHTML = `${svg('server', 'h-10 w-10 opacity-40')}<div class="text-sm font-medium text-ink/80">No connections yet</div>` +
      `<div class="text-xs">Add a database connection to browse databases, schemas and tables.</div><button class="btn btn-primary mt-1">${svg('plus', 'h-3.5 w-3.5')}New connection</button>`;
    d.querySelector('button').onclick = () => openDialog();
    $('#tree').append(d);
  }
  for (const c of S.conns) {
    const on = S.connected.has(c.id), ck = 'c:' + c.id;
    const def = driverDef(c.type);
    const col = envColorFor(c);
    const badge = `<span class="inline-flex h-4 min-w-[18px] items-center justify-center rounded px-1 font-mono text-[9px] font-bold text-white" style="background:${col || def.accent};opacity:${on ? 1 : 0.72}">${esc(def.shortName)}</span>`;
    const envTag = c.environment ? `[${c.environment.toUpperCase()}] ` : '';
    const roTag = c.readOnly ? 'RO · ' : '';
    const connMatch = !q || (c.name || '').toLowerCase().includes(q) || connSubtitle(c).toLowerCase().includes(q);
    if (!connMatch && !(on && S.expanded.has(ck))) continue;
    row(0, {
      key: on ? ck : null, icon: badge, label: c.name || c.database || def.name, sub: `${envTag}${roTag}${connSubtitle(c)}`,
      title: `${def.name} (${def.driverPackage}) · ${connSubtitle(c)}${c.readOnly ? ' · Read-Only' : ''}`,
      actions: `<span class="actions"><span data-a="copyEdit" title="Copy &amp; Edit connection">${svg('copy', 'h-3 w-3')}</span><span data-a="edit" title="Edit connection">${svg('pencil', 'h-3 w-3')}</span>${on ? `<span data-a="off" title="Disconnect">${svg('power', 'h-3 w-3')}</span>` : ''}<span data-a="del" title="Delete">${svg('trash', 'h-3 w-3')}</span></span>`,
      onClick: (e) => connClick(e, c, on),
      onContextMenu: (e) => {
        e.preventDefault(); e.stopPropagation();
        const items = on
          ? [
              { label: 'Disconnect', icon: 'power', onClick: async () => { await api.closeConnection(c.id); S.connected.delete(c.id); dropCache(c.id); if (S.activeConn === c.id) setActive(null, null); renderTree(); } },
              { label: 'Reconnect', icon: 'refresh', onClick: () => { dropCache(c.id); connect(c.id); } },
            ]
          : [{ label: 'Connect', icon: 'plug', onClick: () => connect(c.id) }];
        items.push(
          '-',
          { label: 'Edit Connection…', icon: 'pencil', onClick: () => openDialog(c) },
          { label: 'Copy & Edit Connection…', icon: 'copy', onClick: () => openDialog(c, { copy: true }) },
          { label: 'Duplicate Connection', icon: 'copy', onClick: () => duplicateConn(c) },
          { label: 'Copy Connection URL', icon: 'code', onClick: () => copyConnectionUrl(c) },
          '-',
          { label: 'Delete Connection', icon: 'trash', onClick: async () => {
            if (!confirm(`Delete "${c.name}"?`)) return;
            await api.deleteConnection(c.id); S.connected.delete(c.id); dropCache(c.id);
            if (S.activeConn === c.id) setActive(null, null);
            loadConnections();
          } }
        );
        showContextMenu(e.clientX, e.clientY, items);
      },
    });
    if (!(on && S.expanded.has(ck))) continue;
    const dbs = result(ck, 1); if (!dbs) continue;
    dbs.items.forEach((db) => renderDb(c, db));
  }
  syncPicker();
}

$('#tree-filter').oninput = (e) => {
  S.treeFilter = e.target.value;
  $('#tree-filter-clear').classList.toggle('hidden', !S.treeFilter);
  renderTree();
};
$('#tree-filter-clear').onclick = () => {
  $('#tree-filter').value = '';
  S.treeFilter = '';
  $('#tree-filter-clear').classList.add('hidden');
  renderTree();
};

async function connClick(e, c, on) {
  const a = e.target.closest('[data-a]')?.dataset.a;
  if (a === 'edit') return openDialog(c);
  if (a === 'copyEdit') return openDialog(c, { copy: true });
  if (a === 'dup') return duplicateConn(c);
  if (a === 'del') {
    if (!confirm(`Delete "${c.name}"?`)) return;
    await api.deleteConnection(c.id); S.connected.delete(c.id); dropCache(c.id);
    if (S.activeConn === c.id) setActive(null, null);
    return loadConnections();
  }
  if (a === 'off') { await api.closeConnection(c.id); S.connected.delete(c.id); dropCache(c.id); if (S.activeConn === c.id) setActive(null, null); return renderTree(); }
  if (!on) return connect(c.id);
  setActive(c.id, S.activeConn === c.id ? S.activeDb : c.database);
  toggle('c:' + c.id, loadDatabases(c.id));
}

function isDefaultDb(c, db) {
  if (!c) return false;
  if (c.type === 'redis') {
    const saved = `db${String(c.database ?? '0').replace(/^db/i, '')}`;
    return db === saved;
  }
  return db === c.database;
}

function isDefaultSchema(c, db, s) {
  return Boolean(c && driverDef(c.type).supportsSchemas && isDefaultDb(c, db) && c.schema && s === c.schema);
}

async function setDefaultTarget(c, db, schema) {
  const payload = { database: db };
  if (schema !== undefined) payload.schema = schema;
  const r = await api.setConnectionDefault(c.id, payload);
  if (!r?.ok) {
    const err = r?.error || 'Failed to save default';
    setStatus(err, 'err');
    notify(err, 'err');
    return;
  }
  c.database = r.connection.database;
  if (schema !== undefined) c.schema = r.connection.schema;
  setActive(c.id, db, schema !== undefined ? schema : S.activeSchema);
  renderTree();
  const label = schema ? `${db}.${schema}` : db;
  setStatus(`Default set to ${label}`, 'ok');
  notify(`Default set to ${label}`, 'ok');
}

function renderDb(c, db) {
  const dk = `db:${c.id}:${db}`;
  const def = driverDef(c.type);
  const isDef = isDefaultDb(c, db);
  const canSetDef = !def.isFileBased;
  row(1, {
    key: dk, icon: svg('database', 'h-4 w-4 text-sky-500'), label: db, sub: isDef ? 'default' : '',
    active: S.activeConn === c.id && S.activeDb === db,
    actions: canSetDef && !isDef ? `<span class="actions"><span data-a="def" title="Set as default database">${svg('star', 'h-3 w-3')}</span></span>` : '',
    onClick: (e) => {
      if (e.target.closest('[data-a="def"]')) return setDefaultTarget(c, db);
      setActive(c.id, db);
      toggle(dk, loadSchemas(c.id, db));
    },
    onContextMenu: (e) => {
      e.preventDefault(); e.stopPropagation();
      const items = [];
      if (canSetDef) {
        items.push({ label: isDef ? 'Default Database ✓' : 'Set as Default Database', icon: 'star', onClick: () => setDefaultTarget(c, db) });
      }
      items.push(
        { label: 'New Console Here', icon: 'code', onClick: () => { setActive(c.id, db, null); newTab(); } },
        '-',
        { label: 'Refresh', icon: 'refresh', onClick: () => { S.cache.delete(dk); S.expanded.add(dk); load(dk, loadSchemas(c.id, db)); } }
      );
      showContextMenu(e.clientX, e.clientY, items);
    },
  });
  if (!S.expanded.has(dk)) return;
  const r = result(dk, 2); if (!r) return;
  r.items.forEach((s) => renderSchema(c, db, s));
}

function renderSchema(c, db, s) {
  const sk = `sc:${c.id}:${db}:${s}`;
  const supportsSchemas = Boolean(driverDef(c.type).supportsSchemas);
  const isDef = isDefaultSchema(c, db, s);
  row(2, {
    key: sk, icon: svg('folder', 'h-4 w-4 text-amber-500'), label: s, sub: isDef ? 'default' : '',
    active: S.activeConn === c.id && S.activeDb === db && S.activeSchema === s,
    actions: supportsSchemas && !isDef ? `<span class="actions"><span data-a="def" title="Set as default schema">${svg('star', 'h-3 w-3')}</span></span>` : '',
    onClick: (e) => {
      if (e.target.closest('[data-a="def"]')) return setDefaultTarget(c, db, s);
      setActive(c.id, db, s);
      toggle(sk, loadObjects(c.id, db, s));
    },
    onContextMenu: (e) => {
      e.preventDefault(); e.stopPropagation();
      const items = [];
      if (supportsSchemas) {
        items.push({ label: isDef ? 'Default Schema ✓' : 'Set as Default Schema', icon: 'star', onClick: () => setDefaultTarget(c, db, s) });
      }
      items.push(
        { label: 'New Console Here', icon: 'code', onClick: () => { setActive(c.id, db, s); newTab(); } },
        '-',
        { label: 'Refresh', icon: 'refresh', onClick: () => { S.cache.delete(sk); S.expanded.add(sk); load(sk, loadObjects(c.id, db, s)); } }
      );
      showContextMenu(e.clientX, e.clientY, items);
    },
  });
  if (!S.expanded.has(sk)) return;
  const r = result(sk, 3); if (!r) return;
  const q = (S.treeFilter || '').trim().toLowerCase();
  for (const [title, prop, icon, color] of GROUPS) {
    const allItems = r[prop] || [];
    const items = q ? allItems.filter((n) => n.toLowerCase().includes(q)) : allItems;
    if (!items.length) continue;
    const gk = `g:${sk}:${prop}`;
    row(3, { key: gk, icon: svg(icon, `h-4 w-4 ${color}`), label: title, sub: String(items.length), onClick: () => localToggle(gk) });
    if (!S.expanded.has(gk) && !q) continue;
    const objKind = prop === 'views' ? 'VIEW' : prop === 'matviews' ? 'MATERIALIZED VIEW' : 'TABLE';
    items.forEach((name) => (prop === 'tables' || prop === 'views' || prop === 'matviews')
      ? renderTable(c, db, s, name, svg(icon, `h-3.5 w-3.5 ${color}`), objKind) : row(4, { icon: svg(icon, `h-3.5 w-3.5 ${color}`), label: name }));
  }
}

// ---------- Context menu (DataGrip-style) ----------
function hideContextMenu() {
  const m = $('#ctx-menu');
  if (m) { m.classList.add('hidden'); m.innerHTML = ''; }
}
document.addEventListener('click', (e) => { if (!e.target.closest('#ctx-menu')) hideContextMenu(); });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape') hideContextMenu(); });
window.addEventListener('blur', hideContextMenu);

function showContextMenu(x, y, items) {
  const m = $('#ctx-menu');
  m.innerHTML = '';
  items.forEach((item) => {
    if (item === '-') {
      const sep = document.createElement('div');
      sep.className = 'ctx-sep';
      m.append(sep);
      return;
    }
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'ctx-item';
    btn.innerHTML = `${item.icon ? svg(item.icon, 'h-3.5 w-3.5 text-muted') : ''}<span class="flex-1 truncate">${esc(item.label)}</span>` +
      (item.shortcut ? `<span class="text-[10px] text-muted">${esc(item.shortcut)}</span>` : '');
    btn.onclick = () => { hideContextMenu(); item.onClick(); };
    m.append(btn);
  });
  m.classList.remove('hidden');
  const rect = m.getBoundingClientRect();
  const left = Math.min(x, window.innerWidth - rect.width - 8);
  const top = Math.min(y, window.innerHeight - rect.height - 8);
  m.style.left = Math.max(8, left) + 'px';
  m.style.top = Math.max(8, top) + 'px';
}

function renderTable(c, db, s, name, icon, objKind = 'TABLE') {
  const tk = `t:${c.id}:${db}:${s}:${name}`;
  row(4, {
    key: tk, icon, label: name,
    actions: `<span class="actions"><span data-a="data" title="View Data (Double-click)">${svg('grid', 'h-3 w-3')}</span></span>`,
    onClick: (e) => {
      if (e.target.closest('[data-a="data"]')) return openTableData(c.id, db, s, name);
      setActive(c.id, db, s);
      toggle(tk, loadMeta(c.id, db, s, name));
    },
    onDbl: () => openTableData(c.id, db, s, name),
    onContextMenu: (e) => {
      e.preventDefault();
      e.stopPropagation();
      setActive(c.id, db, s);
      showContextMenu(e.clientX, e.clientY, [
        { label: 'View Data', icon: 'grid', shortcut: '2×Click', onClick: () => openTableData(c.id, db, s, name) },
        { label: 'Open SELECT in Console', icon: 'code', onClick: () => openTableInConsole(c.id, db, s, name) },
        '-',
        { label: 'Copy Name', icon: 'copy', onClick: () => { navigator.clipboard.writeText(name); setStatus(`Copied "${name}"`, 'ok'); } },
        {
          label: 'Copy Qualified Name', icon: 'copy', onClick: async () => {
            const info = await api.tableQuery(c.type || 'postgres', db, s, name, {});
            const q = info?.qualifiedName || name;
            navigator.clipboard.writeText(q);
            setStatus(`Copied ${q}`, 'ok');
          },
        },
        {
          label: 'Copy CREATE DDL', icon: 'code', onClick: async () => {
            const r = await api.tableDdl(c.id, db, s, name);
            if (!r.ok) return setStatus(r.error, 'err');
            navigator.clipboard.writeText(r.ddl);
            setStatus(`Copied CREATE DDL for "${name}"`, 'ok');
          },
        },
        '-',
        {
          label: 'Refresh Metadata', icon: 'refresh', onClick: () => {
            S.cache.delete(tk);
            S.expanded.add(tk);
            load(tk, loadMeta(c.id, db, s, name));
          },
        },
        ...(objKind === 'TABLE' ? [{
          label: 'Truncate Table…', icon: 'trash', onClick: async () => {
            if (!confirm(`TRUNCATE "${name}"? This will permanently delete ALL rows in this table.`)) return;
            const r = await api.truncateTable(c.id, db, s, name);
            if (!r.ok) return setStatus(r.error, 'err');
            setStatus(`Truncated "${name}"`, 'ok');
          },
        }] : []),
        {
          label: `Drop ${objKind === 'TABLE' ? 'Table' : 'View'}…`, icon: 'trash', onClick: async () => {
            if (!confirm(`DROP ${objKind} "${name}"? This cannot be undone.`)) return;
            const r = await api.dropTable(c.id, db, s, name, objKind);
            if (!r.ok) return setStatus(r.error, 'err');
            S.cache.delete(`sc:${c.id}:${db}:${s}`);
            await load(`sc:${c.id}:${db}:${s}`, loadObjects(c.id, db, s));
            setStatus(`Dropped ${objKind} "${name}"`, 'ok');
          },
        },
      ]);
    },
  });
  if (!S.expanded.has(tk)) return;
  const r = result(tk, 5); if (!r) return;
  const sub = (id, icon, title, items, fn) => {
    if (!items.length) return;
    const k = `${tk}|${id}`;
    row(5, { key: k, icon, label: title, sub: String(items.length), onClick: () => localToggle(k) });
    if (S.expanded.has(k)) items.forEach(fn);
  };
  const mi = (n, c2) => svg(n, `h-3.5 w-3.5 ${c2}`);
  sub('columns', mi('cols', 'text-muted'), 'Columns', r.columns, (x) =>
    row(6, { icon: x.pk ? mi('key', 'text-amber-500') : mi('dot', 'text-muted/60'), label: x.name, sub: x.type + (x.nullable ? '' : ' · not null') }));
  sub('keys', mi('key', 'text-amber-500'), 'Keys', r.constraints.filter((x) => x.type === 'p' || x.type === 'u'), (x) => row(6, { icon: mi('key', 'text-amber-500'), label: x.name, sub: x.def, title: x.def }));
  sub('fks', mi('link', 'text-sky-500'), 'Foreign keys', r.constraints.filter((x) => x.type === 'f'), (x) => row(6, { icon: mi('link', 'text-sky-500'), label: x.name, sub: x.def, title: x.def }));
  sub('idx', mi('zap', 'text-teal-500'), 'Indexes', r.indexes, (x) => row(6, { icon: mi('zap', 'text-teal-500'), label: x.name, title: x.def }));
}

$('#btn-refresh').onclick = refreshAll;

// ---------- Connection dialog (10 most used databases + drivers) ----------
let editing = null;
let editingConn = null;
let copyFromId = null;
let selectedDbType = 'postgres';

function setDlgPane(pane) {
  $('#pane-general').classList.toggle('hidden', pane !== 'general');
  $('#pane-ssh').classList.toggle('hidden', pane !== 'ssh');
  $('#pane-driver').classList.toggle('hidden', pane !== 'driver');
  document.querySelectorAll('#dlg-tabs .dlg-tab').forEach((b) => b.classList.toggle('on', b.dataset.pane === pane));
}

function syncSshFieldsUI() {
  const on = $('#f-sshEnabled').checked;
  const auth = $('#f-sshAuthType').value;
  $('#ssh-fields').classList.toggle('opacity-45', !on);
  $('#ssh-fields').querySelectorAll('input, select, button').forEach((el) => { el.disabled = !on; });
  $('#wrap-ssh-key').classList.toggle('hidden', auth !== 'key');
  $('#wrap-ssh-passphrase').classList.toggle('hidden', auth !== 'key');
  $('#wrap-ssh-password').classList.toggle('hidden', auth !== 'password');
}
$('#f-sshEnabled').onchange = syncSshFieldsUI;
$('#f-sshAuthType').onchange = syncSshFieldsUI;
$('#btn-pick-ssh-key').onclick = async () => {
  const p = await api.pickSshKey();
  if (p) $('#f-sshKeyPath').value = p;
};

function renderDbList(filter = '') {
  const q = filter.trim().toLowerCase();
  const items = S.drivers.filter((d) =>
    !q || d.name.toLowerCase().includes(q) || d.category.toLowerCase().includes(q) ||
    d.driverPackage.toLowerCase().includes(q) || d.driverName.toLowerCase().includes(q)
  );
  $('#db-count').textContent = String(items.length);
  const box = $('#db-list');
  box.innerHTML = '';
  if (!items.length) {
    box.innerHTML = `<div class="px-3 py-6 text-center text-xs text-muted">No matching databases</div>`;
    return;
  }
  items.forEach((d) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'db-item' + (d.id === selectedDbType ? ' on' : '');
    const statusDot = d.installed
      ? `<span class="h-2 w-2 flex-none rounded-full bg-ok" title="Driver installed (${esc(d.installedVersion || 'installed')})"></span>`
      : `<span class="h-2 w-2 flex-none rounded-full bg-amber-400/80" title="Driver not installed (${esc(d.driverPackage)})"></span>`;
    btn.innerHTML = `
      <span class="db-badge h-7 w-7 text-[10px]" style="background:${d.accent}">${esc(d.shortName)}</span>
      <span class="min-w-0 flex-1">
        <span class="block truncate text-xs font-semibold leading-tight text-ink">${esc(d.name)}</span>
        <span class="block truncate font-mono text-[10px] text-muted">${esc(d.driverPackage)}</span>
      </span>
      ${statusDot}
    `;
    btn.onclick = () => {
      if (d.id === selectedDbType) return;
      selectDbType(d.id, null);
    };
    box.append(btn);
  });
}

function selectDbType(type, conn) {
  selectedDbType = type;
  const d = driverDef(type);
  const f = d.fields || {};

  // Header badge & subtitle
  const badge = $('#dlg-badge');
  badge.textContent = d.shortName;
  badge.style.background = d.accent;
  $('#dlg-subtitle').textContent = `${d.name} · ${d.category}`;
  $('#f-url').placeholder = d.urlPlaceholder || '';

  // Toggle fields based on database type
  const show = (id, visible) => $('#wrap-' + id).classList.toggle('hidden', !visible);
  show('file', Boolean(f.filePath));
  show('host', Boolean(f.host));
  show('port', Boolean(f.port));
  show('warehouse', Boolean(f.warehouse));
  show('database', Boolean(f.database));
  show('schema', Boolean(f.schema));
  show('user', Boolean(f.user));
  show('password', Boolean(f.password));
  show('password-mode', Boolean(f.password));
  $('#sec-status').classList.toggle('hidden', !f.password);
  show('ssl', Boolean(f.ssl));

  // Update dynamic labels & placeholders
  const setMeta = (key, inputId) => {
    if (!f[key]) return;
    if (f[key].label && $('#lbl-' + key)) $('#lbl-' + key).textContent = f[key].label;
    if (f[key].placeholder !== undefined && $('#f-' + (inputId || key))) $('#f-' + (inputId || key)).placeholder = f[key].placeholder;
  };
  setMeta('filePath', 'filePath');
  if (f.filePath?.label) $('#lbl-file').textContent = f.filePath.label;
  setMeta('host'); setMeta('port'); setMeta('warehouse'); setMeta('database'); setMeta('schema'); setMeta('user');
  if (f.ssl?.label) $('#lbl-ssl').textContent = 'SSL / TLS Mode';

  // Populate values from existing connection or DB defaults
  const set = (k, v) => ($('#f-' + k).value = v ?? '');
  const defaultMode = S.security?.secure === false ? 'session' : 'keychain';
  if (conn) {
    set('name', conn.name);
    set('filePath', conn.filePath ?? conn.database ?? '');
    set('host', conn.host ?? 'localhost');
    set('port', conn.port ?? d.defaultPort ?? '');
    set('warehouse', conn.warehouse ?? '');
    set('database', conn.database ?? d.defaultDatabase ?? '');
    set('schema', conn.schema ?? '');
    set('user', conn.user ?? d.defaultUser ?? '');
    set('password', '');
    set('passwordMode', conn.passwordMode || defaultMode);
    set('sslMode', conn.sslMode || (conn.ssl ? 'verify-full' : 'disable'));
    set('sslCaPath', conn.sslCaPath || '');
    set('sslCertPath', conn.sslCertPath || '');
    set('sslKeyPath', conn.sslKeyPath || '');
    $('#f-readOnly').checked = Boolean(conn.readOnly);
    set('environment', conn.environment || '');
    $('#f-color').value = conn.color || QDFeatures.ENV_PRESETS[conn.environment]?.color || '#4f46e5';
    $('#f-color').dataset.custom = conn.color ? '1' : '';
    $('#f-sshEnabled').checked = Boolean(conn.sshEnabled);
    set('sshHost', conn.sshHost || '');
    set('sshPort', conn.sshPort || '22');
    set('sshUser', conn.sshUser || '');
    set('sshAuthType', conn.sshAuthType || 'key');
    set('sshKeyPath', conn.sshKeyPath || '');
    set('sshPassphrase', '');
    set('sshPassword', '');
  } else {
    set('filePath', '');
    set('host', d.id === 'snowflake' ? '' : 'localhost');
    set('port', d.defaultPort ?? '');
    set('warehouse', '');
    set('database', d.defaultDatabase ?? '');
    set('schema', d.id === 'snowflake' ? 'PUBLIC' : '');
    set('user', d.defaultUser ?? '');
    set('password', '');
    set('passwordMode', defaultMode);
    set('sslMode', 'disable');
    set('sslCaPath', '');
    set('sslCertPath', '');
    set('sslKeyPath', '');
    $('#f-readOnly').checked = false;
    set('environment', '');
    $('#f-color').value = '#4f46e5';
    $('#f-color').dataset.custom = '';
    $('#f-sshEnabled').checked = false;
    set('sshHost', '');
    set('sshPort', '22');
    set('sshUser', '');
    set('sshAuthType', 'key');
    set('sshKeyPath', '');
    set('sshPassphrase', '');
    set('sshPassword', '');
  }
  syncPasswordModeUI();
  syncSslModeUI();
  syncSshFieldsUI();

  // Populate Driver strip & Driver tab
  const pillCls = 'drv-pill ' + (d.installed ? 'ok' : 'warn');
  const pillTxt = d.installed ? `Installed${d.installedVersion ? ' · v' + d.installedVersion : ''}` : 'Not installed';
  $('#drv-strip-name').textContent = d.driverName;
  $('#drv-strip-pkg').textContent = d.driverPackage;
  $('#drv-strip-status').className = pillCls;
  $('#drv-strip-status').textContent = pillTxt;

  $('#drv-name').textContent = d.driverName;
  $('#drv-pkg').textContent = d.driverPackage;
  $('#drv-version').textContent = d.installed && d.installedVersion ? `v${d.installedVersion}` : 'Package not found in node_modules';
  $('#drv-status').className = pillCls;
  $('#drv-status').textContent = d.installed ? 'Installed' : 'Not installed';
  $('#drv-port').textContent = d.defaultPort ? String(d.defaultPort) : 'N/A (File / Embedded)';
  $('#drv-schemes').textContent = (d.urlSchemes || []).map((s) => `${s}://`).join(', ');
  $('#drv-category').textContent = d.category;
  $('#drv-dialect').textContent = (d.dialect || 'sql').toUpperCase();
  $('#drv-install').textContent = d.installCmd;
  $('#drv-caps').innerHTML = (d.capabilities || []).map((cap) => `<span class="drv-cap">${esc(cap)}</span>`).join('');

  $('#dlg-msg').textContent = '';
  renderDbList($('#db-search').value);
}

function syncPasswordModeUI() {
  const mode = $('#f-passwordMode').value;
  const pwInput = $('#f-password');
  const secBox = $('#sec-status');
  const secTxt = $('#sec-status-text');
  const sec = S.security;

  if (mode === 'ask') {
    pwInput.value = '';
    pwInput.disabled = true;
    pwInput.placeholder = 'Prompted each time you connect';
  } else {
    pwInput.disabled = false;
    pwInput.placeholder = editingConn?.hasPassword
      ? (copyFromId ? '(copied from original — leave blank to keep)' : '(saved — leave blank to keep current)')
      : 'Enter password';
  }

  if (mode === 'keychain') {
    if (sec?.secure) {
      secBox.className = 'col-span-2 flex items-center gap-2 rounded-lg border border-line bg-bg/70 px-3 py-2 text-[11px] text-muted';
      secTxt.textContent = `Protected by ${sec.label} · ${sec.cipher} (never stored in connections.json)`;
    } else {
      secBox.className = 'col-span-2 flex items-center gap-2 rounded-lg border border-err/30 bg-err/10 px-3 py-2 text-[11px] text-err';
      secTxt.textContent = sec?.reason || 'OS Keychain unavailable — switch to "This session only" or "Ask every time".';
    }
  } else if (mode === 'session') {
    secBox.className = 'col-span-2 flex items-center gap-2 rounded-lg border border-line bg-bg/70 px-3 py-2 text-[11px] text-muted';
    secTxt.textContent = 'Kept in main-process memory only — never written to disk; cleared on exit.';
  } else {
    secBox.className = 'col-span-2 flex items-center gap-2 rounded-lg border border-line bg-bg/70 px-3 py-2 text-[11px] text-muted';
    secTxt.textContent = 'Maximum security — password is never saved to disk or memory.';
  }
}

async function openDialog(c, opts = {}) {
  await Promise.all([loadDrivers(), loadSecurityStatus()]);
  const isCopy = Boolean(opts.copy && c);
  editing = isCopy ? uid() : (c ? c.id : uid());
  editingConn = c || null;
  copyFromId = isCopy ? c.id : null;
  $('#dlg-title').textContent = isCopy ? 'Copy & edit connection' : (c ? 'Edit connection' : 'New connection');
  $('#dlg-save-copy').classList.toggle('hidden', !c || isCopy);
  $('#db-search').value = '';
  $('#f-url').value = '';
  setDlgPane('general');
  selectDbType(c?.type || 'postgres', c || null);
  if (isCopy) {
    $('#f-name').value = `${c.name || c.database || driverDef(c.type).name} (Copy)`;
  } else if (!c) {
    $('#f-name').value = '';
  }
  $('#conn-dialog').showModal();
}

const formConn = (overrides = {}) => {
  const d = driverDef(selectedDbType);
  const env = $('#f-environment').value;
  const color = $('#f-color').dataset.custom === '1' ? $('#f-color').value : '';
  const readOnly = $('#f-readOnly').checked;
  const srcSecretsId = overrides.copySecretsFromId !== undefined ? overrides.copySecretsFromId : (copyFromId || undefined);
  const base = {
    id: overrides.id || editing,
    type: selectedDbType,
    name: overrides.name !== undefined ? overrides.name : $('#f-name').value.trim(),
    environment: env,
    color,
    readOnly,
    ...(srcSecretsId ? { copySecretsFromId: srcSecretsId } : {}),
  };
  if (d.isFileBased) {
    const fp = $('#f-filePath').value.trim() || ':memory:';
    return { ...base, filePath: fp, database: fp };
  }
  const sslMode = $('#f-sslMode').value || 'disable';
  return {
    ...base,
    host: $('#f-host').value.trim(),
    port: $('#f-port').value.trim(),
    warehouse: $('#f-warehouse').value.trim(),
    database: $('#f-database').value.trim(),
    schema: $('#f-schema').value.trim(),
    user: $('#f-user').value.trim(),
    password: $('#f-password').value,
    passwordMode: $('#f-passwordMode').value,
    ssl: sslMode !== 'disable',
    sslMode,
    sslCaPath: $('#f-sslCaPath').value.trim(),
    sslCertPath: $('#f-sslCertPath').value.trim(),
    sslKeyPath: $('#f-sslKeyPath').value.trim(),
    sshEnabled: $('#f-sshEnabled').checked,
    sshHost: $('#f-sshHost').value.trim(),
    sshPort: $('#f-sshPort').value.trim() || '22',
    sshUser: $('#f-sshUser').value.trim(),
    sshAuthType: $('#f-sshAuthType').value,
    sshKeyPath: $('#f-sshKeyPath').value.trim(),
    sshPassphrase: $('#f-sshPassphrase').value,
    sshPassword: $('#f-sshPassword').value,
  };
};

$('#f-environment').onchange = (e) => {
  const preset = QDFeatures.ENV_PRESETS[e.target.value];
  if (preset && $('#f-color').dataset.custom !== '1') $('#f-color').value = preset.color;
};
$('#f-color').oninput = () => { $('#f-color').dataset.custom = '1'; };
$('#btn-clear-color').onclick = () => {
  $('#f-color').dataset.custom = '';
  const preset = QDFeatures.ENV_PRESETS[$('#f-environment').value];
  $('#f-color').value = preset ? preset.color : '#4f46e5';
};

function syncSslModeUI() {
  const hasSsl = Boolean(driverDef(selectedDbType)?.fields?.ssl);
  const mode = $('#f-sslMode').value || 'disable';
  $('#wrap-ssl-certs').classList.toggle('hidden', !hasSsl || mode === 'disable');
  const hint = $('#ssl-mode-hint');
  if (mode === 'require') {
    hint.textContent = '⚠ Skips certificate validation (use only for self-signed dev servers)';
    hint.className = 'text-[10px] text-amber-500';
  } else if (mode === 'verify-ca') {
    hint.textContent = 'Validates certificate chain against CA';
    hint.className = 'text-[10px] text-ok';
  } else if (mode === 'verify-full') {
    hint.textContent = 'Strict CA + hostname verification';
    hint.className = 'text-[10px] text-ok';
  } else {
    hint.textContent = '';
  }
}

$('#f-sslMode').onchange = syncSslModeUI;
$('#btn-pick-ssl-ca').onclick = async () => {
  const p = await api.pickCertFile('Select Root CA Certificate');
  if (p) $('#f-sslCaPath').value = p;
};
$('#btn-pick-ssl-cert').onclick = async () => {
  const p = await api.pickCertFile('Select Client Certificate (mTLS)');
  if (p) $('#f-sslCertPath').value = p;
};
$('#btn-pick-ssl-key').onclick = async () => {
  const p = await api.pickCertFile('Select Client Private Key (mTLS)');
  if (p) $('#f-sslKeyPath').value = p;
};

$('#f-passwordMode').onchange = syncPasswordModeUI;

$('#db-search').oninput = (e) => renderDbList(e.target.value);
document.querySelectorAll('#dlg-tabs .dlg-tab').forEach((b) => (b.onclick = () => setDlgPane(b.dataset.pane)));
$('#btn-view-driver').onclick = () => setDlgPane('driver');
$('#btn-pick-file').onclick = async () => {
  const filePath = await api.pickFile();
  if (filePath) {
    $('#f-filePath').value = filePath;
    if (!$('#f-name').value) $('#f-name').value = filePath.split(/[\\/]/).pop();
  }
};
$('#btn-copy-install').onclick = async () => {
  const cmd = $('#drv-install').textContent;
  await navigator.clipboard.writeText(cmd);
  const btn = $('#btn-copy-install');
  btn.textContent = 'Copied!';
  setTimeout(() => (btn.textContent = 'Copy'), 1500);
};

$('#f-url').oninput = (e) => {
  const v = e.target.value.trim();
  const schemeMatch = v.match(/^([a-z0-9+.-]+):\/\//i);
  if (!schemeMatch) return;
  const scheme = schemeMatch[1].toLowerCase();
  const matchedDriver = S.drivers.find((d) => (d.urlSchemes || []).includes(scheme));
  if (matchedDriver && !editingConn && matchedDriver.id !== selectedDbType) {
    selectDbType(matchedDriver.id, null);
  }
  const d = driverDef(selectedDbType);
  if (d.isFileBased) {
    const filePath = decodeURIComponent(v.replace(/^[a-z0-9+.-]+:\/\//i, ''));
    if (filePath) {
      $('#f-filePath').value = filePath;
      if (!$('#f-name').value) $('#f-name').value = filePath.split(/[\\/]/).pop();
    }
    return;
  }
  try {
    const u = new URL(v.replace(/^[a-z0-9+.-]+:/i, 'http:'));
    const set = (k, x) => x && ($('#f-' + k).value = x);
    set('host', decodeURIComponent(u.hostname));
    set('port', u.port || (d.defaultPort ? String(d.defaultPort) : ''));
    const dbName = decodeURIComponent(u.pathname.replace(/^\//, ''));
    set('database', dbName);
    set('user', decodeURIComponent(u.username));
    set('password', decodeURIComponent(u.password));
    if (u.searchParams.get('warehouse')) set('warehouse', u.searchParams.get('warehouse'));
    if (u.searchParams.get('schema')) set('schema', u.searchParams.get('schema'));
    const sslParam = (u.searchParams.get('sslmode') || u.searchParams.get('tls') || u.searchParams.get('ssl') || '').toLowerCase();
    let parsedSslMode = 'disable';
    if (['disable', 'require', 'verify-ca', 'verify-full'].includes(sslParam)) {
      parsedSslMode = sslParam;
    } else if (scheme === 'rediss' || scheme === 'https' || scheme === 'mongodb+srv' || (sslParam && sslParam !== 'false' && sslParam !== '0')) {
      parsedSslMode = 'verify-full';
    }
    $('#f-sslMode').value = parsedSslMode;
    syncSslModeUI();
    if (!$('#f-name').value) $('#f-name').value = (dbName || d.name) + '@' + u.hostname;
  } catch {}
};

function closeConnDialog() {
  copyFromId = null;
  $('#f-url').value = '';
  $('#f-password').value = '';
  $('#f-sshPassword').value = '';
  $('#f-sshPassphrase').value = '';
  $('#conn-dialog').close();
}

$('#btn-copy-conn-url').onclick = async () => {
  const url = buildConnectionUrl(formConn());
  await navigator.clipboard.writeText(url);
  const btn = $('#btn-copy-conn-url');
  const orig = btn.innerHTML;
  btn.textContent = 'Copied!';
  setTimeout(() => (btn.innerHTML = orig), 1500);
};

$('#btn-new-conn').onclick = () => openDialog();
$('#dlg-cancel').onclick = closeConnDialog;
$('#dlg-test').onclick = async () => {
  const msg = $('#dlg-msg'); msg.className = 'mb-2 min-h-[18px] text-xs text-muted'; msg.textContent = 'Testing…';
  const r = await api.testConnection(formConn());
  msg.className = 'mb-2 min-h-[18px] text-xs ' + (r.ok ? 'text-ok' : 'text-err');
  msg.textContent = r.ok ? 'Connection succeeded' : r.error;
};

function connectionTransportChanged(prev, next) {
  if (!prev) return false;
  const keys = ['type', 'host', 'port', 'database', 'warehouse', 'filePath', 'user', 'sslMode', 'sslCaPath', 'sslCertPath', 'sslKeyPath', 'readOnly', 'sshEnabled', 'sshHost', 'sshPort', 'sshUser', 'sshAuthType', 'sshKeyPath'];
  if (next.password || next.sshPassword || next.sshPassphrase) return true;
  return keys.some((k) => String(prev[k] ?? '') !== String(next[k] ?? ''));
}

$('#dlg-save-copy').onclick = async () => {
  const msg = $('#dlg-msg');
  const rawName = $('#f-name').value.trim() || $('#f-database').value.trim() || driverDef(selectedDbType).name;
  const copyName = (editingConn && rawName === editingConn.name) ? `${rawName} (Copy)` : rawName;
  const c = formConn({ id: uid(), name: copyName, copySecretsFromId: editingConn?.id || undefined });
  const r = await api.saveConnection(c);
  if (r && r.ok === false) {
    msg.className = 'mb-2 min-h-[18px] text-xs text-err';
    msg.textContent = r.error || 'Failed to save copy';
    return;
  }
  closeConnDialog();
  await loadConnections();
  setStatus(`Saved copy "${c.name}"`, 'ok');
  notify(`Saved copy "${c.name}"`, 'ok');
};

$('#dlg-save').onclick = async () => {
  const msg = $('#dlg-msg');
  const c = formConn();
  if (!c.name) c.name = c.database || driverDef(c.type).name;
  const prevConn = !copyFromId ? editingConn : null;
  const wasConnected = Boolean(prevConn && S.connected.has(c.id));
  const needsReconnect = wasConnected && connectionTransportChanged(prevConn, c);
  const r = await api.saveConnection(c);
  if (r && r.ok === false) {
    msg.className = 'mb-2 min-h-[18px] text-xs text-err';
    msg.textContent = r.error || 'Failed to save connection';
    return;
  }
  closeConnDialog();
  await loadConnections();
  if (needsReconnect) {
    dropCache(c.id);
    await connect(c.id);
    notify(`Updated & reconnected "${c.name}"`, 'ok');
  } else {
    setStatus(`Saved "${c.name}"`, 'ok');
    notify(`Saved connection "${c.name}"`, 'ok');
  }
};

// ---------- Tabs (SQL Console + DataGrip-style Data Grid + Auto-Save) ----------
let saveTabsTimer = null;
function scheduleSaveTabs() {
  clearTimeout(saveTabsTimer);
  saveTabsTimer = setTimeout(() => {
    const consoleTabs = S.tabs.filter((t) => t.kind === 'console');
    const activeIdx = Math.max(0, consoleTabs.findIndex((t) => t.id === S.activeTab));
    api.saveTabs({
      tabs: consoleTabs.map((t) => ({
        title: t.title,
        sql: t.model ? t.model.getValue() : '',
        filePath: t.filePath || null,
        savedConsoleId: t.savedConsoleId || null,
        connId: t.connId,
        db: t.db,
        schema: t.schema,
      })),
      activeIndex: activeIdx,
    });
  }, 500);
}

async function restoreSavedTabs() {
  const saved = await api.loadTabs().catch(() => null);
  if (saved?.tabs?.length) {
    saved.tabs.forEach((t) => {
      const tab = newTab(t.sql || '', false, true);
      if (tab) {
        tab.title = t.title || tab.title;
        tab.filePath = t.filePath || null;
        tab.savedConsoleId = t.savedConsoleId || null;
        tab.connId = t.connId || null;
        tab.db = t.db || null;
        tab.schema = t.schema || null;
      }
    });
    const pick = S.tabs[Math.min(saved.activeIndex || 0, S.tabs.length - 1)];
    if (pick) activateTab(pick.id);
    renderTabs();
  } else {
    newTab();
  }
}

function nextConsoleTitle() {
  const used = new Set(S.tabs.filter((t) => t.kind === 'console').map((t) => t.title));
  if (!used.has('console')) return 'console';
  let n = 1;
  while (used.has(`console (${n})`)) n++;
  return `console (${n})`;
}

function newTab(sql = '', run = false, skipSave = false) {
  if (!S.monaco) return;
  const tab = {
    id: uid(), kind: 'console', title: nextConsoleTitle(), filePath: null, savedConsoleId: null,
    model: S.monaco.editor.createModel(sql, 'sql'),
    result: null, queryId: null, connId: S.activeConn, db: S.activeDb, schema: S.activeSchema,
  };
  S.tabs.push(tab); activateTab(tab.id);
  if (!skipSave) scheduleSaveTabs();
  if (run) runQuery(false);
  return tab;
}

function makeEmptyStaged() {
  return { updates: new Map(), inserts: [], deletes: new Set() };
}

function pendingCount(tab) {
  if (!tab?.staged) return 0;
  return tab.staged.updates.size + tab.staged.inserts.length + tab.staged.deletes.size;
}

function isTabEditable(tab) {
  if (!tab || tab.kind !== 'data') return false;
  if (tab.type === 'mongodb' || tab.type === 'redis') return false;
  const conn = S.conns.find((c) => c.id === tab.connId);
  return !conn?.readOnly;
}

function syncPendingBar(tab) {
  const bar = $('#pending-bar');
  const n = tab?.kind === 'data' ? pendingCount(tab) : 0;
  bar.classList.toggle('hidden', n === 0);
  bar.classList.toggle('flex', n > 0);
  if (n > 0) {
    $('#pending-count').textContent = `${n} pending change${n === 1 ? '' : 's'} (staged locally)`;
  }
}

function syncTxControls(tab) {
  const inTx = Boolean(tab?.kind === 'console' && tab?.txActive);
  $('#btn-tx-begin').classList.toggle('hidden', inTx);
  $('#tx-active-controls').classList.toggle('hidden', !inTx);
  $('#tx-active-controls').classList.toggle('inline-flex', inTx);
  if (inTx) {
    $('#tx-badge').textContent = `IN TX (${tab.txCount || 0})`;
  }
}

function syncDataToolbar(tab) {
  const isData = tab?.kind === 'data';
  $('#toolbar').classList.toggle('hidden', isData);
  $('#editor').classList.toggle('hidden', isData);
  $('#splitter-h').classList.toggle('hidden', isData);
  $('#data-toolbar').classList.toggle('hidden', !isData);
  $('#data-toolbar').classList.toggle('flex', isData);
  if (!isData) {
    $('#filter-builder-bar').classList.add('hidden');
    $('#filter-builder-bar').classList.remove('flex');
  }
  syncTxControls(tab);
  syncPendingBar(tab);
  if (!isData) return;

  $('#dt-label').textContent = tab.result?.qualifiedName || tab.table;
  $('#dt-label').title = `${tab.db || ''}${tab.schema ? '.' + tab.schema : ''}.${tab.table}`;

  const prefixEl = $('#dt-filter-prefix');
  const inputEl = $('#dt-filter');
  if (tab.type === 'mongodb') {
    prefixEl.textContent = 'JSON';
    inputEl.placeholder = '{"status":"active"} (Enter to apply)';
  } else if (tab.type === 'redis') {
    prefixEl.textContent = 'FIND';
    inputEl.placeholder = 'Filter entries (Enter to apply)';
  } else {
    prefixEl.textContent = 'WHERE';
    inputEl.placeholder = 'e.g. id > 10 AND active = true (Enter to apply)';
  }
  if (document.activeElement !== inputEl) inputEl.value = tab.filter || '';
  $('#dt-filter-clear').classList.toggle('hidden', !tab.filter);
  $('#dt-limit').value = String(tab.limit || 200);

  const editable = isTabEditable(tab);
  $('#dt-add-row').disabled = !editable || tab.loading;
  $('#dt-dup-row').disabled = !editable || tab.loading;
  $('#dt-del-row').disabled = !editable || tab.loading;

  const r = tab.result;
  const count = r?.ok ? r.rows.length : 0;
  const start = count ? tab.offset + 1 : 0;
  const end = count ? tab.offset + count : 0;
  $('#dt-range').textContent = tab.loading ? 'Loading…' : count ? `${start}–${end}${r.hasMore ? '+' : ''}` : '0 rows';
  $('#dt-prev').disabled = tab.loading || tab.offset <= 0;
  $('#dt-next').disabled = tab.loading || !r?.ok || !r.hasMore;
  $('#dt-refresh').disabled = tab.loading;
  $('#sel-export-data').disabled = !(r?.ok && r.columns?.length);
}

function activateTab(id) {
  S.activeTab = id; const t = S.tabs.find((x) => x.id === id); if (!t) return;
  S.selectedCells = []; S.selectedRowIdx = null;
  updateCalcBar();
  syncDataToolbar(t);
  if (t.kind !== 'data' && S.editor && t.model) { S.editor.setModel(t.model); S.editor.focus(); }
  if (t.connId) setActive(t.connId, t.db, t.schema);
  renderTabs(); renderResult(t);
  if (S.inspectorOpen) renderInspector();
}

function closeTab(id) {
  const i = S.tabs.findIndex((t) => t.id === id);
  if (i < 0) return;
  if (pendingCount(S.tabs[i]) > 0 && !confirm(`Discard ${pendingCount(S.tabs[i])} uncommitted change(s) in "${S.tabs[i].title}"?`)) return;
  if (S.tabs[i].txActive && S.tabs[i].txKey) {
    api.txRollback(S.tabs[i].txKey).catch(() => {});
  }
  S.tabs[i].model?.dispose();
  S.tabs.splice(i, 1);
  scheduleSaveTabs();
  if (!S.tabs.length) return newTab();
  if (S.activeTab === id) activateTab(S.tabs[Math.max(0, i - 1)].id); else renderTabs();
}

function promptDialog({ title, fields, submitLabel = 'Save' }) {
  return new Promise((resolve) => {
    const dlg = $('#input-dialog');
    const form = $('#input-form');
    const box = $('#input-fields');
    $('#input-title').textContent = title;
    $('#input-submit').textContent = submitLabel;
    box.innerHTML = '';

    const inputs = fields.map((f) => {
      const wrap = document.createElement('label');
      wrap.className = 'field';
      wrap.innerHTML = `<span>${esc(f.label)}${f.optional ? ' <em>optional</em>' : ''}</span>` +
        `<input class="input" type="text" autocomplete="off" placeholder="${esc(f.placeholder || '')}" />`;
      const inp = wrap.querySelector('input');
      inp.value = f.value ?? '';
      inp.dataset.key = f.key;
      if (f.required) inp.required = true;
      box.append(wrap);
      return inp;
    });

    const cleanup = (val) => {
      form.onsubmit = null;
      $('#input-cancel').onclick = null;
      $('#input-close').onclick = null;
      dlg.oncancel = null;
      if (dlg.open) dlg.close();
      resolve(val);
    };

    form.onsubmit = (e) => {
      e.preventDefault();
      const out = {};
      inputs.forEach((inp) => { out[inp.dataset.key] = inp.value.trim(); });
      cleanup(out);
    };
    $('#input-cancel').onclick = () => cleanup(null);
    $('#input-close').onclick = () => cleanup(null);
    dlg.oncancel = (e) => { e.preventDefault(); cleanup(null); };

    dlg.showModal();
    setTimeout(() => { if (inputs[0]) { inputs[0].focus(); inputs[0].select(); } }, 20);
  });
}

async function renameTabPrompt(tab) {
  if (!tab || tab.kind !== 'console') return;
  const res = await promptDialog({
    title: 'Rename Console',
    submitLabel: 'Rename',
    fields: [{ key: 'name', label: 'Console name', value: tab.title, required: true }],
  });
  if (!res?.name) return;
  tab.title = res.name;
  renderTabs();
  scheduleSaveTabs();
  if (tab.savedConsoleId) await saveConsoleTab(tab, true);
  notify(`Renamed console to "${res.name}"`, 'ok');
}

async function saveConsoleTab(tab, silent = false) {
  if (!tab || tab.kind !== 'console' || !tab.model) return;
  let name = tab.title;
  if (!silent && !tab.savedConsoleId) {
    const res = await promptDialog({
      title: 'Save Console',
      submitLabel: 'Save Console',
      fields: [{ key: 'name', label: 'Console name', value: name, placeholder: 'e.g. monthly-revenue', required: true }],
    });
    if (!res?.name) return;
    name = res.name;
    tab.title = name;
  }
  const conn = S.conns.find((c) => c.id === (tab.connId || S.activeConn));
  const saved = await api.saveConsole({
    id: tab.savedConsoleId || undefined,
    name,
    sql: tab.model.getValue(),
    connId: tab.connId || S.activeConn || null,
    connName: conn?.name || '',
    db: tab.db || S.activeDb || null,
    schema: tab.schema || S.activeSchema || null,
  });
  tab.savedConsoleId = saved.id;
  tab.title = saved.name;
  await loadSavedConsoles();
  renderTabs();
  scheduleSaveTabs();
  if (!silent) {
    setStatus(`Saved console "${saved.name}"`, 'ok');
    notify(`Saved console "${saved.name}"`, 'ok');
  }
}

function renderTabs() {
  const el = $('#tabs'); el.innerHTML = '';
  S.tabs.forEach((t) => {
    const d = document.createElement('div'); d.className = 'tab' + (t.id === S.activeTab ? ' active' : '');
    const tabIcon = t.kind === 'data' ? svg('grid', 'h-3.5 w-3.5 text-emerald-500') : svg('code', 'h-3.5 w-3.5 opacity-70');
    const dirtyDot = pendingCount(t) > 0 ? '<span class="h-1.5 w-1.5 rounded-full bg-amber-500"></span>' : '';
    const savedDot = t.savedConsoleId ? '<span class="h-1.5 w-1.5 rounded-full bg-accent/70" title="Saved console"></span>' : '';
    d.title = t.kind === 'console' ? 'Double-click or right-click to rename / save' : t.title;
    d.innerHTML = `${tabIcon}<span>${esc(t.title)}</span>${dirtyDot}${savedDot}<span class="x">${svg('x', 'h-3 w-3')}</span>`;
    d.onclick = (e) => (e.target.closest('.x') ? closeTab(t.id) : activateTab(t.id));
    if (t.kind === 'console') {
      d.ondblclick = (e) => { if (!e.target.closest('.x')) renameTabPrompt(t); };
      d.oncontextmenu = (e) => {
        e.preventDefault();
        showContextMenu(e.clientX, e.clientY, [
          { label: 'Rename Console', icon: 'pencil', onClick: () => renameTabPrompt(t) },
          { label: t.savedConsoleId ? 'Update Saved Console' : 'Save Console', icon: 'code', onClick: () => saveConsoleTab(t) },
          '-',
          { label: 'Close Tab', icon: 'x', onClick: () => closeTab(t.id) },
        ]);
      };
    }
    el.append(d);
  });
}
$('#btn-new-tab').onclick = () => newTab();

async function ensureTablePkCols(tab) {
  if (tab.pkCols?.length && tab.colTypes?.size && tab.fkMap) return tab.pkCols;
  const tk = `t:${tab.connId}:${tab.db}:${tab.schema}:${tab.table}`;
  let meta = S.cache.get(tk);
  if (!meta?.ok) {
    meta = await api.meta(tab.connId, tab.db, tab.schema, tab.table).catch(() => null);
    if (meta?.ok) S.cache.set(tk, meta);
  }
  const cols = meta?.ok ? (meta.columns || []) : [];
  tab.pkCols = cols.filter((c) => c.pk).map((c) => c.name);
  tab.colTypes = new Map(cols.map((c) => [c.name, c.type || '']));
  tab.fkMap = QDFeatures.parseForeignKeys(meta?.ok ? (meta.constraints || []) : []);
  return tab.pkCols;
}

function getColTemporalKind(tab, colName) {
  return QDFeatures.temporalKind(tab?.colTypes?.get(colName));
}

function isPrimaryKeyCol(tab, colName) {
  return Boolean(tab?.pkCols?.includes(colName));
}

async function loadTableData(tab) {
  if (!tab || tab.kind !== 'data') return;
  if (!S.connected.has(tab.connId)) {
    tab.result = { ok: false, error: 'Connection is closed. Reconnect from the sidebar.' };
    if (tab.id === S.activeTab) { syncDataToolbar(tab); renderResult(tab); }
    return;
  }
  tab.loading = true;
  tab.queryId = uid();
  tab.staged = makeEmptyStaged();
  if (tab.id === S.activeTab) { syncDataToolbar(tab); renderResult(tab); setStatus(`Loading ${tab.table}…`); }
  const [r] = await Promise.all([
    api.tableData(
      tab.connId, tab.db, tab.schema, tab.table,
      { limit: tab.limit, offset: tab.offset, filter: tab.filter, sortCol: tab.sortCol, sortDir: tab.sortDir },
      tab.queryId
    ),
    ensureTablePkCols(tab),
  ]);
  tab.loading = false;
  tab.queryId = null;
  tab.result = r;
  if (tab.id === S.activeTab) { syncDataToolbar(tab); renderTabs(); renderResult(tab); if (S.inspectorOpen) renderInspector(); }
}

function openTableData(connId, db, schema, name, initialFilter = null) {
  setActive(connId, db, schema);
  const c = S.conns.find((x) => x.id === connId);
  const type = c?.type || 'postgres';
  const dataKey = `${connId}:${db}:${schema}:${name}`;
  const existing = S.tabs.find((t) => t.kind === 'data' && t.dataKey === dataKey);
  if (existing) {
    if (initialFilter !== null) {
      existing.filter = initialFilter;
      existing.offset = 0;
    }
    activateTab(existing.id);
    if (!existing.loading && (pendingCount(existing) === 0 || initialFilter !== null)) loadTableData(existing);
    return existing;
  }
  const tab = {
    id: uid(), kind: 'data', dataKey, title: name,
    connId, db, schema, table: name, type,
    limit: 200, offset: 0, filter: initialFilter || '', sortCol: '', sortDir: 'ASC',
    filterRules: [], filterBuilderOpen: false,
    loading: false, result: null, queryId: null, model: null,
    staged: makeEmptyStaged(), pkCols: [], fkMap: null,
  };
  S.tabs.push(tab);
  activateTab(tab.id);
  loadTableData(tab);
  return tab;
}

async function openTableInConsole(connId, db, schema, name, opts = {}) {
  setActive(connId, db, schema);
  const c = S.conns.find((x) => x.id === connId);
  const type = c?.type || 'postgres';
  const info = await api.tableQuery(type, db, schema, name, opts);
  const sql = info?.query || `SELECT *\nFROM "${name}"\nLIMIT 200;`;
  const tab = newTab(sql, true);
  if (tab) { tab.title = name; renderTabs(); scheduleSaveTabs(); }
}

// ---------- Staged DML Changes (MH-01, MH-02) ----------
function buildChangesPayload(tab) {
  const cols = tab.result?.columns || [];
  const rows = tab.result?.rows || [];
  const pkCols = tab.pkCols?.length ? tab.pkCols : cols;
  const matchForRow = (rowIdx) => {
    const orig = rows[rowIdx] || [];
    const m = {};
    pkCols.forEach((colName) => {
      const ci = cols.indexOf(colName);
      if (ci >= 0) m[colName] = orig[ci];
    });
    return m;
  };
  const updates = [];
  for (const [rowIdx, patch] of tab.staged.updates.entries()) {
    if (tab.staged.deletes.has(rowIdx)) continue;
    if (Object.keys(patch).length) updates.push({ match: matchForRow(rowIdx), changes: patch });
  }
  const deletes = [...tab.staged.deletes].map((rowIdx) => ({ match: matchForRow(rowIdx) }));
  return { inserts: tab.staged.inserts, updates, deletes };
}

function sameCellValue(a, b) {
  if ((a === null || a === undefined) && (b === null || b === undefined)) return true;
  if (a === null || a === undefined || b === null || b === undefined) return false;
  return String(a) === String(b);
}

function stageCellEdit(tab, rowIdx, colIdx, newValue, isInsertRow = false) {
  if (!isTabEditable(tab)) return setStatus('Read-Only connection or non-SQL driver: editing disabled', 'err');
  const colName = tab.result.columns[colIdx];
  if (!isInsertRow && isPrimaryKeyCol(tab, colName)) {
    return setStatus(`Primary key column "${colName}" is protected and cannot be edited`, 'err');
  }
  if (isInsertRow) {
    const insIdx = rowIdx - tab.result.rows.length;
    if (tab.staged.inserts[insIdx]) tab.staged.inserts[insIdx][colName] = newValue;
  } else {
    const origVal = tab.result.rows[rowIdx][colIdx];
    const patch = tab.staged.updates.get(rowIdx) || {};
    if (sameCellValue(newValue, origVal)) {
      delete patch[colName];
    } else {
      let typed = newValue;
      if (typeof origVal === 'number' && typeof newValue === 'string' && newValue.trim() !== '' && !isNaN(Number(newValue))) {
        typed = Number(newValue);
      } else if (typeof origVal === 'boolean' && typeof newValue === 'string') {
        if (newValue.toLowerCase() === 'true') typed = true;
        else if (newValue.toLowerCase() === 'false') typed = false;
      }
      patch[colName] = typed;
    }
    if (Object.keys(patch).length) tab.staged.updates.set(rowIdx, patch);
    else tab.staged.updates.delete(rowIdx);
  }
  syncPendingBar(tab);
  renderTabs();
  renderResult(tab);
  if (S.inspectorOpen) renderInspector();
}

async function previewStagedChanges(tab) {
  if (!tab || !pendingCount(tab)) return;
  await ensureTablePkCols(tab);
  const res = await api.previewChanges(tab.connId, tab.db, tab.schema, tab.table, buildChangesPayload(tab));
  if (!res.ok) return setStatus(res.error, 'err');
  $('#review-sql').textContent = (res.statements || []).join('\n\n') || '-- No changes';
  $('#review-dialog').showModal();
}

async function commitStagedChanges(tab) {
  if (!tab || !pendingCount(tab)) return;
  await ensureTablePkCols(tab);
  setStatus('Committing changes…');
  const res = await api.commitChanges(tab.connId, tab.db, tab.schema, tab.table, buildChangesPayload(tab));
  if (!res.ok) {
    const msg = 'Commit failed: ' + res.error;
    setStatus(msg, 'err');
    notify(msg, 'err');
    return;
  }
  if ($('#review-dialog').open) $('#review-dialog').close();
  const okMsg = `Saved ${res.applied} change${res.applied === 1 ? '' : 's'} (${res.ms} ms)`;
  setStatus(okMsg, 'ok');
  notify(okMsg, 'ok');
  await loadTableData(tab);
}

function discardStagedChanges(tab) {
  if (!tab) return;
  tab.staged = makeEmptyStaged();
  syncPendingBar(tab);
  renderTabs();
  renderResult(tab);
  if (S.inspectorOpen) renderInspector();
  setStatus('Pending changes discarded');
}

// Data toolbar controls
const activeTabObj = () => S.tabs.find((x) => x.id === S.activeTab) || null;
const activeDataTab = () => { const t = activeTabObj(); return t?.kind === 'data' ? t : null; };

$('#dt-filter').oninput = (e) => $('#dt-filter-clear').classList.toggle('hidden', !e.target.value);
$('#dt-filter').onkeydown = (e) => {
  if (e.key === 'Enter') {
    e.preventDefault();
    const tab = activeDataTab(); if (!tab) return;
    tab.filter = e.target.value.trim(); tab.offset = 0; loadTableData(tab);
  } else if (e.key === 'Escape') {
    const tab = activeDataTab(); if (!tab) return;
    e.target.value = tab.filter || '';
    $('#dt-filter-clear').classList.toggle('hidden', !e.target.value);
  }
};
$('#dt-filter-clear').onclick = () => {
  const tab = activeDataTab(); if (!tab) return;
  $('#dt-filter').value = ''; $('#dt-filter-clear').classList.add('hidden');
  tab.filter = ''; tab.offset = 0; loadTableData(tab);
};
$('#dt-prev').onclick = () => { const t = activeDataTab(); if (t && t.offset > 0) { t.offset = Math.max(0, t.offset - t.limit); loadTableData(t); } };
$('#dt-next').onclick = () => { const t = activeDataTab(); if (t && t.result?.hasMore) { t.offset += t.limit; loadTableData(t); } };
$('#dt-limit').onchange = (e) => { const t = activeDataTab(); if (t) { t.limit = Number(e.target.value) || 200; t.offset = 0; loadTableData(t); } };
$('#dt-refresh').onclick = () => { const t = activeDataTab(); if (t) loadTableData(t); };
$('#dt-sql').onclick = () => {
  const tab = activeDataTab(); if (!tab) return;
  if (tab.result?.query) {
    setActive(tab.connId, tab.db, tab.schema);
    const consoleTab = newTab(tab.result.query, false);
    if (consoleTab) { consoleTab.title = `${tab.table} (SQL)`; renderTabs(); scheduleSaveTabs(); }
  } else {
    openTableInConsole(tab.connId, tab.db, tab.schema, tab.table, {
      limit: tab.limit, offset: tab.offset, filter: tab.filter, sortCol: tab.sortCol, sortDir: tab.sortDir,
    });
  }
};

$('#dt-add-row').onclick = () => {
  const tab = activeDataTab(); if (!tab?.result?.columns?.length || !isTabEditable(tab)) return;
  const blank = {};
  tab.result.columns.forEach((c) => (blank[c] = null));
  tab.staged.inserts.push(blank);
  S.selectedRowIdx = tab.result.rows.length + tab.staged.inserts.length - 1;
  syncPendingBar(tab); renderTabs(); renderResult(tab);
  if (S.inspectorOpen) renderInspector();
};
$('#dt-dup-row').onclick = () => {
  const tab = activeDataTab(); if (!tab?.result?.columns?.length || !isTabEditable(tab)) return;
  if (S.selectedRowIdx === null) return setStatus('Select a row first to duplicate it');
  const rowVals = getEffectiveRow(tab, S.selectedRowIdx);
  if (!rowVals) return;
  const clone = {};
  // Omit primary key columns on duplicated rows so auto-increment/identity keys don't collide
  tab.result.columns.forEach((c, i) => { if (!isPrimaryKeyCol(tab, c)) clone[c] = rowVals[i]; });
  tab.staged.inserts.push(clone);
  S.selectedRowIdx = tab.result.rows.length + tab.staged.inserts.length - 1;
  syncPendingBar(tab); renderTabs(); renderResult(tab);
  if (S.inspectorOpen) renderInspector();
};
$('#dt-del-row').onclick = () => {
  const tab = activeDataTab(); if (!tab?.result?.columns?.length || !isTabEditable(tab)) return;
  if (S.selectedRowIdx === null) return setStatus('Select a row first to delete it');
  if (S.selectedRowIdx >= tab.result.rows.length) {
    tab.staged.inserts.splice(S.selectedRowIdx - tab.result.rows.length, 1);
    S.selectedRowIdx = null;
  } else {
    if (tab.staged.deletes.has(S.selectedRowIdx)) tab.staged.deletes.delete(S.selectedRowIdx);
    else tab.staged.deletes.add(S.selectedRowIdx);
  }
  syncPendingBar(tab); renderTabs(); renderResult(tab);
  if (S.inspectorOpen) renderInspector();
};

$('#btn-preview-sql').onclick = () => previewStagedChanges(activeDataTab());
$('#btn-commit-changes').onclick = () => commitStagedChanges(activeDataTab());
$('#btn-discard-changes').onclick = () => discardStagedChanges(activeDataTab());
$('#review-close').onclick = () => $('#review-dialog').close();
$('#review-cancel').onclick = () => $('#review-dialog').close();
$('#review-copy').onclick = () => { navigator.clipboard.writeText($('#review-sql').textContent); setStatus('Copied SQL preview', 'ok'); };
$('#review-commit').onclick = () => commitStagedChanges(activeDataTab());

// ---------- Run, Run All, Explain, Format, Files (MH-08, MH-09, MH-10, MH-11, MH-13) ----------
function currentStatement() {
  const sel = S.editor.getSelection(), model = S.editor.getModel();
  const picked = model.getValueInRange(sel).trim();
  if (picked) return picked;
  const line = S.editor.getPosition().lineNumber, n = model.getLineCount();
  let a = line, b = line;
  while (a > 1 && model.getLineContent(a - 1).trim()) a--;
  while (b < n && model.getLineContent(b + 1).trim()) b++;
  return model.getValueInRange(new S.monaco.Range(a, 1, b, model.getLineMaxColumn(b))).trim();
}

async function runQuery(runAll = false) {
  const tab = activeTabObj(); if (!tab || tab.queryId) return;
  if (tab.kind === 'data') return loadTableData(tab);
  if (!S.activeConn || !S.connected.has(S.activeConn)) return setStatus('Connect to a database first (click one in the sidebar)', 'err');
  const sql = runAll ? S.editor.getModel().getValue().trim() : currentStatement();
  if (!sql) return;

  // MH-13: Missing-WHERE safeguard for UPDATE / DELETE
  const missingWhere = QDFeatures.detectMissingWhere(sql);
  if (missingWhere.length) {
    const ok = confirm(`Warning: Statement without a WHERE clause detected:\n\n${missingWhere.join('\n')}\n\nThis may modify or delete ALL rows. Run anyway?`);
    if (!ok) return setStatus('Execution cancelled (missing WHERE clause)');
  }

  tab.connId = S.activeConn; tab.db = S.activeDb; tab.schema = S.activeSchema; tab.queryId = uid();
  $('#btn-run').disabled = true; $('#btn-run-all').disabled = true; $('#btn-cancel').disabled = false;
  setStatus(runAll ? 'Running all statements…' : 'Running…');
  const r = await api.query(tab.connId, tab.db, tab.schema, sql, tab.queryId, tab.txActive ? tab.txKey : null);
  tab.queryId = null; tab.result = r;
  if (tab.txActive && r.ok && r.txStatements !== undefined) {
    tab.txCount = r.txStatements;
    syncTxControls(tab);
  }
  $('#btn-run').disabled = false; $('#btn-run-all').disabled = false; $('#btn-cancel').disabled = true;
  if (tab.id === S.activeTab) renderResult(tab);
}

// ---------- Manual Transaction Mode (Goal 3) ----------
$('#btn-tx-begin').onclick = async () => {
  const tab = activeTabObj();
  if (!tab || tab.kind !== 'console') return;
  if (!S.activeConn || !S.connected.has(S.activeConn)) return notify('Connect to a database first', 'err');
  const txKey = `${S.activeConn}:${tab.id}`;
  const r = await api.txBegin(txKey, S.activeConn, S.activeDb, S.activeSchema);
  if (!r.ok) return notify(r.error, 'err');
  tab.txActive = true;
  tab.txKey = txKey;
  tab.txCount = 0;
  syncTxControls(tab);
  setStatus('Transaction started (manual commit mode)', 'ok');
  notify('Transaction started — click Commit or Rollback when done', 'ok');
};
$('#btn-tx-commit').onclick = async () => {
  const tab = activeTabObj();
  if (!tab?.txActive || !tab.txKey) return;
  const r = await api.txCommit(tab.txKey);
  if (!r.ok) return notify('Commit failed: ' + r.error, 'err');
  tab.txActive = false; tab.txKey = null; tab.txCount = 0;
  syncTxControls(tab);
  setStatus('Transaction committed', 'ok');
  notify('Transaction committed', 'ok');
};
$('#btn-tx-rollback').onclick = async () => {
  const tab = activeTabObj();
  if (!tab?.txActive || !tab.txKey) return;
  const r = await api.txRollback(tab.txKey);
  if (!r.ok) return notify('Rollback failed: ' + r.error, 'err');
  tab.txActive = false; tab.txKey = null; tab.txCount = 0;
  syncTxControls(tab);
  setStatus('Transaction rolled back', 'ok');
  notify('Transaction rolled back — all changes reverted', 'info');
};

async function runExplain(analyze = false) {
  const tab = activeTabObj(); if (!tab || tab.kind !== 'console' || tab.queryId) return;
  if (!S.activeConn || !S.connected.has(S.activeConn)) return setStatus('Connect to a database first', 'err');
  const sql = currentStatement(); if (!sql) return;
  tab.connId = S.activeConn; tab.db = S.activeDb; tab.schema = S.activeSchema; tab.queryId = uid();
  $('#btn-run').disabled = true; $('#btn-explain').disabled = true; $('#btn-explain-analyze').disabled = true; $('#btn-cancel').disabled = false;
  setStatus(analyze ? 'Running EXPLAIN ANALYZE…' : 'Running EXPLAIN…');
  const r = await api.explain(tab.connId, tab.db, tab.schema, sql, analyze, tab.queryId);
  tab.queryId = null; tab.result = r;
  $('#btn-run').disabled = false; $('#btn-explain').disabled = false; $('#btn-explain-analyze').disabled = false; $('#btn-cancel').disabled = true;
  if (tab.id === S.activeTab) renderResult(tab);
}

function formatActiveSql() {
  const tab = activeTabObj();
  if (!tab || tab.kind !== 'console' || !S.editor) return;
  const model = S.editor.getModel();
  const sel = S.editor.getSelection();
  if (sel && !sel.isEmpty()) {
    const formatted = QDFeatures.formatSql(model.getValueInRange(sel));
    S.editor.executeEdits('format-sql', [{ range: sel, text: formatted }]);
  } else {
    const formatted = QDFeatures.formatSql(model.getValue());
    S.editor.executeEdits('format-sql', [{ range: model.getFullModelRange(), text: formatted }]);
  }
  setStatus('SQL formatted', 'ok');
}

$('#btn-run').onclick = () => runQuery(false);
$('#btn-run-all').onclick = () => runQuery(true);
$('#btn-explain').onclick = () => runExplain(false);
$('#btn-explain-analyze').onclick = () => runExplain(true);
$('#btn-format').onclick = formatActiveSql;
$('#btn-save-console').onclick = () => saveConsoleTab(activeTabObj());
$('#btn-cancel').onclick = () => { const t = activeTabObj(); if (t?.queryId) api.cancel(t.connId, t.queryId); };

$('#btn-open-sql').onclick = async () => {
  const file = await api.openSqlFile();
  if (!file) return;
  const tab = newTab(file.content, false);
  if (tab) { tab.title = file.name; tab.filePath = file.filePath; renderTabs(); scheduleSaveTabs(); }
  setStatus(`Opened ${file.name}`, 'ok');
};
$('#btn-save-sql').onclick = async () => {
  const tab = activeTabObj();
  if (!tab || tab.kind !== 'console' || !tab.model) return;
  const res = await api.saveSqlFile({
    filePath: tab.filePath,
    defaultName: tab.title.endsWith('.sql') ? tab.title : `${tab.title}.sql`,
    content: tab.model.getValue(),
  });
  if (!res) return;
  tab.filePath = res.filePath; tab.title = res.name;
  renderTabs(); scheduleSaveTabs();
  setStatus(`Saved ${res.name}`, 'ok');
  notify(`Saved ${res.name}`, 'ok');
};

// ---------- Results Grid, Inline Editing, Inspector, Search & Aggregates ----------
const CHUNK = 200;
function colWidth(name, rows, i) {
  let max = name.length;
  for (let k = 0; k < Math.min(rows.length, 100); k++) { const v = rows[k][i]; if (v !== null && String(v).length > max) max = String(v).length; }
  return Math.max(70, Math.min(420, Math.round(max * 7.5 + 28)));
}

function getEffectiveRow(tab, rowIdx) {
  const r = tab?.result;
  if (!r?.ok) return null;
  if (rowIdx < r.rows.length) {
    const base = [...r.rows[rowIdx]];
    const patch = tab.staged?.updates?.get(rowIdx);
    if (patch) {
      r.columns.forEach((col, ci) => { if (Object.prototype.hasOwnProperty.call(patch, col)) base[ci] = patch[col]; });
    }
    return base;
  }
  const ins = tab.staged?.inserts?.[rowIdx - r.rows.length];
  if (!ins) return null;
  return r.columns.map((col) => ins[col] ?? null);
}

function updateCalcBar() {
  const bar = $('#calc-bar');
  if (!S.selectedCells.length) { bar.classList.add('hidden'); bar.classList.remove('flex'); return; }
  const stats = QDFeatures.computeCellStats(S.selectedCells.map((c) => c.value));
  const parts = [`Count: ${stats.count}`, `Distinct: ${stats.distinct}`];
  if (stats.numericCount > 0) {
    parts.push(`Sum: ${stats.sum}`, `Avg: ${stats.avg}`, `Min: ${stats.min}`, `Max: ${stats.max}`);
  }
  bar.textContent = parts.join('  ·  ');
  bar.classList.remove('hidden');
  bar.classList.add('flex');
}

function toggleInspector(force) {
  S.inspectorOpen = force !== undefined ? force : !S.inspectorOpen;
  $('#inspector').classList.toggle('hidden', !S.inspectorOpen);
  $('#inspector').classList.toggle('flex', S.inspectorOpen);
  if (S.inspectorOpen) renderInspector();
}
$('#btn-inspector-sql').onclick = () => toggleInspector();
$('#dt-inspector').onclick = () => toggleInspector();
$('#insp-close').onclick = () => toggleInspector(false);

function renderInspector() {
  const body = $('#insp-body');
  const tab = activeTabObj();
  if (!tab?.result?.ok || !tab.result.columns?.length) {
    $('#insp-title').textContent = 'Row Inspector';
    body.innerHTML = '<div class="py-6 text-center text-muted">No rows loaded</div>';
    return;
  }
  const totalRows = tab.result.rows.length + (tab.staged?.inserts?.length || 0);
  if (S.selectedRowIdx === null || S.selectedRowIdx >= totalRows) {
    S.selectedRowIdx = totalRows > 0 ? 0 : null;
  }
  if (S.selectedRowIdx === null) {
    body.innerHTML = '<div class="py-6 text-center text-muted">Click a row to inspect</div>';
    return;
  }
  const rowVals = getEffectiveRow(tab, S.selectedRowIdx);
  const editable = isTabEditable(tab);
  const isInsert = S.selectedRowIdx >= tab.result.rows.length;
  $('#insp-title').textContent = `Row #${(tab.kind === 'data' ? (tab.offset || 0) : 0) + S.selectedRowIdx + 1}`;
  body.innerHTML = '';

  tab.result.columns.forEach((col, ci) => {
    const val = rowVals[ci];
    const strVal = val === null || val === undefined ? '' : String(val);
    const isPk = isPrimaryKeyCol(tab, col);
    const fieldEditable = editable && !(isPk && !isInsert);
    const tKind = getColTemporalKind(tab, col);
    const isJson = !tKind && typeof val === 'string' && ((val.trim().startsWith('{') && val.trim().endsWith('}')) || (val.trim().startsWith('[') && val.trim().endsWith(']')));
    const card = document.createElement('div');
    card.className = 'rounded-lg border border-line bg-panel p-2';

    let editorHtml;
    if (tKind && fieldEditable) {
      const inputType = tKind === 'datetime' ? 'datetime-local' : tKind;
      const stepAttr = tKind === 'date' ? '' : ' step="1"';
      const pickerVal = QDFeatures.toPickerValue(tKind, val);
      editorHtml = `<input type="${inputType}"${stepAttr} value="${esc(pickerVal)}" class="w-full rounded border border-line bg-bg px-2 py-1 font-mono text-[11px] text-ink outline-none focus:border-accent" />`;
    } else {
      editorHtml = `<textarea rows="${Math.min(6, Math.max(1, strVal.split('\n').length))}" ${fieldEditable ? '' : 'readonly'} class="w-full resize-y rounded border border-line bg-bg px-2 py-1 font-mono text-[11px] text-ink outline-none focus:border-accent ${fieldEditable ? '' : 'opacity-75'}" placeholder="${val === null ? 'NULL' : ''}">${esc(strVal)}</textarea>`;
    }

    card.innerHTML = `
      <div class="mb-1 flex items-center justify-between gap-1">
        <span class="flex items-center gap-1 truncate font-mono text-[11px] font-semibold text-ink">${isPk ? svg('key', 'h-3 w-3 flex-none text-amber-500') : ''}<span class="truncate">${esc(col)}</span>${isPk ? '<span class="rounded bg-amber-500/15 px-1 text-[9px] font-bold text-amber-600 dark:text-amber-400">PK</span>' : ''}</span>
        <div class="flex items-center gap-1">
          ${isJson ? `<button type="button" data-act="pretty" class="rounded px-1 text-[10px] text-accent hover:bg-elevated">Pretty</button><button type="button" data-act="minify" class="rounded px-1 text-[10px] text-muted hover:bg-elevated">Min</button>` : ''}
          ${tKind && fieldEditable ? `<button type="button" data-act="now" class="rounded px-1 text-[10px] text-accent hover:bg-elevated">NOW</button>` : ''}
          ${fieldEditable ? `<button type="button" data-act="null" class="rounded px-1 text-[10px] text-muted hover:bg-elevated">NULL</button>${!tKind ? `<button type="button" data-act="empty" class="rounded px-1 text-[10px] text-muted hover:bg-elevated">""</button>` : ''}` : ''}
        </div>
      </div>
      ${editorHtml}
    `;

    const fieldEl = card.querySelector('input, textarea');
    if (fieldEditable && fieldEl) {
      fieldEl.onchange = () => {
        const nextVal = tKind ? QDFeatures.fromPickerValue(tKind, fieldEl.value) : fieldEl.value;
        stageCellEdit(tab, S.selectedRowIdx, ci, nextVal, isInsert);
      };
    }
    card.querySelector('[data-act="now"]')?.addEventListener('click', () => stageCellEdit(tab, S.selectedRowIdx, ci, QDFeatures.nowForTemporal(tKind), isInsert));
    card.querySelector('[data-act="null"]')?.addEventListener('click', () => stageCellEdit(tab, S.selectedRowIdx, ci, null, isInsert));
    card.querySelector('[data-act="empty"]')?.addEventListener('click', () => stageCellEdit(tab, S.selectedRowIdx, ci, '', isInsert));
    card.querySelector('[data-act="pretty"]')?.addEventListener('click', () => {
      try { fieldEl.value = JSON.stringify(JSON.parse(fieldEl.value), null, 2); fieldEl.rows = Math.min(12, fieldEl.value.split('\n').length); } catch {}
    });
    card.querySelector('[data-act="minify"]')?.addEventListener('click', () => {
      try { fieldEl.value = JSON.stringify(JSON.parse(fieldEl.value)); fieldEl.rows = 2; } catch {}
    });
    body.append(card);
  });
}

// ---------- Explain 4-View Renderer (Results · Plain English · Optimizer · Visual Graph) ----------
function syncExplainBar(tab) {
  const bar = $('#explain-bar');
  const r = tab?.result;
  const show = Boolean(r?.ok && r.isExplain && r.plan);
  bar.classList.toggle('hidden', !show);
  bar.classList.toggle('flex', show);
  if (!show) return;

  const issueCount = (r.plan.insights || []).length;
  const badge = $('#exp-opt-badge');
  badge.textContent = String(issueCount);
  badge.classList.toggle('hidden', issueCount === 0);
  $('#exp-mode-tag').textContent = `${r.analyze ? 'EXPLAIN ANALYZE' : 'EXPLAIN'} · ${(r.dialect || 'sql').toUpperCase()}`;
  document.querySelectorAll('#explain-bar .exp-tab').forEach((b) => {
    b.classList.toggle('on', b.dataset.exp === S.explainView);
  });
}

document.querySelectorAll('#explain-bar .exp-tab').forEach((b) => {
  b.onclick = () => {
    S.explainView = b.dataset.exp;
    const t = activeTabObj();
    if (t) renderResult(t);
  };
});

function renderExplainSummary(box, r) {
  const { summary, hasActuals } = r.plan;
  const m = summary.metrics;
  const healthStyles = {
    good: 'border-ok/40 bg-ok/10 text-ok',
    warn: 'border-amber-500/40 bg-amber-500/10 text-amber-600 dark:text-amber-400',
    bad: 'border-err/40 bg-err/10 text-err',
  };
  const hCls = healthStyles[summary.health] || healthStyles.good;

  const kpi = (label, value, sub = '') => `
    <div class="rounded-xl border border-line bg-bg/60 px-4 py-3">
      <div class="text-[11px] font-medium text-muted">${esc(label)}</div>
      <div class="mt-1 font-mono text-base font-bold text-ink">${esc(value)}</div>
      ${sub ? `<div class="mt-0.5 text-[10px] text-muted">${esc(sub)}</div>` : ''}
    </div>
  `;

  box.innerHTML = `
    <div class="mx-auto max-w-4xl space-y-4 p-5">
      <div class="flex items-start justify-between gap-4 rounded-2xl border px-5 py-4 ${hCls}">
        <div>
          <div class="text-[11px] font-semibold uppercase tracking-wider opacity-80">${r.analyze ? 'Explain Analyze Verdict' : 'Explain Plan Verdict'}</div>
          <div class="mt-1 text-base font-bold">${esc(summary.headline)}</div>
          ${!hasActuals ? '<div class="mt-1 text-xs opacity-80">Tip: Run <strong>Explain Analyze</strong> for actual runtime milliseconds, real row counts, and RAM vs. disk cache stats.</div>' : ''}
        </div>
        ${r.plan.insights.length ? `<button type="button" id="exp-jump-opt" class="btn flex-none">View ${r.plan.insights.length} Fix${r.plan.insights.length === 1 ? '' : 'es'} →</button>` : ''}
      </div>

      <div class="grid grid-cols-2 gap-3 sm:grid-cols-4">
        ${kpi(hasActuals ? 'Execution Time' : 'Query Time', `${m.totalMs} ms`, m.planningMs !== null ? `Planning: ${m.planningMs} ms` : '')}
        ${kpi('Scan Strategy', `${m.indexScans} Index / ${m.seqScans} Full`, m.seqScans > 0 ? 'Full table scans found' : 'Using indexes')}
        ${kpi(hasActuals ? 'Actual Rows' : 'Estimated Rows', m.totalRows !== null ? m.totalRows.toLocaleString() : '—', `${m.nodeCount} plan step(s)`)}
        ${kpi('RAM Cache Hit', m.cacheHitPct !== null ? `${m.cacheHitPct}%` : 'N/A', m.cacheHitPct !== null ? 'From BUFFERS' : 'Run Explain Analyze')}
      </div>

      <div class="rounded-2xl border border-line bg-bg/50 p-4">
        <div class="mb-2.5 text-xs font-semibold uppercase tracking-wider text-muted">What the database did (in plain English)</div>
        <ol class="space-y-2 text-xs leading-relaxed text-ink/90">
          ${summary.plainEnglish.map((line, i) => `<li class="flex gap-2.5"><span class="flex h-5 w-5 flex-none items-center justify-center rounded-full bg-elevated font-mono text-[10px] font-bold text-muted">${i + 1}</span><span>${esc(line)}</span></li>`).join('')}
        </ol>
      </div>
    </div>
  `;
  box.querySelector('#exp-jump-opt')?.addEventListener('click', () => {
    S.explainView = 'optimizer';
    const t = activeTabObj(); if (t) renderResult(t);
  });
}

function renderExplainOptimizer(box, r) {
  const insights = r.plan.insights || [];
  if (!insights.length) {
    box.innerHTML = `
      <div class="mx-auto max-w-3xl p-6">
        <div class="flex items-start gap-3 rounded-2xl border border-ok/40 bg-ok/10 p-5 text-ok">
          ${svg('shield', 'mt-0.5 h-6 w-6 flex-none')}
          <div>
            <div class="text-sm font-bold">No Bottlenecks Detected</div>
            <p class="mt-1 text-xs opacity-90">Your query plan looks clean — no costly full table scans, disk spills, or major row misestimations were flagged.</p>
          </div>
        </div>
      </div>
    `;
    return;
  }

  const wrap = document.createElement('div');
  wrap.className = 'mx-auto max-w-4xl space-y-3 p-5';
  insights.forEach((ins) => {
    const isHigh = ins.severity === 'high';
    const badgeCls = isHigh ? 'bg-err/15 text-err border-err/30' : 'bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-500/30';
    const card = document.createElement('div');
    card.className = 'rounded-2xl border border-line bg-bg/50 p-4 shadow-sm';
    card.innerHTML = `
      <div class="flex items-start justify-between gap-3">
        <div class="min-w-0">
          <div class="flex items-center gap-2">
            <span class="rounded-full border px-2 py-0.5 text-[10px] font-bold uppercase ${badgeCls}">${isHigh ? 'High Impact' : 'Medium Impact'}</span>
            <h4 class="text-sm font-semibold text-ink">${esc(ins.title)}</h4>
          </div>
          <p class="mt-2 text-xs leading-relaxed text-ink/85">${esc(ins.detail)}</p>
          <p class="mt-1.5 text-xs text-muted"><strong class="text-ink/90">Recommendation:</strong> ${esc(ins.suggestion)}</p>
        </div>
      </div>
      ${ins.fixSql ? `
        <div class="mt-3 flex items-center gap-2 rounded-xl border border-line bg-panel px-3 py-2">
          <code class="min-w-0 flex-1 overflow-x-auto font-mono text-xs text-ink">${esc(ins.fixSql)}</code>
          <button type="button" data-copy-fix="1" class="btn h-7 flex-none text-xs">Copy SQL</button>
          <button type="button" data-open-fix="1" class="btn btn-primary h-7 flex-none text-xs">Open in Console</button>
        </div>
      ` : ''}
    `;
    card.querySelector('[data-copy-fix]')?.addEventListener('click', () => {
      navigator.clipboard.writeText(ins.fixSql);
      notify('Copied suggested SQL fix', 'ok');
    });
    card.querySelector('[data-open-fix]')?.addEventListener('click', () => {
      newTab(ins.fixSql, false);
    });
    wrap.append(card);
  });
  box.append(wrap);
}

function renderExplainGraph(box, r) {
  const root = r.plan.root;
  const NODE_W = 220;
  const NODE_H = 84;
  const GAP_X = 28;
  const GAP_Y = 52;

  // Compute subtree widths & (x, y) positions
  const pos = new Map();
  const measure = (n) => {
    if (!n.children?.length) { n._w = NODE_W; return NODE_W; }
    const childrenW = n.children.reduce((s, c) => s + measure(c), 0) + GAP_X * (n.children.length - 1);
    n._w = Math.max(NODE_W, childrenW);
    return n._w;
  };
  let maxX = 0, maxY = 0;
  const place = (n, left, depth) => {
    const x = left + (n._w - NODE_W) / 2;
    const y = 24 + depth * (NODE_H + GAP_Y);
    pos.set(n.id, { x, y, node: n });
    maxX = Math.max(maxX, x + NODE_W + 24);
    maxY = Math.max(maxY, y + NODE_H + 24);
    let cur = left;
    for (const c of n.children || []) {
      place(c, cur, depth + 1);
      cur += c._w + GAP_X;
    }
  };
  measure(root);
  place(root, 24, 0);

  const edges = [];
  const collectEdges = (n) => {
    const p = pos.get(n.id);
    for (const c of n.children || []) {
      const cp = pos.get(c.id);
      edges.push({ from: cp, to: p });
      collectEdges(c);
    }
  };
  collectEdges(root);

  if (!S.selectedPlanNodeId || !pos.has(S.selectedPlanNodeId)) {
    S.selectedPlanNodeId = root.id;
  }

  const outer = document.createElement('div');
  outer.className = 'flex h-full min-h-[260px]';

  const canvasWrap = document.createElement('div');
  canvasWrap.className = 'relative min-w-0 flex-1 overflow-auto bg-bg/40';
  const stage = document.createElement('div');
  stage.className = 'relative';
  stage.style.width = Math.max(420, maxX) + 'px';
  stage.style.height = Math.max(220, maxY) + 'px';

  // SVG edges (data flows upward from child -> parent)
  const svgPaths = edges.map(({ from, to }) => {
    const x1 = from.x + NODE_W / 2;
    const y1 = from.y;
    const x2 = to.x + NODE_W / 2;
    const y2 = to.y + NODE_H;
    const midY = (y1 + y2) / 2;
    return `<path d="M ${x1} ${y1} C ${x1} ${midY}, ${x2} ${midY}, ${x2} ${y2}" fill="none" stroke="currentColor" stroke-width="1.6" class="text-muted/50" marker-end="url(#plan-arrow)" />`;
  }).join('');

  stage.innerHTML = `
    <svg width="${Math.max(420, maxX)}" height="${Math.max(220, maxY)}" class="pointer-events-none absolute inset-0">
      <defs>
        <marker id="plan-arrow" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto">
          <path d="M 0 1 L 8 5 L 0 9 z" fill="currentColor" class="text-muted/70" />
        </marker>
      </defs>
      ${svgPaths}
    </svg>
  `;

  const sevBorder = { ok: 'border-l-ok', warn: 'border-l-amber-500', bad: 'border-l-err' };
  const sevBar = { ok: 'bg-ok', warn: 'bg-amber-500', bad: 'bg-err' };

  for (const { x, y, node } of pos.values()) {
    const isSel = node.id === S.selectedPlanNodeId;
    const card = document.createElement('button');
    card.type = 'button';
    card.style.left = `${x}px`;
    card.style.top = `${y}px`;
    card.style.width = `${NODE_W}px`;
    card.style.height = `${NODE_H}px`;
    card.className = `absolute flex flex-col justify-between rounded-xl border border-l-4 bg-panel px-3 py-2 text-left shadow-sm transition hover:shadow ${sevBorder[node.severity] || 'border-l-ok'} ${isSel ? 'border-accent ring-2 ring-accent/25' : 'border-line'}`;
    const timeLbl = node.selfTime !== null ? `${node.selfTime} ms` : (node.totalCost !== null ? `cost ${node.totalCost}` : '');
    const rowsLbl = node.actualRows !== null ? `${node.actualRows.toLocaleString()} rows` : (node.estRows !== null ? `~${node.estRows.toLocaleString()} rows` : '');
    card.innerHTML = `
      <div class="min-w-0">
        <div class="flex items-center justify-between gap-1">
          <span class="truncate text-xs font-semibold text-ink">${esc(node.humanOp)}</span>
          ${node.pct > 0 ? `<span class="flex-none font-mono text-[10px] font-bold text-muted">${node.pct}%</span>` : ''}
        </div>
        <div class="truncate font-mono text-[10px] text-muted">${esc(node.relation || node.indexName || node.op)}</div>
      </div>
      <div>
        <div class="flex items-center justify-between font-mono text-[10px] text-muted">
          <span>${esc(timeLbl)}</span>
          <span>${esc(rowsLbl)}</span>
        </div>
        <div class="mt-1 h-1 w-full overflow-hidden rounded-full bg-elevated">
          <div class="h-full rounded-full ${sevBar[node.severity] || 'bg-ok'}" style="width:${Math.max(4, Math.min(100, node.pct || 8))}%"></div>
        </div>
      </div>
    `;
    card.onclick = () => {
      S.selectedPlanNodeId = node.id;
      renderExplainGraph(box, r);
    };
    stage.append(card);
  }
  canvasWrap.append(stage);

  // Right detail sidebar for the selected graph node
  const selNode = pos.get(S.selectedPlanNodeId)?.node || root;
  const detail = document.createElement('aside');
  detail.className = 'w-72 flex-none overflow-auto border-l border-line bg-panel p-4 text-xs';
  const kv = (k, v) => v !== null && v !== undefined && v !== '' ? `<div class="py-1.5 border-b border-line/60"><div class="text-[10px] uppercase tracking-wider text-muted">${esc(k)}</div><div class="mt-0.5 break-words font-mono text-[11px] text-ink">${esc(v)}</div></div>` : '';
  detail.innerHTML = `
    <div class="mb-2 flex items-center justify-between">
      <span class="text-xs font-bold text-ink">${esc(selNode.humanOp)}</span>
      <span class="rounded bg-elevated px-1.5 py-0.5 font-mono text-[10px] text-muted">${esc(selNode.op)}</span>
    </div>
    ${kv('Table / Relation', selNode.relation)}
    ${kv('Index Used', selNode.indexName)}
    ${kv('Self Time (Exclusive)', selNode.selfTime !== null ? `${selNode.selfTime} ms (${selNode.pct}%)` : '')}
    ${kv('Total Time (Inclusive)', selNode.totalTime !== null ? `${selNode.totalTime} ms` : '')}
    ${kv('Actual vs Estimated Rows', selNode.actualRows !== null ? `${selNode.actualRows.toLocaleString()} actual / ${(selNode.estRows ?? '—').toLocaleString()} est` : (selNode.estRows !== null ? `~${selNode.estRows.toLocaleString()} est` : ''))}
    ${kv('Loops', selNode.loops > 1 ? String(selNode.loops) : '')}
    ${kv('Rows Removed by Filter', selNode.rowsRemoved > 0 ? selNode.rowsRemoved.toLocaleString() : '')}
    ${kv('Filter / Condition', selNode.filter)}
    ${kv('Join Condition', selNode.joinCond)}
    ${kv('Sort Key / Method', [selNode.sortKey, selNode.sortMethod].filter(Boolean).join(' · '))}
    ${kv('Buffers (RAM Hit / Disk Read)', (selNode.sharedHit || selNode.sharedRead) ? `${selNode.sharedHit.toLocaleString()} hit / ${selNode.sharedRead.toLocaleString()} read` : '')}
  `;

  outer.append(canvasWrap, detail);
  box.innerHTML = '';
  box.append(outer);
}

function renderResult(tab) {
  const box = $('#results'), r = tab.result; box.innerHTML = '';
  const hasExport = Boolean(r?.ok && r.columns?.length);
  $('#sel-export-sql').disabled = !hasExport;
  $('#sel-export-data').disabled = !hasExport;
  syncExplainBar(tab);

  if (tab.loading) {
    box.innerHTML = `<div class="empty">${svg('loader', 'h-7 w-7 animate-spin text-accent')}<div class="text-xs text-muted">Loading ${esc(tab.table || 'data')}…</div></div>`;
    return;
  }
  if (!r) { box.innerHTML = emptyState('grid', 'No results yet', `Press <kbd class="kbd">${isMac ? '⌘' : 'Ctrl'} ↵</kbd> to run a query`); return setStatus('Ready'); }
  if (!r.ok) { box.innerHTML = `<div class="error">${esc(r.error)}</div>`; return setStatus('Error', 'err'); }

  // If this is an EXPLAIN result and user selected Plain English, Optimizer, or Visual Graph:
  if (r.isExplain && r.plan && S.explainView !== 'raw') {
    if (S.explainView === 'summary') renderExplainSummary(box, r);
    else if (S.explainView === 'optimizer') renderExplainOptimizer(box, r);
    else if (S.explainView === 'graph') renderExplainGraph(box, r);
    setStatus(`${r.analyze ? 'EXPLAIN ANALYZE' : 'EXPLAIN'} · ${r.plan.summary.headline} · ${r.ms} ms`, r.plan.summary.health === 'bad' ? 'err' : 'ok');
    return;
  }
  if (!r.columns.length) {
    if (tab.kind === 'data') {
      box.innerHTML = emptyState('grid', 'No rows found', tab.filter ? 'Try clearing or adjusting the filter.' : 'This table is empty.');
      return setStatus(`0 rows · ${r.ms} ms`, 'ok');
    }
    box.innerHTML = emptyState('grid', `${r.command} OK`, `${r.rowCount} row(s) affected`);
    return setStatus(`${r.command} · ${r.rowCount} affected · ${r.ms} ms`, 'ok');
  }

  const isData = tab.kind === 'data';
  const editable = isTabEditable(tab);
  const rowOffset = isData ? (tab.offset || 0) : 0;
  const searchTerm = (S.gridSearch || '').trim().toLowerCase();
  const totalCount = r.rows.length + (tab.staged?.inserts?.length || 0);
  const widths = r.columns.map((c, i) => colWidth(c, r.rows, i));
  const rnW = Math.max(40, String(rowOffset + totalCount).length * 8 + 24);
  const table = document.createElement('table'); table.className = 'rs';
  const setW = () => (table.style.width = rnW + widths.reduce((x, y) => x + y, 0) + 'px');
  const headerCells = r.columns.map((c) => {
    const isSorted = isData && tab.sortCol === c;
    const isPk = isData && isPrimaryKeyCol(tab, c);
    const pkIcon = isPk ? svg('key', 'inline-block mr-1 h-3 w-3 align-[-2px] text-amber-500') : '';
    const ind = isSorted ? `<span class="sort-ind">${tab.sortDir === 'DESC' ? '▼' : '▲'}</span>` : '';
    const cls = isData ? ' class="sortable"' : '';
    const title = isData ? `${c}${isPk ? ' (Primary Key · protected)' : ''} (click to sort)` : c;
    return `<th${cls} data-col="${esc(c)}" title="${esc(title)}"><span>${pkIcon}${esc(c)}${ind}</span><i class="rz"></i></th>`;
  }).join('');
  table.innerHTML = `<colgroup><col style="width:${rnW}px">${widths.map((w) => `<col style="width:${w}px">`).join('')}</colgroup>` +
    `<thead><tr><th class="rn"></th>${headerCells}</tr></thead><tbody></tbody>`;
  setW();

  if (isData) {
    table.querySelectorAll('th.sortable').forEach((th) => {
      th.onclick = (e) => {
        if (e.target.classList.contains('rz')) return;
        const col = th.dataset.col;
        if (tab.sortCol !== col) { tab.sortCol = col; tab.sortDir = 'ASC'; }
        else if (tab.sortDir === 'ASC') { tab.sortDir = 'DESC'; }
        else { tab.sortCol = ''; tab.sortDir = 'ASC'; }
        tab.offset = 0; loadTableData(tab);
      };
    });
  }

  table.querySelectorAll('th .rz').forEach((h, i) => {
    h.onmousedown = (e) => {
      e.preventDefault(); e.stopPropagation();
      const x0 = e.clientX, w0 = widths[i], col = table.querySelectorAll('col')[i + 1];
      const mv = (ev) => { widths[i] = Math.max(40, w0 + ev.clientX - x0); col.style.width = widths[i] + 'px'; setW(); };
      const up = () => { removeEventListener('mousemove', mv); removeEventListener('mouseup', up); };
      addEventListener('mousemove', mv); addEventListener('mouseup', up);
    };
  });

  const body = table.tBodies[0]; let shown = 0; let matchCount = 0;
  const buildTr = (rowIdx, vals, isInsert) => {
    const tr = document.createElement('tr');
    tr.dataset.r = String(rowIdx);
    const patch = !isInsert ? tab.staged?.updates?.get(rowIdx) : null;
    if (isInsert) tr.className = 'row-insert';
    else if (tab.staged?.deletes?.has(rowIdx)) tr.className = 'row-delete';

    const cells = vals.map((rawV, ci) => {
      const colName = r.columns[ci];
      const isDirty = Boolean(patch && Object.prototype.hasOwnProperty.call(patch, colName));
      const v = isDirty ? patch[colName] : rawV;
      const hit = searchTerm && v !== null && String(v).toLowerCase().includes(searchTerm);
      if (hit) matchCount++;
      const classes = [
        v === null ? 'null' : (typeof v === 'number' ? 'num' : ''),
        isDirty ? 'dirty' : '',
        hit ? 'match' : '',
      ].filter(Boolean).join(' ');
      const text = v === null ? 'NULL' : esc(v);
      const title = v === null ? 'NULL' : esc(v);
      const fk = isData && !isInsert && v !== null ? tab.fkMap?.get(colName) : null;
      const fkBtn = fk
        ? `<span class="fk-jump" data-fk-col="${esc(colName)}" title="Jump to ${esc(fk.refTable)}.${esc(fk.refCol)} = ${title}">↗</span>`
        : '';
      return `<td data-r="${rowIdx}" data-c="${ci}" class="${classes}" title="${title}">${text}${fkBtn}</td>`;
    }).join('');
    tr.innerHTML = `<td class="rn">${isInsert ? '+' : rowOffset + rowIdx + 1}</td>${cells}`;
    return tr;
  };

  const more = () => {
    const frag = document.createDocumentFragment();
    r.rows.slice(shown, shown + CHUNK).forEach((row, i) => frag.append(buildTr(shown + i, row, false)));
    shown = Math.min(r.rows.length, shown + CHUNK);
    if (shown === r.rows.length && tab.staged?.inserts?.length) {
      tab.staged.inserts.forEach((ins, idx) => {
        frag.append(buildTr(r.rows.length + idx, r.columns.map((c) => ins[c] ?? null), true));
      });
    }
    body.append(frag);
  };
  more(); box.append(table);

  // Cell selection (supports Cmd/Ctrl multi-select for Calc Bar + FK Jump Links)
  table.onclick = (e) => {
    const fkEl = e.target.closest('.fk-jump');
    if (fkEl && isData) {
      e.stopPropagation();
      const td = fkEl.closest('td');
      const rIdx = Number(td.dataset.r), cIdx = Number(td.dataset.c);
      const colName = fkEl.dataset.fkCol;
      const fk = tab.fkMap?.get(colName);
      const val = getEffectiveRow(tab, rIdx)?.[cIdx];
      if (fk && val !== null && val !== undefined) {
        const filter = QDFeatures.buildFilterClause(tab.type, [{ col: fk.refCol, op: '=', val }]);
        openTableData(tab.connId, tab.db, fk.refSchema || tab.schema, fk.refTable, filter);
        notify(`Jumped to ${fk.refTable} where ${fk.refCol} = ${val}`, 'info');
      }
      return;
    }
    const td = e.target.closest('td'); if (!td || td.classList.contains('rn')) return;
    const rIdx = Number(td.dataset.r), cIdx = Number(td.dataset.c);
    const val = getEffectiveRow(tab, rIdx)?.[cIdx] ?? null;
    const multi = e.metaKey || e.ctrlKey;
    if (!multi) {
      table.querySelectorAll('td.sel').forEach((x) => x.classList.remove('sel'));
      S.selectedCells = [{ rIdx, cIdx, value: val }];
      td.classList.add('sel');
    } else {
      if (td.classList.contains('sel')) {
        td.classList.remove('sel');
        S.selectedCells = S.selectedCells.filter((x) => !(x.rIdx === rIdx && x.cIdx === cIdx));
      } else {
        td.classList.add('sel');
        S.selectedCells.push({ rIdx, cIdx, value: val });
      }
    }
    S.selectedRowIdx = rIdx;
    updateCalcBar();
    if (S.inspectorOpen) renderInspector();
    box.focus();
  };

  // Double-click cell for inline editing on Data tabs (MH-01; Primary Keys protected; Date/Time pickers)
  table.ondblclick = (e) => {
    if (!editable) return;
    const td = e.target.closest('td'); if (!td || td.classList.contains('rn')) return;
    const rIdx = Number(td.dataset.r), cIdx = Number(td.dataset.c);
    const isInsert = rIdx >= r.rows.length;
    const colName = r.columns[cIdx];
    if (!isInsert && isPrimaryKeyCol(tab, colName)) {
      const msg = `Primary key column "${colName}" is protected and cannot be edited`;
      setStatus(msg, 'err');
      notify(msg, 'err');
      return;
    }
    const curVal = getEffectiveRow(tab, rIdx)?.[cIdx];
    const tKind = getColTemporalKind(tab, colName);
    const inp = document.createElement('input');
    inp.className = 'cell-edit';
    if (tKind) {
      inp.type = tKind === 'datetime' ? 'datetime-local' : tKind;
      if (tKind !== 'date') inp.step = '1';
      inp.value = QDFeatures.toPickerValue(tKind, curVal);
    } else {
      inp.value = curVal === null || curVal === undefined ? '' : String(curVal);
    }
    const initialInputVal = inp.value;
    td.classList.add('editing');
    td.textContent = '';
    td.append(inp);
    inp.focus();
    if (!tKind) inp.select();
    let done = false;
    const commit = () => {
      if (done) return; done = true;
      if (inp.value === initialInputVal) {
        renderResult(tab);
        return;
      }
      const next = tKind
        ? QDFeatures.fromPickerValue(tKind, inp.value)
        : (inp.value === '' && curVal === null ? null : inp.value);
      stageCellEdit(tab, rIdx, cIdx, next, isInsert);
    };
    const cancel = () => { if (done) return; done = true; renderResult(tab); };
    inp.onkeydown = (ev) => {
      if (ev.key === 'Enter') { ev.preventDefault(); commit(); }
      else if (ev.key === 'Escape') { ev.preventDefault(); cancel(); }
    };
    inp.onblur = commit;
  };

  // Right-click cell/row context menu (Copy as JSON/SQL/Markdown/TSV + NULL/EMPTY presets + Row actions)
  table.oncontextmenu = (e) => {
    const td = e.target.closest('td'); if (!td || td.classList.contains('rn')) return;
    e.preventDefault();
    const rIdx = Number(td.dataset.r), cIdx = Number(td.dataset.c);
    const isInsert = rIdx >= r.rows.length;
    S.selectedRowIdx = rIdx;
    const rowVals = getEffectiveRow(tab, rIdx);
    const cellVal = rowVals?.[cIdx];
    const tblName = tab.result?.qualifiedName || tab.table || 'table_name';

    const items = [
      { label: 'Inspect Row', icon: 'sidebar', shortcut: 'Space', onClick: () => toggleInspector(true) },
      '-',
      { label: 'Copy Cell Value', icon: 'copy', onClick: () => { navigator.clipboard.writeText(cellVal === null ? '' : String(cellVal)); setStatus('Copied cell value', 'ok'); } },
      { label: 'Copy Row as JSON', icon: 'copy', onClick: () => { navigator.clipboard.writeText(QDFeatures.formatRowsAs('json', r.columns, [rowVals], tblName)); setStatus('Copied row as JSON', 'ok'); } },
      { label: 'Copy Row as SQL INSERT', icon: 'code', onClick: () => { navigator.clipboard.writeText(QDFeatures.formatRowsAs('sql-insert', r.columns, [rowVals], tblName)); setStatus('Copied row as SQL INSERT', 'ok'); } },
      { label: 'Copy Row as Markdown', icon: 'copy', onClick: () => { navigator.clipboard.writeText(QDFeatures.formatRowsAs('markdown', r.columns, [rowVals], tblName)); setStatus('Copied row as Markdown', 'ok'); } },
      { label: 'Copy Row as TSV', icon: 'copy', onClick: () => { navigator.clipboard.writeText(QDFeatures.formatRowsAs('tsv', r.columns, [rowVals], tblName)); setStatus('Copied row as TSV', 'ok'); } },
    ];
    if (editable) {
      const colName = r.columns[cIdx];
      const cellEditable = isInsert || !isPrimaryKeyCol(tab, colName);
      const tKind = getColTemporalKind(tab, colName);
      items.push('-');
      if (cellEditable) {
        if (tKind) {
          items.push({ label: 'Set to NOW', icon: 'clock', onClick: () => stageCellEdit(tab, rIdx, cIdx, QDFeatures.nowForTemporal(tKind), isInsert) });
        }
        items.push({ label: 'Set Cell to NULL', icon: 'x', onClick: () => stageCellEdit(tab, rIdx, cIdx, null, isInsert) });
        if (!tKind) {
          items.push({ label: 'Set Cell to Empty ("")', icon: 'pencil', onClick: () => stageCellEdit(tab, rIdx, cIdx, '', isInsert) });
        }
      }
      items.push(
        { label: 'Duplicate Row', icon: 'copy', onClick: () => $('#dt-dup-row').click() },
        { label: tab.staged?.deletes?.has(rIdx) ? 'Undo Delete Row' : 'Delete Row', icon: 'trash', onClick: () => $('#dt-del-row').click() }
      );
    }
    showContextMenu(e.clientX, e.clientY, items);
  };

  box.tabIndex = 0;
  box.onkeydown = (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key === 'c') {
      const td = box.querySelector('td.sel'); if (td) navigator.clipboard.writeText(td.classList.contains('null') ? '' : td.title);
    } else if (e.key === ' ' && document.activeElement === box) {
      e.preventDefault(); toggleInspector();
    }
  };
  box.onscroll = () => { if (shown < r.rows.length && box.scrollTop + box.clientHeight > box.scrollHeight - 200) more(); };

  const searchNote = searchTerm ? ` · ${matchCount} match(es)` : '';
  if (isData) {
    const start = r.rows.length ? rowOffset + 1 : 0;
    const end = rowOffset + r.rows.length;
    setStatus(`${r.rows.length ? `Rows ${start}–${end}${r.hasMore ? '+' : ''}` : '0 rows'} · ${r.ms} ms${tab.sortCol ? ` · sorted by ${tab.sortCol} ${tab.sortDir}` : ''}${searchNote}`, 'ok');
  } else {
    setStatus(`${r.rows.length} row(s) · ${r.ms} ms${r.statements > 1 ? ` · last of ${r.statements} statements` : ''}${searchNote}`, 'ok');
  }
}

// In-grid search inputs
const onGridSearch = (val) => {
  S.gridSearch = val;
  $('#grid-search').value = val;
  $('#dt-grid-search').value = val;
  const t = activeTabObj();
  if (t?.result?.ok) renderResult(t);
};
$('#grid-search').oninput = (e) => onGridSearch(e.target.value);
$('#dt-grid-search').oninput = (e) => onGridSearch(e.target.value);

// Multi-format export dropdowns (MH-04)
function handleExportSelect(selEl) {
  const fmt = selEl.value;
  selEl.value = '';
  if (!fmt) return;
  const tab = activeTabObj();
  const r = tab?.result; if (!r?.ok) return;
  const tbl = r.qualifiedName || tab.table || 'result';
  const content = QDFeatures.formatRowsAs(fmt, r.columns, r.rows, tbl);
  const extMap = { csv: 'csv', tsv: 'tsv', json: 'json', markdown: 'md', 'sql-insert': 'sql' };
  const mimeMap = { csv: 'text/csv', tsv: 'text/tab-separated-values', json: 'application/json', markdown: 'text/markdown', 'sql-insert': 'text/plain' };
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([content], { type: mimeMap[fmt] || 'text/plain' }));
  a.download = `${tab.table || 'result'}.${extMap[fmt] || 'txt'}`;
  a.click();
  setStatus(`Exported ${r.rows.length} row(s) as ${fmt.toUpperCase()}`, 'ok');
}
$('#sel-export-sql').onchange = (e) => handleExportSelect(e.target);
$('#sel-export-data').onchange = (e) => handleExportSelect(e.target);

function setStatus(msg, kind = '') { const s = $('#status'); s.textContent = msg; s.classList.remove('ok', 'err'); if (kind) s.classList.add(kind); }

function notify(msg, kind = 'info') {
  const host = $('#toasts');
  if (!host) return;
  const el = document.createElement('div');
  el.className = `toast ${kind === 'ok' ? 'ok' : kind === 'err' ? 'err' : ''}`;
  const dotCls = kind === 'ok' ? 'bg-ok' : kind === 'err' ? 'bg-err' : 'bg-accent';
  el.innerHTML = `<span class="mt-1 h-2 w-2 flex-none rounded-full ${dotCls}"></span><span class="min-w-0 flex-1 break-words leading-snug">${esc(msg)}</span><button type="button" class="flex-none rounded p-0.5 text-muted hover:text-ink">${svg('x', 'h-3 w-3')}</button>`;
  const dismiss = () => el.remove();
  el.querySelector('button').onclick = dismiss;
  host.append(el);
  setTimeout(dismiss, kind === 'err' ? 6000 : 3200);
}

// ---------- Visual Multi-Condition Filter Builder (Goal 5) ----------
const FILTER_OPS = ['=', '!=', '>', '<', '>=', '<=', 'CONTAINS', 'IN', 'IS NULL', 'IS NOT NULL'];

function renderFilterBuilder(tab) {
  const bar = $('#filter-builder-bar');
  const open = Boolean(tab?.kind === 'data' && tab.filterBuilderOpen);
  bar.classList.toggle('hidden', !open);
  bar.classList.toggle('flex', open);
  if (!open) return;

  const cols = tab.result?.columns || [];
  if (!tab.filterRules?.length) tab.filterRules = [{ col: cols[0] || '', op: '=', val: '' }];
  const box = $('#fb-rows');
  box.innerHTML = '';

  tab.filterRules.forEach((rule, idx) => {
    const row = document.createElement('div');
    row.className = 'flex items-center gap-2';
    const hideVal = rule.op === 'IS NULL' || rule.op === 'IS NOT NULL';
    row.innerHTML = `
      <select data-k="col" class="input h-7 w-44 py-0.5 font-mono text-xs">
        ${cols.map((c) => `<option value="${esc(c)}" ${c === rule.col ? 'selected' : ''}>${esc(c)}</option>`).join('')}
      </select>
      <select data-k="op" class="input h-7 w-32 py-0.5 font-mono text-xs">
        ${FILTER_OPS.map((o) => `<option value="${o}" ${o === rule.op ? 'selected' : ''}>${o}</option>`).join('')}
      </select>
      <input data-k="val" class="input h-7 flex-1 py-0.5 font-mono text-xs ${hideVal ? 'hidden' : ''}" value="${esc(rule.val ?? '')}" placeholder="${rule.op === 'IN' ? 'a, b, c' : 'value…'}" />
      <button type="button" data-del="1" class="btn-icon h-7 w-7 text-muted hover:text-err" title="Remove condition">${svg('x', 'h-3.5 w-3.5')}</button>
    `;
    row.querySelector('[data-k="col"]').onchange = (e) => { rule.col = e.target.value; };
    row.querySelector('[data-k="op"]').onchange = (e) => { rule.op = e.target.value; renderFilterBuilder(tab); };
    const valInp = row.querySelector('[data-k="val"]');
    valInp.oninput = (e) => { rule.val = e.target.value; };
    valInp.onkeydown = (e) => { if (e.key === 'Enter') { e.preventDefault(); $('#fb-apply').click(); } };
    row.querySelector('[data-del]').onclick = () => {
      tab.filterRules.splice(idx, 1);
      renderFilterBuilder(tab);
    };
    box.append(row);
  });
}

$('#dt-filter-builder-btn').onclick = () => {
  const tab = activeDataTab(); if (!tab) return;
  tab.filterBuilderOpen = !tab.filterBuilderOpen;
  renderFilterBuilder(tab);
};
$('#fb-add').onclick = () => {
  const tab = activeDataTab(); if (!tab) return;
  const cols = tab.result?.columns || [];
  tab.filterRules = tab.filterRules || [];
  tab.filterRules.push({ col: cols[0] || '', op: '=', val: '' });
  renderFilterBuilder(tab);
};
$('#fb-clear').onclick = () => {
  const tab = activeDataTab(); if (!tab) return;
  tab.filterRules = [];
  tab.filter = '';
  tab.offset = 0;
  $('#dt-filter').value = '';
  $('#dt-filter-clear').classList.add('hidden');
  renderFilterBuilder(tab);
  loadTableData(tab);
};
$('#fb-apply').onclick = () => {
  const tab = activeDataTab(); if (!tab) return;
  const clause = QDFeatures.buildFilterClause(tab.type, tab.filterRules || []);
  tab.filter = clause;
  tab.offset = 0;
  $('#dt-filter').value = clause;
  $('#dt-filter-clear').classList.toggle('hidden', !clause);
  loadTableData(tab);
};

// ---------- Live Activity, Locks & Storage Monitor (Goal 2) ----------
let actTab = 'sessions';
let actData = null;

async function openActivityDialog() {
  if (!S.activeConn || !S.connected.has(S.activeConn)) {
    return notify('Connect to a database first to view Live Activity', 'err');
  }
  const c = S.conns.find((x) => x.id === S.activeConn);
  $('#act-conn-label').textContent = `${c?.name || 'Connection'}${S.activeDb ? ' · ' + S.activeDb : ''}`;
  $('#activity-dialog').showModal();
  await refreshActivity();
}

async function refreshActivity() {
  const body = $('#act-body');
  body.innerHTML = `<div class="py-10 text-center text-xs text-muted">Loading live activity…</div>`;
  const r = await api.activity(S.activeConn, S.activeDb);
  if (!r.ok) {
    body.innerHTML = `<div class="error">${esc(r.error)}</div>`;
    return;
  }
  actData = r;
  renderActivityTab();
}

function renderActivityTab() {
  document.querySelectorAll('#act-tabs .dlg-tab').forEach((b) => b.classList.toggle('on', b.dataset.actTab === actTab));
  const body = $('#act-body');
  if (!actData) return;

  if (actTab === 'sessions') {
    const items = actData.sessions || [];
    if (!items.length) { body.innerHTML = '<div class="py-10 text-center text-xs text-muted">No active sessions found</div>'; return; }
    body.innerHTML = '<div class="space-y-2.5"></div>';
    const wrap = body.firstElementChild;
    items.forEach((s) => {
      const card = document.createElement('div');
      card.className = 'rounded-xl border border-line bg-panel p-3.5 text-xs shadow-sm';
      card.innerHTML = `
        <div class="flex items-start justify-between gap-3">
          <div class="min-w-0 flex-1">
            <div class="flex flex-wrap items-center gap-2 text-[11px] text-muted">
              <span class="rounded bg-elevated px-1.5 py-0.5 font-mono font-semibold text-ink">PID ${esc(s.pid)}</span>
              <span>${esc(s.user || '')}</span>
              ${s.database ? `<span>· ${esc(s.database)}</span>` : ''}
              ${s.state ? `<span class="rounded bg-accent/15 px-1.5 py-0.5 text-[10px] text-accent">${esc(s.state)}</span>` : ''}
              ${s.duration_s !== null && s.duration_s !== undefined ? `<span class="font-mono">${esc(s.duration_s)}s</span>` : ''}
            </div>
            ${s.query ? `<pre class="mt-2 max-h-20 overflow-auto whitespace-pre-wrap rounded-lg border border-line/70 bg-bg/70 px-2.5 py-1.5 font-mono text-[11px] text-ink">${esc(s.query)}</pre>` : ''}
          </div>
          ${actData.canKill ? `<button type="button" data-kill="1" class="btn h-7 flex-none border-err/40 text-xs text-err hover:bg-err/10">Kill</button>` : ''}
        </div>
      `;
      card.querySelector('[data-kill]')?.addEventListener('click', async () => {
        if (!confirm(`Terminate session PID ${s.pid}?`)) return;
        const kr = await api.killSession(S.activeConn, S.activeDb, s.pid);
        if (!kr.ok) return notify(kr.error, 'err');
        notify(`Terminated session ${s.pid}`, 'ok');
        refreshActivity();
      });
      wrap.append(card);
    });
    return;
  }

  if (actTab === 'locks') {
    const items = actData.locks || [];
    if (!items.length) {
      body.innerHTML = '<div class="py-10 text-center text-xs text-ok">No blocking locks detected ✓</div>';
      return;
    }
    body.innerHTML = '<div class="space-y-2.5"></div>';
    const wrap = body.firstElementChild;
    items.forEach((lk) => {
      const card = document.createElement('div');
      card.className = 'rounded-xl border border-err/30 bg-panel p-3.5 text-xs';
      card.innerHTML = `
        <div class="flex items-center justify-between">
          <span class="font-semibold text-err">PID ${esc(lk.blocked_pid)} blocked by PID ${esc(lk.blocking_pid || '?')}</span>
          ${actData.canKill && lk.blocking_pid ? `<button type="button" data-kill-blk="1" class="btn h-7 border-err/40 text-xs text-err">Kill Blocker</button>` : ''}
        </div>
        ${lk.blocked_query ? `<div class="mt-2 text-[11px] text-muted">Blocked: <code class="font-mono text-ink">${esc(lk.blocked_query)}</code></div>` : ''}
        ${lk.blocking_query ? `<div class="mt-1 text-[11px] text-muted">Blocker: <code class="font-mono text-ink">${esc(lk.blocking_query)}</code></div>` : ''}
      `;
      card.querySelector('[data-kill-blk]')?.addEventListener('click', async () => {
        if (!confirm(`Terminate blocking PID ${lk.blocking_pid}?`)) return;
        const kr = await api.killSession(S.activeConn, S.activeDb, lk.blocking_pid);
        if (!kr.ok) return notify(kr.error, 'err');
        notify(`Terminated blocking PID ${lk.blocking_pid}`, 'ok');
        refreshActivity();
      });
      wrap.append(card);
    });
    return;
  }

  // Table Sizes / Storage
  const items = actData.storage || [];
  if (!items.length) { body.innerHTML = '<div class="py-10 text-center text-xs text-muted">No table storage metrics available for this engine</div>'; return; }
  const cols = Object.keys(items[0]);
  body.innerHTML = `
    <div class="overflow-auto rounded-xl border border-line bg-panel">
      <table class="w-full border-collapse font-mono text-xs">
        <thead><tr class="border-b border-line bg-elevated text-left text-[11px] text-muted">${cols.map((c) => `<th class="px-3 py-2">${esc(c)}</th>`).join('')}</tr></thead>
        <tbody class="divide-y divide-line">${items.map((r) => `<tr>${cols.map((c) => `<td class="px-3 py-2">${esc(r[c] ?? '')}</td>`).join('')}</tr>`).join('')}</tbody>
      </table>
    </div>
  `;
}

$('#btn-activity').onclick = openActivityDialog;
$('#act-refresh').onclick = refreshActivity;
$('#act-close').onclick = () => $('#activity-dialog').close();
document.querySelectorAll('#act-tabs .dlg-tab').forEach((b) => {
  b.onclick = () => { actTab = b.dataset.actTab; renderActivityTab(); };
});

// ---------- CSV / JSON Import Wizard (Goal 6) ----------
let importFileMeta = null;

function openImportDialog() {
  if (!S.activeConn || !S.connected.has(S.activeConn)) {
    return notify('Connect to a database first to import data', 'err');
  }
  importFileMeta = null;
  $('#imp-file-info').textContent = 'No file selected';
  $('#imp-table').value = '';
  $('#imp-create').checked = false;
  $('#imp-preview').innerHTML = 'Select a CSV or JSON file to preview columns and rows.';
  $('#imp-msg').textContent = '';
  $('#imp-run').disabled = true;
  $('#import-dialog').showModal();
}

$('#btn-import').onclick = openImportDialog;
$('#imp-close').onclick = () => $('#import-dialog').close();
$('#imp-cancel').onclick = () => $('#import-dialog').close();
$('#imp-pick').onclick = async () => {
  const res = await api.pickImportFile();
  if (!res) return;
  if (!res.ok) {
    $('#imp-msg').className = 'min-h-[16px] text-xs text-err';
    $('#imp-msg').textContent = res.error;
    return;
  }
  importFileMeta = res;
  $('#imp-file-info').textContent = `${res.fileName} (${res.format.toUpperCase()} · ${res.totalRows.toLocaleString()} rows · ${res.columns.length} cols)`;
  if (!$('#imp-table').value) {
    $('#imp-table').value = res.fileName.replace(/\.[^.]+$/, '').replace(/[^a-zA-Z0-9_]/g, '_').toLowerCase();
  }
  $('#imp-run').disabled = false;
  $('#imp-msg').textContent = '';
  const head = res.columns.map((c) => `<th class="px-2.5 py-1.5 text-left">${esc(c)}</th>`).join('');
  const body = (res.previewRows || []).map((row) =>
    `<tr class="border-t border-line/60">${row.map((v) => `<td class="max-w-[160px] truncate px-2.5 py-1">${v === null ? '<span class="italic opacity-60">NULL</span>' : esc(v)}</td>`).join('')}</tr>`
  ).join('');
  $('#imp-preview').innerHTML = `<table class="w-full font-mono text-[11px]"><thead><tr class="bg-elevated text-muted">${head}</tr></thead><tbody>${body}</tbody></table>`;
};
$('#imp-run').onclick = async () => {
  if (!importFileMeta) return;
  const table = $('#imp-table').value.trim();
  if (!table) {
    $('#imp-msg').className = 'min-h-[16px] text-xs text-err';
    $('#imp-msg').textContent = 'Enter a target table name.';
    return;
  }
  $('#imp-run').disabled = true;
  $('#imp-msg').className = 'min-h-[16px] text-xs text-muted';
  $('#imp-msg').textContent = `Importing ${importFileMeta.totalRows.toLocaleString()} rows…`;
  const r = await api.importFile(S.activeConn, S.activeDb, S.activeSchema, table, importFileMeta.filePath, {
    createTable: $('#imp-create').checked,
  });
  $('#imp-run').disabled = false;
  if (!r.ok) {
    $('#imp-msg').className = 'min-h-[16px] text-xs text-err';
    $('#imp-msg').textContent = r.error;
    notify('Import failed: ' + r.error, 'err');
    return;
  }
  $('#import-dialog').close();
  notify(`Imported ${r.inserted.toLocaleString()} row(s) into ${r.table} (${r.ms} ms)`, 'ok');
  if (S.activeConn && S.activeDb && S.activeSchema) {
    const sk = `sc:${S.activeConn}:${S.activeDb}:${S.activeSchema}`;
    S.cache.delete(sk);
    load(sk, loadObjects(S.activeConn, S.activeDb, S.activeSchema));
  }
};

// ---------- Schema Diff & Result Set Diff (Goal 7) ----------
let diffMode = 'schema';

function populateDiffSelectors() {
  // Loaded schemas across all connected databases
  const sa = $('#diff-schema-a'), sb = $('#diff-schema-b');
  sa.innerHTML = sb.innerHTML = '';
  const schemas = [];
  for (const [k, v] of S.cache) {
    if (!v?.ok || !k.startsWith('db:')) continue;
    const [, connId, db] = k.split(':');
    const c = S.conns.find((x) => x.id === connId);
    (v.items || []).forEach((s) => {
      schemas.push({ val: JSON.stringify({ connId, db, schema: s }), label: `${c?.name || connId} · ${db}.${s}` });
    });
  }
  if (!schemas.length) {
    sa.append(opt('', 'Connect & expand a database first'));
    sb.append(opt('', 'Connect & expand a database first'));
  } else {
    schemas.forEach((item, idx) => {
      sa.append(opt(item.val, item.label, idx === 0));
      sb.append(opt(item.val, item.label, idx === Math.min(1, schemas.length - 1)));
    });
  }

  // Open tabs with results
  const ta = $('#diff-tab-a'), tb = $('#diff-tab-b');
  ta.innerHTML = tb.innerHTML = '';
  const resultTabs = S.tabs.filter((t) => t.result?.ok && t.result.columns?.length);
  if (!resultTabs.length) {
    ta.append(opt('', 'Run queries or open Data tabs first'));
    tb.append(opt('', 'Run queries or open Data tabs first'));
  } else {
    resultTabs.forEach((t, idx) => {
      const lbl = `${t.title} (${t.result.rows.length} rows)`;
      ta.append(opt(t.id, lbl, idx === 0));
      tb.append(opt(t.id, lbl, idx === Math.min(1, resultTabs.length - 1)));
    });
  }
}

function openDiffDialog() {
  populateDiffSelectors();
  $('#diff-output').innerHTML = 'Choose two schemas or result tabs and click Compare.';
  $('#diff-dialog').showModal();
}

$('#btn-diff').onclick = openDiffDialog;
$('#diff-close').onclick = () => $('#diff-dialog').close();
document.querySelectorAll('#diff-tabs .dlg-tab').forEach((b) => {
  b.onclick = () => {
    diffMode = b.dataset.diffTab;
    document.querySelectorAll('#diff-tabs .dlg-tab').forEach((x) => x.classList.toggle('on', x.dataset.diffTab === diffMode));
    $('#diff-schema-controls').classList.toggle('hidden', diffMode !== 'schema');
    $('#diff-schema-controls').classList.toggle('flex', diffMode === 'schema');
    $('#diff-results-controls').classList.toggle('hidden', diffMode !== 'results');
    $('#diff-results-controls').classList.toggle('flex', diffMode === 'results');
  };
});

$('#diff-run-schema').onclick = async () => {
  const aVal = $('#diff-schema-a').value, bVal = $('#diff-schema-b').value;
  if (!aVal || !bVal) return notify('Select two connected schemas to compare', 'err');
  const out = $('#diff-output');
  out.innerHTML = 'Comparing schemas…';
  const r = await api.schemaDiff(JSON.parse(aVal), JSON.parse(bVal));
  if (!r.ok) { out.innerHTML = `<div class="error">${esc(r.error)}</div>`; return; }

  const sec = (title, colorCls, items) => items.length
    ? `<div class="mb-3"><div class="mb-1 text-[11px] font-bold uppercase ${colorCls}">${esc(title)} (${items.length})</div><div class="flex flex-wrap gap-1.5">${items.map((t) => `<span class="rounded-md border border-line bg-panel px-2 py-0.5 font-mono text-xs">${esc(t)}</span>`).join('')}</div></div>`
    : '';

  const altHtml = r.altered.length
    ? `<div class="mb-2"><div class="mb-1.5 text-[11px] font-bold uppercase text-amber-600 dark:text-amber-400">Altered Tables (${r.altered.length})</div><div class="space-y-2">${r.altered.map((a) => `
      <div class="rounded-lg border border-line bg-panel p-3">
        <div class="font-mono text-xs font-semibold text-ink">${esc(a.table)}</div>
        ${a.onlyInA.length ? `<div class="mt-1 text-[11px] text-ok">+ Only in A: ${a.onlyInA.map(esc).join(', ')}</div>` : ''}
        ${a.onlyInB.length ? `<div class="mt-1 text-[11px] text-err">− Only in B: ${a.onlyInB.map(esc).join(', ')}</div>` : ''}
        ${a.changed.map((ch) => `<div class="mt-1 font-mono text-[11px] text-amber-600 dark:text-amber-400">~ ${esc(ch.name)}: ${esc(ch.aType)} → ${esc(ch.bType)}</div>`).join('')}
      </div>
    `).join('')}</div></div>`
    : '';

  const allSame = !r.onlyInA.length && !r.onlyInB.length && !r.altered.length;
  out.innerHTML = `
    <div class="mb-3 flex items-center gap-3 text-xs">
      <span class="font-semibold text-ink">A: ${r.totalA} tables</span>
      <span class="font-semibold text-ink">B: ${r.totalB} tables</span>
      <span class="text-ok">Identical: ${r.identicalCount}</span>
    </div>
    ${allSame ? '<div class="rounded-xl border border-ok/40 bg-ok/10 p-4 text-ok">Both schemas are identical ✓</div>' : ''}
    ${sec('Only in Source (A)', 'text-ok', r.onlyInA)}
    ${sec('Only in Target (B)', 'text-err', r.onlyInB)}
    ${altHtml}
  `;
};

$('#diff-run-results').onclick = () => {
  const idA = $('#diff-tab-a').value, idB = $('#diff-tab-b').value;
  const tabA = S.tabs.find((t) => t.id === idA), tabB = S.tabs.find((t) => t.id === idB);
  if (!tabA?.result?.ok || !tabB?.result?.ok) return notify('Select two tabs with loaded results', 'err');
  const d = QDFeatures.diffResultSets(tabA.result, tabB.result);
  const out = $('#diff-output');
  const allSame = !d.onlyInA.length && !d.onlyInB.length && d.columnsMatch;
  const renderRows = (title, cls, cols, list) => !list.length ? '' : `
    <div class="mt-3">
      <div class="mb-1 text-[11px] font-bold uppercase ${cls}">${esc(title)} (${list.length})</div>
      <div class="max-h-44 overflow-auto rounded-lg border border-line bg-panel">
        <table class="w-full font-mono text-[11px]">
          <thead><tr class="bg-elevated text-left text-muted"><th class="px-2 py-1">#</th>${cols.map((c) => `<th class="px-2 py-1">${esc(c)}</th>`).join('')}</tr></thead>
          <tbody>${list.slice(0, 50).map((x) => `<tr class="border-t border-line/60"><td class="px-2 py-1 text-muted">${x.idx}</td>${x.row.map((v) => `<td class="max-w-[160px] truncate px-2 py-1">${v === null ? 'NULL' : esc(v)}</td>`).join('')}</tr>`).join('')}</tbody>
        </table>
      </div>
    </div>
  `;
  out.innerHTML = `
    <div class="mb-3 flex flex-wrap items-center gap-3 text-xs">
      <span class="font-semibold text-ink">A: ${d.totalA} rows</span>
      <span class="font-semibold text-ink">B: ${d.totalB} rows</span>
      <span class="text-ok">Identical: ${d.identicalCount}</span>
      <span class="text-amber-600 dark:text-amber-400">Only in A: ${d.onlyInA.length}</span>
      <span class="text-err">Only in B: ${d.onlyInB.length}</span>
    </div>
    ${allSame ? '<div class="rounded-xl border border-ok/40 bg-ok/10 p-4 text-ok">Both result sets are 100% identical ✓</div>' : ''}
    ${renderRows('Rows Only in A', 'text-ok', d.colsA, d.onlyInA)}
    ${renderRows('Rows Only in B', 'text-err', d.colsB, d.onlyInB)}
  `;
};

// ---------- Saved Consoles Modal ----------
const CONSOLES_PAGE_SIZE = 5;
let consolesPage = 0;

async function openConsolesDialog() {
  await loadSavedConsoles();
  consolesPage = 0;
  $('#consoles-search').value = '';
  renderConsolesList();
  $('#consoles-dialog').showModal();
  setTimeout(() => $('#consoles-search').focus(), 20);
}

function renderConsolesList() {
  const box = $('#consoles-list');
  const term = ($('#consoles-search').value || '').trim().toLowerCase();
  const filtered = S.savedConsoles.filter((c) =>
    !term || c.name.toLowerCase().includes(term) || (c.connName || '').toLowerCase().includes(term) || c.sql.toLowerCase().includes(term)
  );
  const totalPages = Math.max(1, Math.ceil(filtered.length / CONSOLES_PAGE_SIZE));
  if (consolesPage >= totalPages) consolesPage = totalPages - 1;
  if (consolesPage < 0) consolesPage = 0;

  const start = consolesPage * CONSOLES_PAGE_SIZE;
  const pageItems = filtered.slice(start, start + CONSOLES_PAGE_SIZE);

  $('#consoles-page-info').textContent = filtered.length
    ? `Showing ${start + 1}–${start + pageItems.length} of ${filtered.length} · Page ${consolesPage + 1} / ${totalPages}`
    : '0 saved consoles';
  $('#consoles-prev').disabled = consolesPage <= 0;
  $('#consoles-next').disabled = consolesPage >= totalPages - 1 || !filtered.length;

  if (!pageItems.length) {
    box.innerHTML = '<div class="py-12 text-center text-xs text-muted">No saved consoles yet. Click "Save Console" in the SQL toolbar (or right-click a console tab) to save one.</div>';
    return;
  }

  box.innerHTML = '';
  pageItems.forEach((con) => {
    const card = document.createElement('div');
    card.className = 'group rounded-xl border border-line bg-panel p-4 shadow-sm transition hover:border-accent/40';
    const updated = con.updatedAt ? new Date(con.updatedAt).toLocaleString() : '';
    card.innerHTML = `
      <div class="flex items-start gap-3">
        <div class="min-w-0 flex-1 cursor-pointer" data-open="1">
          <div class="mb-2 flex flex-wrap items-center gap-2">
            <span class="text-xs font-semibold text-ink">${esc(con.name)}</span>
            ${con.connName ? `<span class="rounded bg-elevated px-1.5 py-0.5 text-[10px] text-muted">${esc(con.connName)}${con.db ? ' · ' + esc(con.db) : ''}</span>` : ''}
            ${updated ? `<span class="ml-auto text-[11px] text-muted">${esc(updated)}</span>` : ''}
          </div>
          <pre class="max-h-24 overflow-auto whitespace-pre-wrap rounded-lg border border-line/70 bg-bg/70 px-3 py-2 font-mono text-xs leading-relaxed text-ink">${esc(con.sql || '-- (empty console)')}</pre>
        </div>
        <div class="flex flex-none items-center gap-1">
          <button type="button" data-rename="1" class="btn-icon h-8 w-8 text-muted hover:text-ink" title="Rename console">${svg('pencil', 'h-3.5 w-3.5')}</button>
          <button type="button" data-remove="1" class="btn-icon h-8 w-8 text-muted hover:text-err" title="Delete saved console">${svg('trash', 'h-3.5 w-3.5')}</button>
        </div>
      </div>
    `;
    card.querySelector('[data-open]').onclick = () => {
      $('#consoles-dialog').close();
      const existing = S.tabs.find((t) => t.kind === 'console' && t.savedConsoleId === con.id);
      if (existing) return activateTab(existing.id);
      const tab = newTab(con.sql, false);
      if (tab) {
        tab.title = con.name;
        tab.savedConsoleId = con.id;
        tab.connId = con.connId || tab.connId;
        tab.db = con.db || tab.db;
        tab.schema = con.schema || tab.schema;
        renderTabs(); scheduleSaveTabs();
      }
    };
    card.querySelector('[data-rename]').onclick = async (e) => {
      e.stopPropagation();
      const res = await promptDialog({
        title: 'Rename Saved Console',
        submitLabel: 'Rename',
        fields: [{ key: 'name', label: 'Console name', value: con.name, required: true }],
      });
      if (!res?.name) return;
      await api.saveConsole({ ...con, name: res.name });
      await loadSavedConsoles();
      const openTab = S.tabs.find((t) => t.savedConsoleId === con.id);
      if (openTab) { openTab.title = res.name; renderTabs(); scheduleSaveTabs(); }
      renderConsolesList();
      notify(`Renamed console to "${res.name}"`, 'ok');
    };
    card.querySelector('[data-remove]').onclick = async (e) => {
      e.stopPropagation();
      await api.deleteConsole(con.id);
      await loadSavedConsoles();
      const openTab = S.tabs.find((t) => t.savedConsoleId === con.id);
      if (openTab) { openTab.savedConsoleId = null; renderTabs(); }
      renderConsolesList();
      notify(`Deleted saved console "${con.name}"`, 'info');
    };
    box.append(card);
  });
}

$('#btn-consoles').onclick = openConsolesDialog;
$('#consoles-search').oninput = () => { consolesPage = 0; renderConsolesList(); };
$('#consoles-prev').onclick = () => { if (consolesPage > 0) { consolesPage--; renderConsolesList(); } };
$('#consoles-next').onclick = () => { consolesPage++; renderConsolesList(); };
$('#consoles-close').onclick = () => $('#consoles-dialog').close();

// ---------- Query History Modal (MH-06) ----------
const HISTORY_PAGE_SIZE = 5;
let historyCache = [];
let historyPage = 0;

async function openHistoryDialog() {
  await loadFavorites();
  historyCache = (await api.listHistory()) || [];
  historyPage = 0;
  $('#history-search').value = '';
  renderHistoryList();
  $('#history-dialog').showModal();
  setTimeout(() => $('#history-search').focus(), 20);
}

function isSqlFavorited(sql) {
  const norm = String(sql || '').trim();
  return (S.favorites || []).some((f) => String(f.sql || '').trim() === norm);
}

function renderHistoryList() {
  const box = $('#history-list');
  const term = ($('#history-search').value || '').trim().toLowerCase();
  const filtered = historyCache.filter((h) => !term || h.sql.toLowerCase().includes(term) || (h.connName || '').toLowerCase().includes(term));
  const totalPages = Math.max(1, Math.ceil(filtered.length / HISTORY_PAGE_SIZE));
  if (historyPage >= totalPages) historyPage = totalPages - 1;
  if (historyPage < 0) historyPage = 0;

  const start = historyPage * HISTORY_PAGE_SIZE;
  const pageItems = filtered.slice(start, start + HISTORY_PAGE_SIZE);

  $('#history-page-info').textContent = filtered.length
    ? `Showing ${start + 1}–${start + pageItems.length} of ${filtered.length} · Page ${historyPage + 1} / ${totalPages}`
    : '0 queries';
  $('#history-prev').disabled = historyPage <= 0;
  $('#history-next').disabled = historyPage >= totalPages - 1 || !filtered.length;

  if (!pageItems.length) {
    box.innerHTML = '<div class="py-12 text-center text-xs text-muted">No query history found</div>';
    return;
  }

  box.innerHTML = '';
  pageItems.forEach((h) => {
    const starred = isSqlFavorited(h.sql);
    const card = document.createElement('div');
    card.className = 'group rounded-xl border border-line bg-panel p-4 shadow-sm transition hover:border-accent/40';
    const time = new Date(h.ts).toLocaleString();
    card.innerHTML = `
      <div class="flex items-start gap-3">
        <span class="mt-1.5 h-2 w-2 flex-none rounded-full ${h.ok ? 'bg-ok' : 'bg-err'}" title="${h.ok ? 'Succeeded' : 'Failed'}"></span>
        <div class="min-w-0 flex-1 cursor-pointer" data-open="1">
          <pre class="max-h-24 overflow-auto whitespace-pre-wrap rounded-lg border border-line/70 bg-bg/70 px-3 py-2 font-mono text-xs leading-relaxed text-ink">${esc(h.sql)}</pre>
          <div class="mt-2.5 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[11px] text-muted">
            <span class="font-medium text-ink/80">${esc(h.connName || 'Unknown')}</span>
            ${h.db ? `<span>· ${esc(h.db)}</span>` : ''}
            <span>· ${h.ms} ms</span>
            <span>· ${esc(time)}</span>
            ${h.error ? `<span class="truncate text-err">· ${esc(h.error)}</span>` : ''}
          </div>
        </div>
        <button type="button" data-fav="1" class="btn-icon h-8 w-8 flex-none ${starred ? 'text-amber-500' : 'text-muted hover:text-amber-500'}" title="${starred ? 'Saved in Favorites' : 'Add to Favorites'}">
          ${svg('star', 'h-4 w-4' + (starred ? ' fill-amber-500' : ''))}
        </button>
      </div>
    `;
    card.querySelector('[data-open]').onclick = () => {
      $('#history-dialog').close();
      newTab(h.sql, false);
    };
    card.querySelector('[data-fav]').onclick = async (e) => {
      e.stopPropagation();
      const existing = (S.favorites || []).find((f) => String(f.sql || '').trim() === String(h.sql || '').trim());
      if (existing) {
        await api.deleteFavorite(existing.id);
        await loadFavorites();
        renderHistoryList();
        notify(`Removed "${existing.name}" from Favorites`, 'info');
        return;
      }
      const firstLine = h.sql.replace(/\s+/g, ' ').trim().slice(0, 42);
      const favName = firstLine + (h.sql.trim().length > 42 ? '…' : '');
      await api.saveFavorite({ name: favName, sql: h.sql });
      await loadFavorites();
      renderHistoryList();
      notify(`Added to Favorites: "${favName}"`, 'ok');
    };
    box.append(card);
  });
}

$('#btn-history').onclick = openHistoryDialog;
$('#history-search').oninput = () => { historyPage = 0; renderHistoryList(); };
$('#history-prev').onclick = () => { if (historyPage > 0) { historyPage--; renderHistoryList(); } };
$('#history-next').onclick = () => { historyPage++; renderHistoryList(); };
$('#history-clear').onclick = async () => {
  if (!confirm('Clear all query history?')) return;
  await api.clearHistory(); historyCache = []; historyPage = 0; renderHistoryList();
};
$('#history-close').onclick = () => $('#history-dialog').close();

// ---------- Saved Favorites & Snippets Modal (MH-07) ----------
const FAV_PAGE_SIZE = 5;
let favPage = 0;

async function openFavoritesDialog() {
  await loadFavorites();
  favPage = 0;
  $('#fav-search').value = '';
  renderFavoritesList();
  $('#favorites-dialog').showModal();
  setTimeout(() => $('#fav-search').focus(), 20);
}

function renderFavoritesList() {
  const box = $('#fav-list');
  const term = ($('#fav-search').value || '').trim().toLowerCase();
  const filtered = S.favorites.filter((f) =>
    !term || f.name.toLowerCase().includes(term) || (f.trigger || '').toLowerCase().includes(term) || f.sql.toLowerCase().includes(term)
  );
  const totalPages = Math.max(1, Math.ceil(filtered.length / FAV_PAGE_SIZE));
  if (favPage >= totalPages) favPage = totalPages - 1;
  if (favPage < 0) favPage = 0;

  const start = favPage * FAV_PAGE_SIZE;
  const pageItems = filtered.slice(start, start + FAV_PAGE_SIZE);

  $('#fav-page-info').textContent = filtered.length
    ? `Showing ${start + 1}–${start + pageItems.length} of ${filtered.length} · Page ${favPage + 1} / ${totalPages}`
    : '0 favorites';
  $('#fav-prev').disabled = favPage <= 0;
  $('#fav-next').disabled = favPage >= totalPages - 1 || !filtered.length;

  if (!pageItems.length) {
    box.innerHTML = '<div class="py-12 text-center text-xs text-muted">No saved favorites yet. Click "Fav" in the SQL toolbar or ★ in Query History to save one.</div>';
    return;
  }

  box.innerHTML = '';
  pageItems.forEach((f) => {
    const card = document.createElement('div');
    card.className = 'group rounded-xl border border-line bg-panel p-4 shadow-sm transition hover:border-accent/40';
    const updated = f.updatedAt ? new Date(f.updatedAt).toLocaleString() : '';
    card.innerHTML = `
      <div class="flex items-start gap-3">
        <div class="min-w-0 flex-1 cursor-pointer" data-open="1">
          <div class="mb-2 flex flex-wrap items-center gap-2">
            <span class="text-xs font-semibold text-ink">${esc(f.name)}</span>
            ${f.trigger ? `<code class="rounded bg-accent/15 px-1.5 py-0.5 font-mono text-[10px] font-medium text-accent">${esc(f.trigger)}</code>` : ''}
            ${updated ? `<span class="ml-auto text-[11px] text-muted">${esc(updated)}</span>` : ''}
          </div>
          <pre class="max-h-24 overflow-auto whitespace-pre-wrap rounded-lg border border-line/70 bg-bg/70 px-3 py-2 font-mono text-xs leading-relaxed text-ink">${esc(f.sql)}</pre>
        </div>
        <button type="button" data-remove="1" class="btn-icon h-8 w-8 flex-none text-amber-500 hover:text-err" title="Remove from Favorites">
          ${svg('trash', 'h-4 w-4')}
        </button>
      </div>
    `;
    card.querySelector('[data-open]').onclick = () => {
      $('#favorites-dialog').close();
      const tab = newTab(f.sql, false);
      if (tab) { tab.title = f.name; renderTabs(); }
    };
    card.querySelector('[data-remove]').onclick = async (e) => {
      e.stopPropagation();
      await api.deleteFavorite(f.id);
      await loadFavorites();
      renderFavoritesList();
      notify(`Removed "${f.name}" from Favorites`, 'info');
    };
    box.append(card);
  });
}

$('#btn-favorites').onclick = openFavoritesDialog;
$('#fav-search').oninput = () => { favPage = 0; renderFavoritesList(); };
$('#fav-prev').onclick = () => { if (favPage > 0) { favPage--; renderFavoritesList(); } };
$('#fav-next').onclick = () => { favPage++; renderFavoritesList(); };
$('#fav-close').onclick = () => $('#favorites-dialog').close();

$('#btn-star-sql').onclick = async () => {
  const tab = activeTabObj();
  if (!tab || tab.kind !== 'console' || !tab.model) return;
  const sql = tab.model.getValue().trim();
  if (!sql) return notify('Write a query first to save as favorite', 'err');
  const res = await promptDialog({
    title: 'Save Favorite / Snippet',
    submitLabel: 'Save Favorite',
    fields: [
      { key: 'name', label: 'Favorite name', value: tab.title, placeholder: 'e.g. Active Users', required: true },
      { key: 'trigger', label: 'Autocomplete snippet keyword', value: '', placeholder: 'e.g. selu', optional: true },
    ],
  });
  if (!res?.name) return;
  await api.saveFavorite({ name: res.name, trigger: res.trigger || '', sql });
  await loadFavorites();
  setStatus(`Saved favorite "${res.name}"${res.trigger ? ` (trigger: ${res.trigger})` : ''}`, 'ok');
  notify(`Saved favorite "${res.name}"`, 'ok');
};

// ---------- Quick Switcher / Search Everywhere (Cmd/Ctrl+P) (MH-14) ----------
let quickItems = [];
let quickIdx = 0;

function collectQuickItems(query) {
  const q = query.trim().toLowerCase();
  const out = [];
  // Connections
  S.conns.forEach((c) => {
    out.push({ icon: 'server', label: c.name || c.database, sub: `Connection · ${connSubtitle(c)}`, run: () => (S.connected.has(c.id) ? setActive(c.id, c.database) : connect(c.id)) });
  });
  // Loaded tables & views
  for (const [k, v] of S.cache) {
    if (!v?.ok || !k.startsWith('sc:')) continue;
    const [, connId, db, schema] = k.split(':');
    [...(v.tables || []), ...(v.views || []), ...(v.matviews || [])].forEach((name) => {
      out.push({ icon: 'table', label: name, sub: `${db}.${schema} · View Data`, run: () => openTableData(connId, db, schema, name) });
    });
  }
  // Saved Consoles
  (S.savedConsoles || []).forEach((con) => {
    out.push({
      icon: 'code', label: con.name, sub: `Saved Console${con.connName ? ' · ' + con.connName : ''}`,
      run: () => {
        const existing = S.tabs.find((t) => t.kind === 'console' && t.savedConsoleId === con.id);
        if (existing) return activateTab(existing.id);
        const t = newTab(con.sql, false);
        if (t) { t.title = con.name; t.savedConsoleId = con.id; renderTabs(); }
      },
    });
  });
  // Favorites
  S.favorites.forEach((f) => {
    out.push({ icon: 'star', label: f.name, sub: `Favorite${f.trigger ? ' · ' + f.trigger : ''}`, run: () => { const t = newTab(f.sql, false); if (t) { t.title = f.name; renderTabs(); } } });
  });
  // Built-in commands
  [
    { icon: 'plus', label: 'New Connection', sub: 'Command', run: () => openDialog() },
    { icon: 'code', label: 'New SQL Console Tab', sub: 'Command', run: () => newTab() },
    { icon: 'code', label: 'Open Saved Consoles', sub: 'Command', run: openConsolesDialog },
    { icon: 'activity', label: 'Open Live Activity, Locks & Storage', sub: 'Command', run: openActivityDialog },
    { icon: 'upload', label: 'Import CSV / JSON into Table', sub: 'Command', run: openImportDialog },
    { icon: 'diff', label: 'Open Schema Diff & Result Diff', sub: 'Command', run: openDiffDialog },
    { icon: 'clock', label: 'Open Query History', sub: 'Command', run: openHistoryDialog },
    { icon: 'star', label: 'Open Saved Favorites', sub: 'Command', run: openFavoritesDialog },
    { icon: 'code', label: 'Format SQL', sub: 'Command', run: formatActiveSql },
    { icon: 'sidebar', label: 'Toggle Row Inspector', sub: 'Command', run: () => toggleInspector() },
  ].forEach((cmd) => out.push(cmd));

  return out.filter((item) => !q || item.label.toLowerCase().includes(q) || item.sub.toLowerCase().includes(q)).slice(0, 40);
}

function renderQuickList() {
  const box = $('#quick-list');
  box.innerHTML = '';
  if (!quickItems.length) {
    box.innerHTML = '<div class="px-3 py-6 text-center text-xs text-muted">No matches</div>';
    return;
  }
  quickItems.forEach((item, idx) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'quick-item' + (idx === quickIdx ? ' on' : '');
    btn.innerHTML = `${svg(item.icon, 'h-3.5 w-3.5 text-muted')}<span class="flex-1 truncate font-medium">${esc(item.label)}</span><span class="truncate text-[11px] text-muted">${esc(item.sub)}</span>`;
    btn.onclick = () => { $('#quick-dialog').close(); item.run(); };
    box.append(btn);
  });
}

function openQuickSwitcher() {
  const dlg = $('#quick-dialog');
  const inp = $('#quick-input');
  inp.value = '';
  quickIdx = 0;
  quickItems = collectQuickItems('');
  renderQuickList();
  dlg.showModal();
  setTimeout(() => inp.focus(), 10);
}
$('#btn-quick-open').onclick = openQuickSwitcher;
$('#quick-input').oninput = (e) => { quickIdx = 0; quickItems = collectQuickItems(e.target.value); renderQuickList(); };
$('#quick-input').onkeydown = (e) => {
  if (e.key === 'ArrowDown') { e.preventDefault(); quickIdx = Math.min(quickItems.length - 1, quickIdx + 1); renderQuickList(); }
  else if (e.key === 'ArrowUp') { e.preventDefault(); quickIdx = Math.max(0, quickIdx - 1); renderQuickList(); }
  else if (e.key === 'Enter' && quickItems[quickIdx]) { e.preventDefault(); $('#quick-dialog').close(); quickItems[quickIdx].run(); }
};

// ---------- Splitters ----------
function drag(el, onMove) {
  el.onmousedown = (e) => { e.preventDefault(); const mv = (ev) => onMove(ev); const up = () => { removeEventListener('mousemove', mv); removeEventListener('mouseup', up); };
    addEventListener('mousemove', mv); addEventListener('mouseup', up); };
}
drag($('#splitter-v'), (e) => ($('#sidebar').style.width = Math.max(160, e.clientX) + 'px'));
drag($('#splitter-h'), (e) => { const top = $('#editor').getBoundingClientRect().top; $('#editor').style.height = Math.max(80, e.clientY - top) + 'px'; });

// ---------- Context picker + Environment & Read-Only Badges (MH-12, MH-13) ----------
function opt(value, text, selected) {
  const o = document.createElement('option'); o.value = value; o.textContent = text; o.selected = !!selected; return o;
}
function syncPicker() {
  const sc = $('#sel-conn'), sd = $('#sel-db'), ss = $('#sel-schema'); if (!sc) return;
  sc.innerHTML = sd.innerHTML = ss.innerHTML = '';
  sc.append(opt('', S.conns.length ? 'Select connection…' : 'No connections', !S.activeConn));
  S.conns.forEach((c) => sc.append(opt(c.id, (S.connected.has(c.id) ? '● ' : '○ ') + (c.name || c.database), c.id === S.activeConn)));
  const dbs = S.cache.get('c:' + S.activeConn), schemas = S.cache.get(`db:${S.activeConn}:${S.activeDb}`);
  const dbOk = S.connected.has(S.activeConn) && dbs?.ok, schOk = dbOk && schemas?.ok;
  sd.disabled = !dbOk; ss.disabled = !schOk;
  if (dbOk) dbs.items.forEach((d) => sd.append(opt(d, d, d === S.activeDb))); else sd.append(opt('', 'database'));
  if (schOk) { ss.append(opt('', '(default)', !S.activeSchema)); schemas.items.forEach((x) => ss.append(opt(x, x, x === S.activeSchema))); }
  else ss.append(opt('', 'schema'));

  // Update environment badge, read-only pill & status-bar color accent
  const active = S.conns.find((c) => c.id === S.activeConn);
  const editActiveBtn = $('#btn-edit-active-conn');
  if (editActiveBtn) editActiveBtn.disabled = !active;
  const envEl = $('#env-badge');
  const roEl = $('#ro-badge');
  const statusBar = $('#status-bar');
  const col = envColorFor(active);
  if (active?.environment) {
    envEl.textContent = QDFeatures.ENV_PRESETS[active.environment]?.label || active.environment.toUpperCase();
    envEl.style.background = col || '#4f46e5';
    envEl.classList.remove('hidden');
  } else {
    envEl.classList.add('hidden');
  }
  roEl.classList.toggle('hidden', !active?.readOnly);
  statusBar.style.borderTopColor = col || '';
  statusBar.style.borderTopWidth = col ? '2px' : '';
}
async function pickDb(id, db) {
  setActive(id, db, null);
  const dk = `db:${id}:${db}`; S.expanded.add('c:' + id); S.expanded.add(dk);
  let r = S.cache.get(dk); if (!r?.ok) r = await load(dk, loadSchemas(id, db));
  setActive(id, db, r.ok && r.items.includes('public') ? 'public' : null);
  renderTree();
}
$('#sel-conn').onchange = (e) => {
  const id = e.target.value; if (!id) return syncPicker();
  if (!S.connected.has(id)) return connect(id);
  pickDb(id, S.conns.find((x) => x.id === id).database);
};
$('#btn-edit-active-conn').onclick = () => {
  const active = S.conns.find((c) => c.id === S.activeConn);
  if (active) openDialog(active);
};
$('#sel-db').onchange = (e) => pickDb(S.activeConn, e.target.value);
$('#sel-schema').onchange = (e) => { S.activeSchema = e.target.value || null; };

// ---------- Global keyboard shortcuts ----------
const isMac = /Mac|iPhone|iPad/.test(navigator.platform);
$('#run-key').textContent = isMac ? '⌘↵' : 'Ctrl+Enter';
$('#quick-key').textContent = isMac ? '⌘P' : 'Ctrl+P';
window.addEventListener('keydown', (e) => {
  const mod = isMac ? e.metaKey : e.ctrlKey;
  if (mod && e.key.toLowerCase() === 'p') { e.preventDefault(); openQuickSwitcher(); }
  else if (mod && e.shiftKey && e.key === 'Enter') { e.preventDefault(); runQuery(true); }
  else if (mod && e.key === 'Enter') { e.preventDefault(); runQuery(false); }
  else if (mod && e.key.toLowerCase() === 's') {
    const dt = activeDataTab();
    if (dt && pendingCount(dt) > 0) { e.preventDefault(); commitStagedChanges(dt); }
  }
});

// ---------- Theme: light / system / dark ----------
Theme.onChange((dark, pref) => {
  S.monaco?.editor.setTheme(dark ? 'deck-dark' : 'deck-light');
  document.querySelectorAll('#theme-seg button').forEach((b) => b.classList.toggle('on', b.dataset.theme === pref));
});
document.querySelectorAll('#theme-seg button').forEach((b) => (b.onclick = () => Theme.set(b.dataset.theme)));
Theme.set(Theme.get());
