// Shared helpers for database drivers.

const fs = require('fs');
const os = require('os');
const path = require('path');

const VALID_SSL_MODES = new Set(['disable', 'require', 'verify-ca', 'verify-full']);

const plain = (v) => {
  if (v === null || v === undefined) return null;
  if (v instanceof Date) return v.toISOString();
  if (Buffer.isBuffer(v)) return '\\x' + v.toString('hex');
  if (typeof v === 'bigint') return v.toString();
  if (typeof v === 'object') return JSON.stringify(v);
  return v;
};

function expandHome(p) {
  if (!p) return '';
  if (p.startsWith('~/')) return path.join(os.homedir(), p.slice(2));
  return p;
}

function readCertFile(filePath, label) {
  const resolved = expandHome(String(filePath || '').trim());
  if (!resolved) return undefined;
  if (!fs.existsSync(resolved)) {
    throw new Error(`${label} file not found: ${resolved}`);
  }
  return fs.readFileSync(resolved);
}

/**
 * Resolves the effective SSL/TLS verification mode for a connection config.
 * Legacy connections with `ssl: true` and no explicit `sslMode` default to `verify-full`
 * (strict certificate + hostname verification) instead of silently disabling verification.
 */
function resolveSslMode(cfg = {}) {
  if (cfg.sslMode && VALID_SSL_MODES.has(cfg.sslMode)) return cfg.sslMode;
  return cfg.ssl ? 'verify-full' : 'disable';
}

/**
 * Builds Node.js TLS options for drivers (pg, mysql2, ioredis, etc.).
 * - disable:     returns undefined (plaintext)
 * - require:     encrypted transport, skips CA/hostname validation (explicitly opt-in for self-signed certs)
 * - verify-ca:   validates server certificate chain against CA, skips hostname check
 * - verify-full: validates server certificate chain AND hostname (recommended)
 */
function buildTlsOptions(cfg = {}) {
  const mode = resolveSslMode(cfg);
  if (mode === 'disable') return undefined;

  const opts = {
    rejectUnauthorized: mode === 'verify-ca' || mode === 'verify-full',
  };

  if (mode === 'verify-ca') {
    opts.checkServerIdentity = () => undefined;
  }

  const ca = readCertFile(cfg.sslCaPath, 'SSL CA certificate');
  const cert = readCertFile(cfg.sslCertPath, 'SSL client certificate');
  const key = readCertFile(cfg.sslKeyPath, 'SSL client private key');
  if (ca) opts.ca = ca;
  if (cert) opts.cert = cert;
  if (key) opts.key = key;

  return opts;
}

/**
 * Lazily require a driver npm package, throwing a clear actionable error if not installed.
 */
function loadDriverModule(pkgName, displayName) {
  try {
    return require(pkgName);
  } catch (err) {
    if (err && err.code === 'MODULE_NOT_FOUND') {
      throw new Error(
        `${displayName || pkgName} driver ("${pkgName}") is not installed. Run "npm install ${pkgName}" and restart Tantu.`
      );
    }
    throw err;
  }
}

module.exports = {
  VALID_SSL_MODES,
  plain,
  expandHome,
  readCertFile,
  resolveSslMode,
  buildTlsOptions,
  loadDriverModule,
};
