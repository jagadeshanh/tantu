const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const MAX_HISTORY = 500;

function atomicWriteJson(filePath, data) {
  fs.mkdirSync(path.dirname(filePath), { recursive: true, mode: 0o700 });
  const tmp = `${filePath}.tmp.${process.pid}.${crypto.randomBytes(4).toString('hex')}`;
  fs.writeFileSync(tmp, JSON.stringify(data, null, 2) + '\n', { mode: 0o600 });
  fs.renameSync(tmp, filePath);
}

function readJsonSafe(filePath, fallback) {
  try {
    if (!fs.existsSync(filePath)) return fallback;
    return JSON.parse(fs.readFileSync(filePath, 'utf8'));
  } catch {
    return fallback;
  }
}

/**
 * Persists Query History, Saved Query Favorites/Snippets, and Auto-Saved Console Tabs
 * inside Electron's userData directory.
 */
function createWorkspaceStore({ getDataDir }) {
  const historyFile = () => path.join(getDataDir(), 'query-history.json');
  const favoritesFile = () => path.join(getDataDir(), 'query-favorites.json');
  const consolesFile = () => path.join(getDataDir(), 'saved-consoles.json');
  const tabsFile = () => path.join(getDataDir(), 'saved-tabs.json');

  // ---- Query History ----
  function listHistory() {
    const list = readJsonSafe(historyFile(), []);
    return Array.isArray(list) ? list : [];
  }

  function addHistory(entry) {
    const sql = String(entry?.sql || '').trim();
    if (!sql) return null;
    const list = listHistory();
    const rec = {
      id: crypto.randomBytes(6).toString('hex'),
      sql,
      connId: entry.connId || null,
      connName: entry.connName || '',
      db: entry.db || '',
      schema: entry.schema || '',
      ok: Boolean(entry.ok),
      ms: Number(entry.ms) || 0,
      rowCount: Number(entry.rowCount) || 0,
      error: entry.error ? String(entry.error).slice(0, 300) : '',
      ts: new Date().toISOString(),
    };
    list.unshift(rec);
    if (list.length > MAX_HISTORY) list.length = MAX_HISTORY;
    atomicWriteJson(historyFile(), list);
    return rec;
  }

  function clearHistory() {
    atomicWriteJson(historyFile(), []);
    return true;
  }

  // ---- Saved Favorites / Snippets ----
  function listFavorites() {
    const list = readJsonSafe(favoritesFile(), []);
    return Array.isArray(list) ? list : [];
  }

  function saveFavorite(fav) {
    const list = listFavorites();
    const id = fav.id || crypto.randomBytes(5).toString('hex');
    const rec = {
      id,
      name: String(fav.name || 'Untitled query').trim(),
      folder: String(fav.folder || '').trim(),
      trigger: String(fav.trigger || '').trim(),
      sql: String(fav.sql || ''),
      updatedAt: new Date().toISOString(),
    };
    const idx = list.findIndex((x) => x.id === id);
    if (idx >= 0) list[idx] = rec;
    else list.unshift(rec);
    atomicWriteJson(favoritesFile(), list);
    return rec;
  }

  function deleteFavorite(id) {
    const list = listFavorites().filter((x) => x.id !== id);
    atomicWriteJson(favoritesFile(), list);
    return true;
  }

  // ---- Saved Consoles ----
  function listConsoles() {
    const list = readJsonSafe(consolesFile(), []);
    return Array.isArray(list) ? list : [];
  }

  function saveConsole(con) {
    const list = listConsoles();
    const id = con.id || crypto.randomBytes(5).toString('hex');
    const rec = {
      id,
      name: String(con.name || 'console').trim() || 'console',
      sql: String(con.sql || ''),
      connId: con.connId || null,
      connName: String(con.connName || ''),
      db: con.db || null,
      schema: con.schema || null,
      updatedAt: new Date().toISOString(),
    };
    const idx = list.findIndex((x) => x.id === id);
    if (idx >= 0) list[idx] = rec;
    else list.unshift(rec);
    atomicWriteJson(consolesFile(), list);
    return rec;
  }

  function deleteConsole(id) {
    const list = listConsoles().filter((x) => x.id !== id);
    atomicWriteJson(consolesFile(), list);
    return true;
  }

  // ---- Auto-Saved Console Tabs ----
  function loadTabs() {
    const data = readJsonSafe(tabsFile(), { tabs: [], activeIndex: 0 });
    return Array.isArray(data?.tabs) ? data : { tabs: [], activeIndex: 0 };
  }

  function saveTabs(payload) {
    const tabs = Array.isArray(payload?.tabs) ? payload.tabs.slice(0, 30).map((t) => ({
      title: String(t.title || 'console'),
      sql: String(t.sql || ''),
      filePath: t.filePath || null,
      savedConsoleId: t.savedConsoleId || null,
      connId: t.connId || null,
      db: t.db || null,
      schema: t.schema || null,
    })) : [];
    const activeIndex = Number(payload?.activeIndex) || 0;
    atomicWriteJson(tabsFile(), { tabs, activeIndex });
    return true;
  }

  return {
    listHistory,
    addHistory,
    clearHistory,
    listFavorites,
    saveFavorite,
    deleteFavorite,
    listConsoles,
    saveConsole,
    deleteConsole,
    loadTabs,
    saveTabs,
  };
}

module.exports = { createWorkspaceStore };
