// Driver for MongoDB (uses official mongodb driver).
const { plain, loadDriverModule, resolveSslMode, expandHome } = require('./utils');

class MongoDBDriver {
  constructor(c) {
    this.cfg = c;
    this.defaultDb = c.database || 'admin';
    this.client = null;
  }

  _buildUri() {
    const c = this.cfg;
    const auth = c.user ? `${encodeURIComponent(c.user)}:${encodeURIComponent(c.password || '')}@` : '';
    const host = c.host || 'localhost';
    const port = Number(c.port) || 27017;
    const db = c.database || 'admin';
    return `mongodb://${auth}${host}:${port}/${encodeURIComponent(db)}`;
  }

  async _client() {
    if (!this.client) {
      const { MongoClient } = loadDriverModule('mongodb', 'MongoDB');
      const c = this.cfg;
      const sslMode = resolveSslMode(c);
      const opts = { serverSelectionTimeoutMS: 5000 };
      if (sslMode !== 'disable') {
        opts.tls = true;
        opts.tlsAllowInvalidCertificates = sslMode === 'require';
        opts.tlsAllowInvalidHostnames = sslMode === 'require' || sslMode === 'verify-ca';
        if (c.sslCaPath) opts.tlsCAFile = expandHome(c.sslCaPath.trim());
        if (c.sslCertPath) opts.tlsCertificateKeyFile = expandHome(c.sslCertPath.trim());
      }
      this.client = new MongoClient(this._buildUri(), opts);
      await this.client.connect();
    }
    return this.client;
  }

  async connect() {
    const client = await this._client();
    await client.db(this.defaultDb).command({ ping: 1 });
  }

  async close() {
    if (this.client) {
      await this.client.close().catch(() => {});
      this.client = null;
    }
  }

  async listDatabases() {
    const client = await this._client();
    const res = await client.db('admin').admin().listDatabases();
    return (res.databases || []).map((d) => d.name).sort();
  }

  async listSchemas() {
    return ['collections'];
  }

  async listObjects(db) {
    const client = await this._client();
    const cols = await client.db(db || this.defaultDb).listCollections().toArray();
    return {
      tables: cols.filter((c) => c.type !== 'view').map((c) => c.name).sort(),
      views: cols.filter((c) => c.type === 'view').map((c) => c.name).sort(),
      matviews: [],
      sequences: [],
      functions: [],
    };
  }

  async tableMeta(db, _schema, collection) {
    const client = await this._client();
    const col = client.db(db || this.defaultDb).collection(collection);
    const sample = await col.findOne({});
    const idx = await col.indexes().catch(() => []);
    const columns = sample
      ? Object.entries(sample).map(([k, v]) => ({ name: k, type: v === null ? 'null' : typeof v, nullable: true, pk: k === '_id' }))
      : [];
    return {
      columns,
      indexes: idx.map((i) => ({ name: i.name, def: JSON.stringify(i.key) })),
      constraints: [],
    };
  }

  async run(db, _schema, input) {
    const client = await this._client();
    const database = client.db(db || this.defaultDb);
    const t0 = Date.now();
    const text = input.trim();

    // Support `db.<collection>.find({...})[.sort({...})][.skip(n)][.limit(n)]` shorthand or raw JSON command.
    const findMatch = text.match(/^db\.([a-zA-Z0-9_.-]+)\.find\(([\s\S]*?)\)(.*)$/);
    if (findMatch) {
      const colName = findMatch[1];
      const filterStr = findMatch[2].trim();
      const tail = findMatch[3] || '';
      const filter = filterStr ? JSON.parse(filterStr) : {};
      let cursor = database.collection(colName).find(filter);
      const sortMatch = tail.match(/\.sort\(([\s\S]*?)\)/);
      if (sortMatch && sortMatch[1].trim()) cursor = cursor.sort(JSON.parse(sortMatch[1]));
      const skipMatch = tail.match(/\.skip\((\d+)\)/);
      if (skipMatch) cursor = cursor.skip(Number(skipMatch[1]));
      const limitMatch = tail.match(/\.limit\((\d+)\)/);
      const limitNum = limitMatch ? Number(limitMatch[1]) : 200;
      const docs = await cursor.limit(limitNum).toArray();
      const keySet = new Set();
      docs.forEach((d) => Object.keys(d).forEach((k) => keySet.add(k)));
      const columns = [...keySet];
      const rows = docs.map((d) => columns.map((k) => plain(d[k] ?? null)));
      return { columns, rows, rowCount: rows.length, command: 'FIND', statements: 1, ms: Date.now() - t0 };
    }

    const cmd = JSON.parse(text);
    const result = await database.command(cmd);
    const entries = Object.entries(result);
    return {
      columns: ['key', 'value'],
      rows: entries.map(([k, v]) => [k, plain(v)]),
      rowCount: entries.length,
      command: 'COMMAND',
      statements: 1,
      ms: Date.now() - t0,
    };
  }

  async fetchTableData(db, _schema, collection, opts = {}) {
    const client = await this._client();
    const database = client.db(db || this.defaultDb);
    const t0 = Date.now();
    const limit = Math.max(1, Math.min(5000, Number(opts.limit) || 200));
    const offset = Math.max(0, Number(opts.offset) || 0);
    const filterText = (opts.filter || '').trim();
    const sortCol = (opts.sortCol || '').trim();
    const sortDir = String(opts.sortDir || '').toUpperCase() === 'DESC' ? -1 : 1;

    let filterObj = {};
    if (filterText) {
      try {
        filterObj = JSON.parse(filterText);
      } catch (e) {
        throw new Error(`MongoDB filter must be valid JSON (e.g. {"status":"active"}): ${e.message}`);
      }
    }

    let cursor = database.collection(collection).find(filterObj);
    if (sortCol) cursor = cursor.sort({ [sortCol]: sortDir });
    if (offset > 0) cursor = cursor.skip(offset);
    const docs = await cursor.limit(limit + 1).toArray();

    const hasMore = docs.length > limit;
    const pageDocs = hasMore ? docs.slice(0, limit) : docs;

    const keySet = new Set();
    pageDocs.forEach((d) => Object.keys(d).forEach((k) => keySet.add(k)));
    const columns = [...keySet];
    const rows = pageDocs.map((d) => columns.map((k) => plain(d[k] ?? null)));

    const parts = [`db.${collection}.find(${filterText || '{}'})`];
    if (sortCol) parts.push(`.sort(${JSON.stringify({ [sortCol]: sortDir })})`);
    if (offset > 0) parts.push(`.skip(${offset})`);
    parts.push(`.limit(${limit})`);

    return {
      columns,
      rows,
      rowCount: rows.length,
      hasMore,
      offset,
      limit,
      command: 'FIND',
      ms: Date.now() - t0,
      query: parts.join(''),
      qualifiedName: db ? `${db}.${collection}` : collection,
    };
  }

  async cancel() {
    return false;
  }
}

module.exports = { MongoDBDriver };
