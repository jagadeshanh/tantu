const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const CONNECTIONS_SCHEMA_VERSION = 2;
const VAULT_SCHEMA_VERSION = 1;
const CIPHER_ALG = 'aes-256-gcm';
const IV_BYTES = 12;
const KEY_BYTES = 32;
const VALID_PASSWORD_MODES = new Set(['keychain', 'session', 'ask']);
const VALID_SSL_MODES = new Set(['disable', 'require', 'verify-ca', 'verify-full']);

// Explicit whitelist of non-sensitive connection metadata stored in connections.json.
// Secrets (passwords, tokens, etc.) are NEVER written to connections.json.
const METADATA_FIELDS = [
  'id',
  'type',
  'name',
  'host',
  'port',
  'database',
  'schema',
  'warehouse',
  'filePath',
  'user',
  'ssl',
  'sslMode',
  'sslCaPath',
  'sslCertPath',
  'sslKeyPath',
  'environment',
  'color',
  'readOnly',
  'sshEnabled',
  'sshHost',
  'sshPort',
  'sshUser',
  'sshAuthType',
  'sshKeyPath',
  'passwordMode',
  'createdAt',
  'updatedAt',
];

function getBackendLabel(platform, backend) {
  if (platform === 'darwin') return 'macOS Keychain';
  if (platform === 'win32') return 'Windows DPAPI';
  if (backend === 'gnome_libsecret') return 'GNOME Keyring (libsecret)';
  if (backend === 'kwallet' || backend === 'kwallet5' || backend === 'kwallet6') return 'KDE Wallet';
  if (backend === 'basic_text') return 'Unavailable (insecure basic_text backend)';
  return backend ? `OS Keyring (${backend})` : 'OS Keychain';
}

function ensureDir(dirPath) {
  fs.mkdirSync(dirPath, { recursive: true, mode: 0o700 });
  try {
    fs.chmodSync(dirPath, 0o700);
  } catch {
    // chmod may be a no-op on Windows
  }
}

/**
 * Atomic, crash-safe file write with owner-only (0600) permissions.
 */
function atomicWriteJson(filePath, data) {
  ensureDir(path.dirname(filePath));
  const payload = JSON.stringify(data, null, 2) + '\n';
  const tmpPath = `${filePath}.tmp.${process.pid}.${crypto.randomBytes(6).toString('hex')}`;
  let fd;
  try {
    fd = fs.openSync(tmpPath, 'w', 0o600);
    fs.writeFileSync(fd, payload, 'utf8');
    fs.fsyncSync(fd);
  } finally {
    if (fd !== undefined) fs.closeSync(fd);
  }
  try {
    fs.chmodSync(tmpPath, 0o600);
  } catch {
    // ignore on platforms without POSIX chmod
  }
  fs.renameSync(tmpPath, filePath);
  try {
    fs.chmodSync(filePath, 0o600);
  } catch {
    // ignore on platforms without POSIX chmod
  }
}

function backupCorruptFile(filePath) {
  try {
    if (fs.existsSync(filePath)) {
      const backup = `${filePath}.corrupt.${Date.now()}`;
      fs.copyFileSync(filePath, backup);
      try { fs.chmodSync(backup, 0o600); } catch {}
    }
  } catch {
    // best-effort backup
  }
}

function sanitizeMetadata(input, existing = null) {
  const now = new Date().toISOString();
  const out = {};
  for (const key of METADATA_FIELDS) {
    if (input[key] !== undefined) out[key] = input[key];
    else if (existing && existing[key] !== undefined) out[key] = existing[key];
  }
  out.id = String(out.id || crypto.randomUUID());
  out.type = out.type || 'postgres';
  if (out.sslMode && VALID_SSL_MODES.has(out.sslMode)) {
    out.ssl = out.sslMode !== 'disable';
  } else {
    out.ssl = Boolean(out.ssl);
    out.sslMode = out.ssl ? 'verify-full' : 'disable';
  }
  out.sslCaPath = typeof out.sslCaPath === 'string' ? out.sslCaPath.trim() : '';
  out.sslCertPath = typeof out.sslCertPath === 'string' ? out.sslCertPath.trim() : '';
  out.sslKeyPath = typeof out.sslKeyPath === 'string' ? out.sslKeyPath.trim() : '';
  out.readOnly = Boolean(out.readOnly);
  out.sshEnabled = Boolean(out.sshEnabled);
  out.sshAuthType = out.sshAuthType === 'password' ? 'password' : 'key';
  out.environment = ['local', 'dev', 'staging', 'prod'].includes(out.environment) ? out.environment : '';
  out.color = typeof out.color === 'string' && /^#[0-9a-fA-F]{3,8}$/.test(out.color) ? out.color : '';
  out.passwordMode = VALID_PASSWORD_MODES.has(out.passwordMode) ? out.passwordMode : 'keychain';
  out.createdAt = existing?.createdAt || out.createdAt || now;
  out.updatedAt = now;
  return out;
}

/**
 * Creates a secure ConnectionStore using envelope encryption:
 *  - Metadata lives in `connections.json` (0600, never contains passwords)
 *  - Secrets live in `credentials.vault.json` (0600), encrypted per-record with
 *    AES-256-GCM + AAD bound to connId using a random 256-bit Master Key
 *  - The Master Key is sealed by the OS native keychain via Electron `safeStorage`
 *  - Never falls back to plaintext storage on disk
 */
function createConnectionStore({ getDataDir, safeStorage, platform = process.platform }) {
  const connectionsFile = () => path.join(getDataDir(), 'connections.json');
  const vaultFile = () => path.join(getDataDir(), 'credentials.vault.json');

  // In-memory only caches (zeroed/cleared on close)
  const sessionSecrets = new Map(); // connId -> password string
  let cachedMasterKey = null;       // Buffer(32)
  let migrated = false;

  function getSecurityStatus() {
    let available = false;
    let backend = null;
    try {
      available = Boolean(safeStorage && safeStorage.isEncryptionAvailable());
      if (safeStorage && typeof safeStorage.getSelectedStorageBackend === 'function') {
        backend = safeStorage.getSelectedStorageBackend();
      }
    } catch {
      available = false;
    }

    // On Linux, Electron's 'basic_text' backend uses a hardcoded password and is NOT secure.
    const isInsecureLinuxFallback = platform === 'linux' && backend === 'basic_text';
    const secure = available && !isInsecureLinuxFallback;

    return {
      secure,
      backend: backend || (platform === 'darwin' ? 'keychain' : platform === 'win32' ? 'dpapi' : 'unknown'),
      label: getBackendLabel(platform, backend),
      cipher: 'AES-256-GCM',
      reason: secure
        ? null
        : isInsecureLinuxFallback
          ? 'No OS keyring (GNOME Keyring / KWallet) is active. Passwords cannot be saved to disk securely.'
          : 'OS Keychain encryption is unavailable. Use "Session only" or "Ask every time" mode.',
    };
  }

  function requireSecureKeychain() {
    const status = getSecurityStatus();
    if (!status.secure) {
      throw new Error(status.reason || 'OS Keychain encryption is unavailable.');
    }
  }

  function readVaultRaw() {
    const file = vaultFile();
    if (!fs.existsSync(file)) {
      return { version: VAULT_SCHEMA_VERSION, keyProtection: 'os-keychain', wrappedMasterKey: null, entries: {} };
    }
    try {
      const parsed = JSON.parse(fs.readFileSync(file, 'utf8'));
      if (!parsed || typeof parsed !== 'object' || typeof parsed.entries !== 'object') {
        throw new Error('Malformed vault structure');
      }
      return parsed;
    } catch (err) {
      backupCorruptFile(file);
      throw new Error(`Credential vault is corrupted (a backup was saved): ${err.message}`);
    }
  }

  function writeVaultRaw(vault) {
    atomicWriteJson(vaultFile(), vault);
  }

  function getOrCreateMasterKey(vault) {
    if (cachedMasterKey) return cachedMasterKey;
    requireSecureKeychain();

    if (vault.wrappedMasterKey) {
      const keyHex = safeStorage.decryptString(Buffer.from(vault.wrappedMasterKey, 'base64'));
      const keyBuf = Buffer.from(keyHex, 'hex');
      if (keyBuf.length !== KEY_BYTES) {
        throw new Error('Vault master key has invalid length.');
      }
      cachedMasterKey = keyBuf;
      return cachedMasterKey;
    }

    // Generate a fresh 256-bit cryptographically random Master Key and seal it with the OS keychain.
    const keyBuf = crypto.randomBytes(KEY_BYTES);
    const wrapped = safeStorage.encryptString(keyBuf.toString('hex')).toString('base64');
    vault.version = VAULT_SCHEMA_VERSION;
    vault.keyProtection = 'os-keychain';
    vault.wrappedMasterKey = wrapped;
    cachedMasterKey = keyBuf;
    return cachedMasterKey;
  }

  function encryptSecret(connId, secretObj, masterKey) {
    const iv = crypto.randomBytes(IV_BYTES);
    const aad = Buffer.from(`tantu:v1:${connId}`, 'utf8');
    const cipher = crypto.createCipheriv(CIPHER_ALG, masterKey, iv);
    cipher.setAAD(aad);
    const plaintext = Buffer.from(JSON.stringify(secretObj), 'utf8');
    const ct = Buffer.concat([cipher.update(plaintext), cipher.final()]);
    const tag = cipher.getAuthTag();
    plaintext.fill(0);
    return {
      alg: CIPHER_ALG,
      iv: iv.toString('base64'),
      tag: tag.toString('base64'),
      ct: ct.toString('base64'),
      updatedAt: new Date().toISOString(),
    };
  }

  function decryptSecret(connId, entry, masterKey) {
    if (!entry) return null;
    if (entry.alg !== CIPHER_ALG) {
      throw new Error(`Unsupported cipher algorithm: ${entry.alg}`);
    }
    const iv = Buffer.from(entry.iv, 'base64');
    const tag = Buffer.from(entry.tag, 'base64');
    const ct = Buffer.from(entry.ct, 'base64');
    // Support both current `tantu:v1:` and legacy `querydeck:v1:` AAD so existing vaults decrypt seamlessly
    for (const prefix of ['tantu:v1:', 'querydeck:v1:']) {
      try {
        const aad = Buffer.from(`${prefix}${connId}`, 'utf8');
        const decipher = crypto.createDecipheriv(CIPHER_ALG, masterKey, iv);
        decipher.setAAD(aad);
        decipher.setAuthTag(tag);
        const pt = Buffer.concat([decipher.update(ct), decipher.final()]);
        try {
          return JSON.parse(pt.toString('utf8'));
        } finally {
          pt.fill(0);
        }
      } catch (err) {
        if (prefix === 'querydeck:v1:') throw err;
      }
    }
    return null;
  }

  function getVaultSecretObj(connId) {
    const vault = readVaultRaw();
    const entry = vault.entries[connId];
    if (!entry) return {};
    const masterKey = getOrCreateMasterKey(vault);
    const secret = decryptSecret(connId, entry, masterKey);
    return secret && typeof secret === 'object' ? secret : {};
  }

  function setVaultSecretObj(connId, secretObj) {
    const vault = readVaultRaw();
    const cleaned = {};
    if (secretObj.password) cleaned.password = secretObj.password;
    if (secretObj.sshPassword) cleaned.sshPassword = secretObj.sshPassword;
    if (secretObj.sshPassphrase) cleaned.sshPassphrase = secretObj.sshPassphrase;
    if (!Object.keys(cleaned).length) {
      if (vault.entries[connId]) {
        delete vault.entries[connId];
        writeVaultRaw(vault);
      }
      return;
    }
    const masterKey = getOrCreateMasterKey(vault);
    vault.entries[connId] = encryptSecret(connId, cleaned, masterKey);
    writeVaultRaw(vault);
  }

  function setVaultPassword(connId, password) {
    const cur = hasVaultPassword(connId) ? getVaultSecretObj(connId) : {};
    if (password) cur.password = password;
    else delete cur.password;
    setVaultSecretObj(connId, cur);
  }

  function getVaultPassword(connId) {
    return getVaultSecretObj(connId).password || '';
  }

  function hasVaultPassword(connId) {
    try {
      const vault = readVaultRaw();
      return Boolean(vault.entries && vault.entries[connId]);
    } catch {
      return false;
    }
  }

  function deleteVaultPassword(connId) {
    try {
      const vault = readVaultRaw();
      if (vault.entries && vault.entries[connId]) {
        delete vault.entries[connId];
        writeVaultRaw(vault);
      }
    } catch {
      // ignore if vault doesn't exist
    }
  }

  function decodeLegacyPassword(encoded) {
    if (!encoded || typeof encoded !== 'string') return '';
    if (encoded.startsWith('enc:')) {
      requireSecureKeychain();
      return safeStorage.decryptString(Buffer.from(encoded.slice(4), 'base64'));
    }
    if (encoded.startsWith('raw:')) {
      return encoded.slice(4);
    }
    return '';
  }

  function readConnectionsRaw() {
    const file = connectionsFile();
    if (!fs.existsSync(file)) {
      return { version: CONNECTIONS_SCHEMA_VERSION, connections: [] };
    }
    let parsed;
    try {
      parsed = JSON.parse(fs.readFileSync(file, 'utf8'));
    } catch (err) {
      backupCorruptFile(file);
      throw new Error(`Connections file is corrupted (a backup was saved): ${err.message}`);
    }

    // Legacy v1 format: plain array with inline `password` field
    if (Array.isArray(parsed)) {
      return migrateLegacyV1(parsed);
    }

    if (!parsed || typeof parsed !== 'object' || !Array.isArray(parsed.connections)) {
      backupCorruptFile(file);
      throw new Error('Connections file has an unexpected format (a backup was saved).');
    }
    return parsed;
  }

  function migrateLegacyV1(legacyList) {
    const status = getSecurityStatus();
    const migratedConns = [];

    for (const item of legacyList) {
      if (!item || typeof item !== 'object') continue;
      const meta = sanitizeMetadata(item);
      if (item.password) {
        try {
          const pw = decodeLegacyPassword(item.password);
          if (pw) {
            if (status.secure) {
              setVaultPassword(meta.id, pw);
              meta.passwordMode = 'keychain';
            } else {
              // Never keep plaintext on disk; load into session memory instead
              sessionSecrets.set(meta.id, pw);
              meta.passwordMode = 'session';
            }
          }
        } catch {
          // If old keychain entry couldn't be decrypted, preserve connection metadata and ask on connect
          meta.passwordMode = 'ask';
        }
      }
      migratedConns.push(meta);
    }

    const v2 = { version: CONNECTIONS_SCHEMA_VERSION, connections: migratedConns };
    atomicWriteJson(connectionsFile(), v2);
    migrated = true;
    return v2;
  }

  function ensureMigrated() {
    if (migrated) return;
    try {
      readConnectionsRaw();
      migrated = true;
    } catch {
      // Handled by callers
    }
  }

  function list() {
    ensureMigrated();
    const { connections } = readConnectionsRaw();
    let vaultEntries = {};
    try {
      vaultEntries = readVaultRaw().entries || {};
    } catch {
      vaultEntries = {};
    }

    return connections.map((c) => {
      const mode = VALID_PASSWORD_MODES.has(c.passwordMode) ? c.passwordMode : 'keychain';
      const hasSaved = mode === 'keychain' && Boolean(vaultEntries[c.id]);
      const hasSession = sessionSecrets.has(c.id);
      return {
        ...c,
        type: c.type || 'postgres',
        passwordMode: mode,
        hasPassword: hasSaved || hasSession,
        hasSavedPassword: hasSaved,
        hasSessionPassword: hasSession,
      };
    });
  }

  function getMetadata(id) {
    const { connections } = readConnectionsRaw();
    return connections.find((c) => c.id === id) || null;
  }

  function save(input) {
    const store = readConnectionsRaw();
    const idx = store.connections.findIndex((c) => c.id === input.id);
    const existing = idx >= 0 ? store.connections[idx] : null;
    const meta = sanitizeMetadata(input, existing);
    const newPassword = typeof input.password === 'string' ? input.password : '';
    const newSshPassword = typeof input.sshPassword === 'string' ? input.sshPassword : '';
    const newSshPassphrase = typeof input.sshPassphrase === 'string' ? input.sshPassphrase : '';
    const clearPassword = Boolean(input.clearPassword);
    const copySecretsFromId = typeof input.copySecretsFromId === 'string' && input.copySecretsFromId && input.copySecretsFromId !== meta.id
      ? input.copySecretsFromId
      : null;

    let inherited = {};
    if (copySecretsFromId && !clearPassword) {
      if (sessionSecrets.has(copySecretsFromId)) inherited = getSessionSecretObj(copySecretsFromId);
      else if (hasVaultPassword(copySecretsFromId)) inherited = getVaultSecretObj(copySecretsFromId);
    }

    // Handle password + SSH secrets according to chosen security mode
    if (meta.passwordMode === 'keychain') {
      if (clearPassword) {
        deleteVaultPassword(meta.id);
        sessionSecrets.delete(meta.id);
      } else if (newPassword || newSshPassword || newSshPassphrase || sessionSecrets.has(meta.id) || Object.keys(inherited).length) {
        const cur = hasVaultPassword(meta.id) ? getVaultSecretObj(meta.id) : { ...inherited };
        const sess = sessionSecrets.get(meta.id);
        if (sess && typeof sess === 'object') Object.assign(cur, sess);
        else if (typeof sess === 'string' && sess) cur.password = sess;
        if (newPassword) cur.password = newPassword;
        if (newSshPassword) cur.sshPassword = newSshPassword;
        if (newSshPassphrase) cur.sshPassphrase = newSshPassphrase;
        setVaultSecretObj(meta.id, cur);
        sessionSecrets.delete(meta.id);
      }
    } else if (meta.passwordMode === 'session') {
      // Remove any persisted secret from disk vault
      deleteVaultPassword(meta.id);
      if (clearPassword) {
        sessionSecrets.delete(meta.id);
      } else if (newPassword || newSshPassword || newSshPassphrase || Object.keys(inherited).length) {
        const prev = sessionSecrets.has(meta.id)
          ? (typeof sessionSecrets.get(meta.id) === 'object' ? { ...sessionSecrets.get(meta.id) } : { password: sessionSecrets.get(meta.id) || '' })
          : { ...inherited };
        if (newPassword) prev.password = newPassword;
        if (newSshPassword) prev.sshPassword = newSshPassword;
        if (newSshPassphrase) prev.sshPassphrase = newSshPassphrase;
        sessionSecrets.set(meta.id, prev);
      }
    } else if (meta.passwordMode === 'ask') {
      // Never store on disk or in session cache
      deleteVaultPassword(meta.id);
      sessionSecrets.delete(meta.id);
    }

    if (idx >= 0) store.connections[idx] = meta;
    else store.connections.push(meta);

    atomicWriteJson(connectionsFile(), store);
    return meta;
  }

  function remove(id) {
    const store = readConnectionsRaw();
    store.connections = store.connections.filter((c) => c.id !== id);
    atomicWriteJson(connectionsFile(), store);
    deleteVaultPassword(id);
    sessionSecrets.delete(id);
    return true;
  }

  function duplicate(id) {
    const orig = getMetadata(id);
    if (!orig) throw new Error('Unknown connection');
    const newId = crypto.randomBytes(5).toString('hex');
    const copyMeta = sanitizeMetadata({
      ...orig,
      id: newId,
      name: `${orig.name || orig.database || orig.type} (Copy)`,
      createdAt: undefined,
      updatedAt: undefined,
    });
    const store = readConnectionsRaw();
    store.connections.push(copyMeta);
    atomicWriteJson(connectionsFile(), store);

    if (copyMeta.passwordMode === 'keychain' && hasVaultPassword(id)) {
      const sec = getVaultSecretObj(id);
      if (Object.keys(sec).length) setVaultSecretObj(newId, sec);
    } else if (copyMeta.passwordMode === 'session' && sessionSecrets.has(id)) {
      const s = sessionSecrets.get(id);
      sessionSecrets.set(newId, typeof s === 'object' ? { ...s } : s);
    }
    return copyMeta;
  }

  function setDefaultContext(id, { database, schema } = {}) {
    const store = readConnectionsRaw();
    const idx = store.connections.findIndex((c) => c.id === id);
    if (idx < 0) throw new Error('Unknown connection');
    const cur = store.connections[idx];
    const patch = { ...cur };
    if (database !== undefined && database !== null) {
      patch.database = cur.type === 'redis'
        ? String(database).replace(/^db/i, '')
        : String(database);
    }
    if (schema !== undefined) {
      patch.schema = schema ? String(schema) : '';
    }
    const updated = sanitizeMetadata(patch, cur);
    store.connections[idx] = updated;
    atomicWriteJson(connectionsFile(), store);
    return updated;
  }

  /**
   * Resolves full connection config + decrypted password for opening a connection.
   * Returns `{ needsPassword: true }` if the connection requires a password prompt.
   */
  function getSessionSecretObj(id) {
    const s = sessionSecrets.get(id);
    if (!s) return {};
    return typeof s === 'object' ? s : { password: String(s) };
  }

  function resolveForConnect(id, overridePassword) {
    const meta = getMetadata(id);
    if (!meta) throw new Error('Unknown connection');

    if (meta.type === 'sqlite') {
      return { conn: { ...meta, password: '' }, needsPassword: false };
    }

    const mode = meta.passwordMode || 'keychain';
    if (overridePassword !== undefined && overridePassword !== null) {
      const pw = String(overridePassword);
      const existing = mode === 'keychain' && hasVaultPassword(id) ? getVaultSecretObj(id) : getSessionSecretObj(id);
      if (mode === 'session' && pw.length > 0) {
        sessionSecrets.set(id, { ...existing, password: pw });
      }
      return { conn: { ...meta, ...existing, password: pw }, needsPassword: false };
    }

    if (mode === 'ask') {
      return { conn: meta, needsPassword: true, reason: 'ask' };
    }

    if (mode === 'session') {
      if (sessionSecrets.has(id)) {
        const sec = getSessionSecretObj(id);
        return { conn: { ...meta, password: sec.password || '', sshPassword: sec.sshPassword || '', sshPassphrase: sec.sshPassphrase || '' }, needsPassword: false };
      }
      return { conn: meta, needsPassword: true, reason: 'session' };
    }

    // keychain mode
    const sec = hasVaultPassword(id) ? getVaultSecretObj(id) : {};
    return {
      conn: { ...meta, password: sec.password || '', sshPassword: sec.sshPassword || '', sshPassphrase: sec.sshPassphrase || '' },
      needsPassword: false,
    };
  }

  /**
   * Resolves password & SSH secrets for testing an unsaved or edited connection in the dialog.
   */
  function resolveForTest(input) {
    let saved = {};
    const sourceId = (input.id && (sessionSecrets.has(input.id) || hasVaultPassword(input.id)))
      ? input.id
      : (input.copySecretsFromId || null);
    if (sourceId) {
      if (sessionSecrets.has(sourceId)) saved = getSessionSecretObj(sourceId);
      else if (hasVaultPassword(sourceId)) saved = getVaultSecretObj(sourceId);
    }
    return {
      ...input,
      password: (typeof input.password === 'string' && input.password.length > 0) ? input.password : (saved.password || ''),
      sshPassword: (typeof input.sshPassword === 'string' && input.sshPassword.length > 0) ? input.sshPassword : (saved.sshPassword || ''),
      sshPassphrase: (typeof input.sshPassphrase === 'string' && input.sshPassphrase.length > 0) ? input.sshPassphrase : (saved.sshPassphrase || ''),
    };
  }

  function clearMemorySecrets() {
    sessionSecrets.clear();
    if (cachedMasterKey) {
      cachedMasterKey.fill(0);
      cachedMasterKey = null;
    }
  }

  return {
    getSecurityStatus,
    list,
    getMetadata,
    save,
    remove,
    duplicate,
    setDefaultContext,
    resolveForConnect,
    resolveForTest,
    clearMemorySecrets,
  };
}

module.exports = { createConnectionStore };
