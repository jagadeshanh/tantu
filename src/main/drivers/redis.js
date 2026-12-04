// Driver for Redis (uses ioredis).
const { plain, loadDriverModule, buildTlsOptions } = require('./utils');

class RedisDriver {
  constructor(c) {
    this.cfg = c;
    this.defaultDb = String(c.database ?? '0');
    this.client = null;
  }

  _client() {
    if (!this.client) {
      const Redis = loadDriverModule('ioredis', 'Redis');
      const c = this.cfg;
      this.client = new Redis({
        host: c.host || 'localhost',
        port: Number(c.port) || 6379,
        db: Number(c.database) || 0,
        username: c.user || undefined,
        password: c.password || undefined,
        tls: buildTlsOptions(c),
        lazyConnect: true,
      });
    }
    return this.client;
  }

  async connect() {
    const client = this._client();
    if (client.status === 'wait') await client.connect();
    await client.ping();
  }

  async close() {
    if (this.client) {
      await this.client.quit().catch(() => this.client.disconnect());
      this.client = null;
    }
  }

  async listDatabases() {
    return Array.from({ length: 16 }, (_, i) => `db${i}`);
  }

  async listSchemas() {
    return ['keys'];
  }

  async listObjects(db) {
    const client = this._client();
    const idx = Number(String(db || this.defaultDb).replace(/^db/i, '')) || 0;
    await client.select(idx);
    const [, keys] = await client.scan('0', 'COUNT', 200);
    return { tables: keys.sort(), views: [], matviews: [], sequences: [], functions: [] };
  }

  async tableMeta(db, _schema, key) {
    const client = this._client();
    const idx = Number(String(db || this.defaultDb).replace(/^db/i, '')) || 0;
    await client.select(idx);
    const type = await client.type(key);
    const ttl = await client.ttl(key);
    return {
      columns: [
        { name: 'type', type, nullable: false, pk: false },
        { name: 'ttl', type: ttl < 0 ? 'none' : `${ttl}s`, nullable: false, pk: false },
      ],
      indexes: [],
      constraints: [],
    };
  }

  async run(db, _schema, input) {
    const client = this._client();
    const idx = Number(String(db || this.defaultDb).replace(/^db/i, '')) || 0;
    await client.select(idx);
    const t0 = Date.now();
    const tokens = input.trim().match(/(?:[^\s"']+|"[^"]*"|'[^']*')+/g) || [];
    if (!tokens.length) return { columns: [], rows: [], rowCount: 0, command: 'EMPTY', statements: 0, ms: 0 };
    const [cmd, ...args] = tokens.map((t) => t.replace(/^["']|["']$/g, ''));
    const res = await client.call(cmd, ...args);
    if (Array.isArray(res)) {
      return {
        columns: ['index', 'value'],
        rows: res.map((v, i) => [i, plain(v)]),
        rowCount: res.length,
        command: cmd.toUpperCase(),
        statements: 1,
        ms: Date.now() - t0,
      };
    }
    return {
      columns: ['result'],
      rows: [[plain(res)]],
      rowCount: 1,
      command: cmd.toUpperCase(),
      statements: 1,
      ms: Date.now() - t0,
    };
  }

  async fetchTableData(db, _schema, key, opts = {}) {
    const client = this._client();
    const idx = Number(String(db || this.defaultDb).replace(/^db/i, '')) || 0;
    await client.select(idx);
    const t0 = Date.now();
    const limit = Math.max(1, Math.min(5000, Number(opts.limit) || 200));
    const offset = Math.max(0, Number(opts.offset) || 0);
    const filter = (opts.filter || '').trim().toLowerCase();
    const escapedKey = String(key).replace(/"/g, '\\"');
    const keyType = await client.type(key);

    let columns = ['value'];
    let allRows = [];
    let query = `GET "${escapedKey}"`;

    if (keyType === 'string') {
      const val = await client.get(key);
      columns = ['key', 'value'];
      allRows = [[key, plain(val)]];
      query = `GET "${escapedKey}"`;
    } else if (keyType === 'hash') {
      const obj = await client.hgetall(key);
      columns = ['field', 'value'];
      allRows = Object.entries(obj || {}).map(([k, v]) => [k, plain(v)]);
      query = `HGETALL "${escapedKey}"`;
    } else if (keyType === 'list') {
      const items = await client.lrange(key, 0, -1);
      columns = ['index', 'value'];
      allRows = (items || []).map((v, i) => [i, plain(v)]);
      query = `LRANGE "${escapedKey}" 0 -1`;
    } else if (keyType === 'set') {
      const items = await client.smembers(key);
      columns = ['member'];
      allRows = (items || []).map((v) => [plain(v)]);
      query = `SMEMBERS "${escapedKey}"`;
    } else if (keyType === 'zset') {
      const items = await client.zrange(key, 0, -1, 'WITHSCORES');
      columns = ['member', 'score'];
      for (let i = 0; i < (items || []).length; i += 2) {
        allRows.push([plain(items[i]), Number(items[i + 1])]);
      }
      query = `ZRANGE "${escapedKey}" 0 -1 WITHSCORES`;
    } else if (keyType === 'stream') {
      const items = await client.xrange(key, '-', '+');
      columns = ['id', 'fields'];
      allRows = (items || []).map(([id, fields]) => [id, plain(fields)]);
      query = `XRANGE "${escapedKey}" - +`;
    } else {
      columns = ['key', 'type'];
      allRows = [[key, keyType]];
      query = `TYPE "${escapedKey}"`;
    }

    if (filter) {
      allRows = allRows.filter((row) => row.some((v) => String(v ?? '').toLowerCase().includes(filter)));
    }

    if (opts.sortCol) {
      const colIdx = columns.indexOf(opts.sortCol);
      if (colIdx >= 0) {
        const dir = String(opts.sortDir || '').toUpperCase() === 'DESC' ? -1 : 1;
        allRows.sort((a, b) => {
          const av = a[colIdx], bv = b[colIdx];
          if (typeof av === 'number' && typeof bv === 'number') return (av - bv) * dir;
          return String(av ?? '').localeCompare(String(bv ?? '')) * dir;
        });
      }
    }

    const slice = allRows.slice(offset, offset + limit);
    const hasMore = offset + limit < allRows.length;

    return {
      columns,
      rows: slice,
      rowCount: slice.length,
      hasMore,
      offset,
      limit,
      command: keyType.toUpperCase(),
      ms: Date.now() - t0,
      query,
      qualifiedName: key,
    };
  }

  async cancel() {
    return false;
  }
}

module.exports = { RedisDriver };
