const { app, BrowserWindow, dialog, ipcMain, safeStorage } = require('electron');
const fs = require('fs');
const path = require('path');
const {
  createDriver,
  getDriverCatalog,
  fetchTableData,
  buildTableQuery,
  qualifiedTable,
  generateDmlStatements,
  commitTableChanges,
  buildExplainQuery,
  analyzeExplainResult,
  generateTableDdl,
  buildTruncateSql,
  buildDropSql,
  isWriteQuery,
} = require('./drivers');
const { createConnectionStore } = require('./connectionStore');
const { createWorkspaceStore } = require('./workspaceStore');
const { openSshTunnel } = require('./sshTunnel');
const { loadErDiagram } = require('./drivers/erDiagram');
const {
  getActivity,
  killSession,
  createTransactionManager,
  parseImportFile,
  importFileIntoTable,
  compareSchemas,
} = require('./drivers/dbOps');

const store = createConnectionStore({
  getDataDir: () => app.getPath('userData'),
  safeStorage,
});
const workspace = createWorkspaceStore({
  getDataDir: () => app.getPath('userData'),
});
const txMgr = createTransactionManager();

const drivers = new Map(); // connId -> driver instance
const tunnels = new Map(); // connId -> ssh tunnel handle
const getDriver = (id) => { const d = drivers.get(id); if (!d) throw new Error('Not connected'); return d; };

async function closeConnResources(id) {
  await txMgr.rollbackForConnection(id);
  await drivers.get(id)?.close().catch(() => {});
  drivers.delete(id);
  await tunnels.get(id)?.close().catch(() => {});
  tunnels.delete(id);
}

async function openDriverWithOptionalTunnel(connCfg) {
  let tunnel = null;
  let effective = connCfg;
  if (connCfg.sshEnabled) {
    const defPort = require('./drivers').getDatabaseDef(connCfg.type || 'postgres')?.defaultPort || 5432;
    tunnel = await openSshTunnel({
      sshHost: connCfg.sshHost,
      sshPort: connCfg.sshPort || 22,
      sshUser: connCfg.sshUser,
      sshAuthType: connCfg.sshAuthType || 'key',
      sshPassword: connCfg.sshPassword || '',
      sshKeyPath: connCfg.sshKeyPath || '',
      sshPassphrase: connCfg.sshPassphrase || '',
      dstHost: connCfg.host || '127.0.0.1',
      dstPort: Number(connCfg.port) || defPort,
    });
    effective = { ...connCfg, host: tunnel.localHost, port: tunnel.localPort };
  }
  const driver = createDriver(effective);
  try {
    await driver.connect();
    return { driver, tunnel };
  } catch (err) {
    await driver.close().catch(() => {});
    await tunnel?.close().catch(() => {});
    throw err;
  }
}

// ---- drivers + dialogs ----
ipcMain.handle('drivers:list', () => getDriverCatalog());
ipcMain.handle('security:status', () => store.getSecurityStatus());
ipcMain.handle('dialog:pickFile', async () => {
  const res = await dialog.showOpenDialog({
    title: 'Select SQLite database file',
    properties: ['openFile'],
    filters: [
      { name: 'SQLite Databases', extensions: ['db', 'sqlite', 'sqlite3', 'db3'] },
      { name: 'All Files', extensions: ['*'] },
    ],
  });
  return res.canceled ? null : res.filePaths[0] || null;
});

ipcMain.handle('dialog:pickSshKey', async () => {
  const res = await dialog.showOpenDialog({
    title: 'Select SSH Private Key',
    properties: ['openFile', 'showHiddenFiles'],
  });
  return res.canceled ? null : res.filePaths[0] || null;
});

ipcMain.handle('dialog:pickCertFile', async (_e, title) => {
  const res = await dialog.showOpenDialog({
    title: title || 'Select TLS Certificate or Key File',
    properties: ['openFile', 'showHiddenFiles'],
    filters: [
      { name: 'Certificates & Keys', extensions: ['pem', 'crt', 'cer', 'key', 'ca-bundle'] },
      { name: 'All Files', extensions: ['*'] },
    ],
  });
  return res.canceled ? null : res.filePaths[0] || null;
});

ipcMain.handle('dialog:pickImportFile', async () => {
  const res = await dialog.showOpenDialog({
    title: 'Select CSV or JSON file to import',
    properties: ['openFile'],
    filters: [
      { name: 'CSV & JSON Files', extensions: ['csv', 'json'] },
      { name: 'All Files', extensions: ['*'] },
    ],
  });
  if (res.canceled || !res.filePaths[0]) return null;
  try {
    return { ok: true, ...parseImportFile(res.filePaths[0]) };
  } catch (e) {
    return { ok: false, error: e.message };
  }
});

// ---- connections ----
ipcMain.handle('conn:list', () => {
  try {
    return { ok: true, items: store.list() };
  } catch (e) {
    return { ok: false, items: [], error: e.message };
  }
});

ipcMain.handle('conn:save', (_e, c) => {
  try {
    const saved = store.save(c);
    return { ok: true, connection: saved };
  } catch (e) {
    return { ok: false, error: e.message };
  }
});

ipcMain.handle('conn:delete', async (_e, id) => {
  try {
    await closeConnResources(id);
    store.remove(id);
    return { ok: true };
  } catch (e) {
    return { ok: false, error: e.message };
  }
});

ipcMain.handle('conn:duplicate', (_e, id) => {
  try {
    const connection = store.duplicate(id);
    return { ok: true, connection };
  } catch (e) {
    return { ok: false, error: e.message };
  }
});

ipcMain.handle('conn:setDefault', (_e, id, ctx) => {
  try {
    const connection = store.setDefaultContext(id, ctx);
    return { ok: true, connection };
  } catch (e) {
    return { ok: false, error: e.message };
  }
});

ipcMain.handle('conn:open', async (_e, id, overridePassword) => {
  try {
    const resolved = store.resolveForConnect(id, overridePassword);
    if (resolved.needsPassword) {
      return { ok: false, needsPassword: true, reason: resolved.reason };
    }
    await closeConnResources(id);
    const { driver, tunnel } = await openDriverWithOptionalTunnel(resolved.conn);
    drivers.set(id, driver);
    if (tunnel) tunnels.set(id, tunnel);
    return { ok: true, tunneled: Boolean(tunnel) };
  } catch (e) {
    return { ok: false, error: e.message };
  }
});

ipcMain.handle('conn:test', async (_e, c) => {
  let driver = null;
  let tunnel = null;
  try {
    const resolved = store.resolveForTest(c);
    const opened = await openDriverWithOptionalTunnel(resolved);
    driver = opened.driver;
    tunnel = opened.tunnel;
    return { ok: true };
  } catch (e) {
    return { ok: false, error: e.message };
  } finally {
    await driver?.close().catch(() => {});
    await tunnel?.close().catch(() => {});
  }
});

ipcMain.handle('conn:close', async (_e, id) => {
  await closeConnResources(id);
  return true;
});

// ---- schema + queries ----
const wrap = (fn) => async (_e, ...a) => { try { return { ok: true, ...(await fn(...a)) }; } catch (e) { return { ok: false, error: e.message, position: e.position }; } };
ipcMain.handle('db:databases', wrap(async (id) => ({ items: await getDriver(id).listDatabases() })));
ipcMain.handle('db:schemas', wrap(async (id, db) => ({ items: await getDriver(id).listSchemas(db) })));
ipcMain.handle('db:objects', wrap((id, db, schema) => getDriver(id).listObjects(db, schema)));
ipcMain.handle('db:erDiagram', wrap((id, db) => loadErDiagram(getDriver(id), store.getMetadata(id)?.type, db)));
ipcMain.handle('db:meta', wrap((id, db, schema, table) => getDriver(id).tableMeta(db, schema, table)));
ipcMain.handle('db:tableData', wrap((id, db, schema, table, opts, queryId) => {
  const conn = store.getMetadata(id);
  return fetchTableData(getDriver(id), conn?.type || 'postgres', db, schema, table, opts, queryId);
}));
ipcMain.handle('db:tableQuery', (_e, type, db, schema, table, opts) => ({
  query: buildTableQuery(type || 'postgres', db, schema, table, opts),
  qualifiedName: qualifiedTable(type || 'postgres', db, schema, table),
}));

ipcMain.handle('db:previewChanges', wrap(async (id, db, schema, table, changes) => {
  const conn = store.getMetadata(id);
  const meta = await getDriver(id).tableMeta(db, schema, table).catch(() => null);
  const pkCols = (meta?.columns || []).filter((c) => c.pk).map((c) => c.name);
  const statements = generateDmlStatements(conn?.type || 'postgres', db, schema, table, changes, pkCols);
  return { statements };
}));

ipcMain.handle('db:commitChanges', wrap(async (id, db, schema, table, changes) => {
  const conn = store.getMetadata(id);
  const driver = getDriver(id);
  const meta = await driver.tableMeta(db, schema, table).catch(() => null);
  const pkCols = (meta?.columns || []).filter((c) => c.pk).map((c) => c.name);
  const res = await commitTableChanges(driver, conn?.type || 'postgres', db, schema, table, changes, Boolean(conn?.readOnly), pkCols);
  if (res.statements?.length) {
    workspace.addHistory({
      sql: res.statements.join('\n'),
      connId: id, connName: conn?.name || '', db, schema,
      ok: true, ms: res.ms || 0, rowCount: res.applied,
    });
  }
  return res;
}));

ipcMain.handle('db:explain', wrap(async (id, db, schema, sql, analyze, queryId) => {
  const conn = store.getMetadata(id);
  const type = conn?.type || 'postgres';
  const explainSql = buildExplainQuery(type, sql, Boolean(analyze));
  const res = await getDriver(id).run(db, schema, explainSql, queryId);
  const plan = analyzeExplainResult(type, res.columns, res.rows, res.ms);
  return { ...res, isExplain: true, analyze: Boolean(analyze), dialect: type, explainSql, plan };
}));

ipcMain.handle('db:tableDdl', wrap(async (id, db, schema, table) => {
  const conn = store.getMetadata(id);
  const meta = await getDriver(id).tableMeta(db, schema, table);
  return { ddl: generateTableDdl(conn?.type || 'postgres', db, schema, table, meta) };
}));

ipcMain.handle('db:truncateTable', wrap(async (id, db, schema, table) => {
  const conn = store.getMetadata(id);
  if (conn?.readOnly) throw new Error('Connection is in Read-Only mode. Disable Read-Only to truncate tables.');
  const sql = buildTruncateSql(conn?.type || 'postgres', db, schema, table);
  const res = await getDriver(id).run(db, schema, sql, `truncate-${Date.now()}`);
  workspace.addHistory({ sql, connId: id, connName: conn?.name || '', db, schema, ok: true, ms: res.ms || 0, rowCount: res.rowCount || 0 });
  return { ...res, sql };
}));

ipcMain.handle('db:dropTable', wrap(async (id, db, schema, table, objectKind) => {
  const conn = store.getMetadata(id);
  if (conn?.readOnly) throw new Error('Connection is in Read-Only mode. Disable Read-Only to drop objects.');
  const sql = buildDropSql(conn?.type || 'postgres', db, schema, table, objectKind);
  const res = await getDriver(id).run(db, schema, sql, `drop-${Date.now()}`);
  workspace.addHistory({ sql, connId: id, connName: conn?.name || '', db, schema, ok: true, ms: res.ms || 0, rowCount: res.rowCount || 0 });
  return { ...res, sql };
}));

ipcMain.handle('db:query', async (_e, id, db, schema, sql, queryId, txKey) => {
  const conn = store.getMetadata(id);
  const type = conn?.type || 'postgres';
  if (conn?.readOnly && isWriteQuery(type, sql)) {
    const errMsg = 'Blocked: Connection is in Read-Only mode. Disable Read-Only in connection settings to run write queries.';
    workspace.addHistory({ sql, connId: id, connName: conn?.name || '', db, schema, ok: false, error: errMsg });
    return { ok: false, error: errMsg };
  }
  try {
    const res = txKey && txMgr.has(txKey)
      ? await txMgr.run(txKey, sql)
      : await getDriver(id).run(db, schema, sql, queryId);
    workspace.addHistory({
      sql, connId: id, connName: conn?.name || '', db, schema,
      ok: true, ms: res.ms || 0, rowCount: res.rowCount || 0,
    });
    return { ok: true, ...res };
  } catch (e) {
    workspace.addHistory({
      sql, connId: id, connName: conn?.name || '', db, schema,
      ok: false, error: e.message,
    });
    return { ok: false, error: e.message, position: e.position };
  }
});

// ---- transactions (BEGIN / COMMIT / ROLLBACK) ----
ipcMain.handle('tx:begin', wrap(async (txKey, id, db, schema) => {
  const conn = store.getMetadata(id);
  if (conn?.readOnly) throw new Error('Manual transactions are disabled in Read-Only mode.');
  return txMgr.begin(txKey, getDriver(id), conn?.type || 'postgres', db, schema);
}));
ipcMain.handle('tx:commit', wrap((txKey) => txMgr.commit(txKey)));
ipcMain.handle('tx:rollback', wrap((txKey) => txMgr.rollback(txKey)));

// ---- activity, locks, storage, import & schema diff ----
ipcMain.handle('db:activity', wrap((id, db) => {
  const conn = store.getMetadata(id);
  return getActivity(getDriver(id), conn?.type || 'postgres', db);
}));
ipcMain.handle('db:killSession', wrap((id, db, pid) => {
  const conn = store.getMetadata(id);
  return killSession(getDriver(id), conn?.type || 'postgres', db, pid, Boolean(conn?.readOnly));
}));
ipcMain.handle('db:importFile', wrap((id, db, schema, table, filePath, opts) => {
  const conn = store.getMetadata(id);
  return importFileIntoTable(getDriver(id), conn?.type || 'postgres', db, schema, table, filePath, opts, Boolean(conn?.readOnly));
}));
ipcMain.handle('db:schemaDiff', wrap((a, b) => {
  return compareSchemas(getDriver(a.connId), a.db, a.schema, getDriver(b.connId), b.db, b.schema);
}));

// ---- workspace: history, favorites, saved tabs, SQL files ----
ipcMain.handle('history:list', () => workspace.listHistory());
ipcMain.handle('history:clear', () => workspace.clearHistory());
ipcMain.handle('favorites:list', () => workspace.listFavorites());
ipcMain.handle('favorites:save', (_e, fav) => workspace.saveFavorite(fav));
ipcMain.handle('favorites:delete', (_e, id) => workspace.deleteFavorite(id));
ipcMain.handle('consoles:list', () => workspace.listConsoles());
ipcMain.handle('consoles:save', (_e, con) => workspace.saveConsole(con));
ipcMain.handle('consoles:delete', (_e, id) => workspace.deleteConsole(id));
ipcMain.handle('tabs:load', () => workspace.loadTabs());
ipcMain.handle('tabs:save', (_e, payload) => workspace.saveTabs(payload));

ipcMain.handle('dialog:openSqlFile', async () => {
  const res = await dialog.showOpenDialog({
    title: 'Open SQL File',
    properties: ['openFile'],
    filters: [
      { name: 'SQL Files', extensions: ['sql', 'txt'] },
      { name: 'All Files', extensions: ['*'] },
    ],
  });
  if (res.canceled || !res.filePaths[0]) return null;
  const filePath = res.filePaths[0];
  const content = fs.readFileSync(filePath, 'utf8');
  return { filePath, name: path.basename(filePath), content };
});

ipcMain.handle('dialog:saveSqlFile', async (_e, { filePath, defaultName, content }) => {
  let target = filePath;
  if (!target) {
    const res = await dialog.showSaveDialog({
      title: 'Save SQL File',
      defaultPath: defaultName || 'query.sql',
      filters: [
        { name: 'SQL Files', extensions: ['sql'] },
        { name: 'All Files', extensions: ['*'] },
      ],
    });
    if (res.canceled || !res.filePath) return null;
    target = res.filePath;
  }
  fs.writeFileSync(target, String(content ?? ''), 'utf8');
  return { filePath: target, name: path.basename(target) };
});
ipcMain.handle('db:cancel', wrap(async (id, queryId) => ({ cancelled: await getDriver(id).cancel(queryId) })));

function attachDevReloader(win) {
  if (process.env.TANTU_DEV !== '1' && process.env.QUERYDECK_DEV !== '1') return;
  const rendererDir = path.join(__dirname, '../renderer');
  let timer = null;
  const watcher = fs.watch(rendererDir, (_event, filename) => {
    if (!filename || filename === 'input.css') return; // input.css triggers tailwind.css rebuild
    clearTimeout(timer);
    timer = setTimeout(() => {
      if (!win.isDestroyed()) {
        console.log(`[dev] Reloading renderer (${filename})…`);
        win.webContents.reloadIgnoringCache();
      }
    }, 120);
  });
  win.on('closed', () => {
    clearTimeout(timer);
    watcher.close();
  });
}

app.setName('Tantu');

function createWindow() {
  const iconPath = path.join(__dirname, '../../build/icon.png');
  const win = new BrowserWindow({
    width: 1400,
    height: 900,
    minWidth: 960,
    minHeight: 620,
    backgroundColor: '#1e1f22',
    title: 'Tantu',
    ...(fs.existsSync(iconPath) ? { icon: iconPath } : {}),
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
  });
  win.setMenuBarVisibility(false);
  win.loadFile(path.join(__dirname, '../renderer/index.html'));
  attachDevReloader(win);
}

app.whenReady().then(() => {
  createWindow();
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});
app.on('will-quit', () => {
  txMgr.rollbackAll().catch(() => {});
  tunnels.forEach((t) => t.close().catch(() => {}));
  store.clearMemorySecrets();
});
app.on('window-all-closed', () => {
  txMgr.rollbackAll().catch(() => {});
  drivers.forEach((d) => d.close().catch(() => {}));
  tunnels.forEach((t) => t.close().catch(() => {}));
  store.clearMemorySecrets();
  if (process.platform !== 'darwin') app.quit();
});
