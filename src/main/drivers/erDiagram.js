// Database-wide ER metadata. Relationships represent declared foreign keys, never inferred joins.
async function loadErDiagram(driver, type, database) {
  if (typeof database !== 'string' || !database) throw new Error('Select a database first.');
  let tables = [], links = [], note = '';
  if (type === 'postgres') {
    const pool = driver.pool(database);
    const t = await pool.query(`SELECT n.nspname, c.relname FROM pg_class c JOIN pg_namespace n ON n.oid=c.relnamespace WHERE c.relkind IN ('r','p','f') AND n.nspname !~ '^pg_' AND n.nspname <> 'information_schema' ORDER BY 1,2`);
    const f = await pool.query(`SELECT ns.nspname AS source_schema, s.relname AS source_table, a.attname AS source_column, nt.nspname AS target_schema, t.relname AS target_table, b.attname AS target_column, con.conname AS constraint_name FROM pg_constraint con JOIN pg_class s ON s.oid=con.conrelid JOIN pg_namespace ns ON ns.oid=s.relnamespace JOIN pg_class t ON t.oid=con.confrelid JOIN pg_namespace nt ON nt.oid=t.relnamespace CROSS JOIN LATERAL unnest(con.conkey,con.confkey) AS k(src,dst) JOIN pg_attribute a ON a.attrelid=s.oid AND a.attnum=k.src JOIN pg_attribute b ON b.attrelid=t.oid AND b.attnum=k.dst WHERE con.contype='f'`);
    tables = t.rows.map(r => [r.nspname, r.relname]); links = f.rows.map(r => Object.values(r));
  } else if (type === 'mysql' || type === 'mariadb') {
    const [t] = await driver._pool().query(`SELECT TABLE_SCHEMA, TABLE_NAME FROM information_schema.TABLES WHERE TABLE_SCHEMA=? AND TABLE_TYPE='BASE TABLE' ORDER BY TABLE_NAME`, [database]);
    const [f] = await driver._pool().query(`SELECT TABLE_SCHEMA, TABLE_NAME, COLUMN_NAME, REFERENCED_TABLE_SCHEMA, REFERENCED_TABLE_NAME, REFERENCED_COLUMN_NAME, CONSTRAINT_NAME FROM information_schema.KEY_COLUMN_USAGE WHERE TABLE_SCHEMA=? AND REFERENCED_TABLE_NAME IS NOT NULL ORDER BY CONSTRAINT_NAME, ORDINAL_POSITION`, [database]);
    tables = t.map(r => Object.values(r)); links = f.map(r => Object.values(r));
  } else if (type === 'sqlite') {
    const db = driver._open();
    tables = db.prepare(`SELECT 'main', name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%' ORDER BY name`).raw().all();
    links = db.prepare(`SELECT 'main', m.name, f."from", 'main', f."table", f."to", CAST(f.id AS TEXT) FROM sqlite_master m JOIN pragma_foreign_key_list(m.name) f WHERE m.type='table' AND m.name NOT LIKE 'sqlite_%' ORDER BY m.name, f.id, f.seq`).raw().all();
  } else if (type === 'mssql') {
    const pool = await driver._pool(database);
    const t = await pool.request().query(`SELECT s.name AS schema_name, t.name AS table_name FROM sys.tables t JOIN sys.schemas s ON s.schema_id=t.schema_id ORDER BY s.name,t.name`);
    const f = await pool.request().query(`SELECT ss.name AS source_schema, st.name AS source_table, sc.name AS source_column, ts.name AS target_schema, tt.name AS target_table, tc.name AS target_column, fk.name AS constraint_name FROM sys.foreign_key_columns f JOIN sys.foreign_keys fk ON fk.object_id=f.constraint_object_id JOIN sys.tables st ON st.object_id=f.parent_object_id JOIN sys.schemas ss ON ss.schema_id=st.schema_id JOIN sys.columns sc ON sc.object_id=st.object_id AND sc.column_id=f.parent_column_id JOIN sys.tables tt ON tt.object_id=f.referenced_object_id JOIN sys.schemas ts ON ts.schema_id=tt.schema_id JOIN sys.columns tc ON tc.object_id=tt.object_id AND tc.column_id=f.referenced_column_id ORDER BY fk.name,f.constraint_column_id`);
    tables=t.recordset.map(r=>Object.values(r)); links=f.recordset.map(r=>Object.values(r));
  } else if (type === 'oracle') {
    const conn = await driver._conn();
    const t = await conn.execute(`SELECT OWNER,TABLE_NAME FROM ALL_TABLES ORDER BY OWNER,TABLE_NAME`);
    const f = await conn.execute(`SELECT c.OWNER,c.TABLE_NAME,cc.COLUMN_NAME,r.OWNER,r.TABLE_NAME,rc.COLUMN_NAME,c.CONSTRAINT_NAME FROM ALL_CONSTRAINTS c JOIN ALL_CONS_COLUMNS cc ON cc.OWNER=c.OWNER AND cc.CONSTRAINT_NAME=c.CONSTRAINT_NAME JOIN ALL_CONSTRAINTS r ON r.OWNER=c.R_OWNER AND r.CONSTRAINT_NAME=c.R_CONSTRAINT_NAME JOIN ALL_CONS_COLUMNS rc ON rc.OWNER=r.OWNER AND rc.CONSTRAINT_NAME=r.CONSTRAINT_NAME AND rc.POSITION=cc.POSITION WHERE c.CONSTRAINT_TYPE='R' ORDER BY c.OWNER,c.CONSTRAINT_NAME,cc.POSITION`);
    tables=t.rows; links=f.rows;
  } else if (type === 'snowflake') {
    const identifier = `"${database.replace(/"/g, '""')}"`;
    const t = await driver._exec(`SHOW TABLES IN DATABASE ${identifier}`);
    const f = await driver._exec(`SHOW IMPORTED KEYS IN DATABASE ${identifier}`);
    tables=t.rows.map(r=>[r.schema_name,r.name]);
    links=f.rows.map(r=>[r.fk_schema_name,r.fk_table_name,r.fk_column_name,r.pk_schema_name,r.pk_table_name,r.pk_column_name,r.fk_name]);
    note='Snowflake constraints may be informational rather than enforced.';
  } else if (type === 'clickhouse') {
    const objects=await driver.listObjects(database); tables=objects.tables.map(name=>[database,name]);
    note='ClickHouse does not expose relational foreign keys here.';
  } else if (type === 'mongodb') {
    const objects=await driver.listObjects(database); tables=objects.tables.map(name=>['collections',name]);
    note='MongoDB collections do not declare relational foreign keys; relationships are not inferred.';
  } else if (type === 'redis') {
    return { tables: [], links: [], note: 'Redis is a key-value store and does not expose tables or foreign-key relationships for an ER diagram.' };
  } else throw new Error(`ER diagrams are not supported for ${type}.`);
  const entities=tables.map(([schema,name])=>({schema:String(schema),name:String(name)}));
  const keys=new Set(entities.map(t=>JSON.stringify([t.schema,t.name])));
  const relationships=links.filter(r=>r.length>=6 && keys.has(JSON.stringify([String(r[0]),String(r[1])])) && keys.has(JSON.stringify([String(r[3]),String(r[4])]))).map(([schema,table,column,targetSchema,targetTable,targetColumn,name])=>({schema,table,column,targetSchema,targetTable,targetColumn,name}));
  return {tables:entities, links:relationships, note};
}
module.exports = { loadErDiagram };
