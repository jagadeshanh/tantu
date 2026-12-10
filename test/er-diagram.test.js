const test = require('node:test');
const assert = require('node:assert/strict');
const Database = require('better-sqlite3');
const { loadErDiagram } = require('../src/main/drivers/erDiagram');

test('SQLite extracts composite and self-referencing foreign keys without interpreting names as SQL', async () => {
  const db = new Database(':memory:');
  db.exec('CREATE TABLE "parent table" (a INTEGER, b INTEGER, PRIMARY KEY(a,b)); CREATE TABLE child (a INTEGER, b INTEGER, FOREIGN KEY(a,b) REFERENCES "parent table"(a,b)); CREATE TABLE self (id INTEGER PRIMARY KEY, parent INTEGER REFERENCES self(id));');
  const result = await loadErDiagram({ _open: () => db }, 'sqlite', 'sample');
  assert.deepEqual(result.tables.map(t => t.name), ['child', 'parent table', 'self']);
  assert.deepEqual(result.links.filter(l => l.table === 'child').map(l => [l.column,l.targetTable,l.targetColumn]), [['a','parent table','a'], ['b','parent table','b']]);
  assert.equal(result.links.find(l => l.table === 'self').targetTable, 'self');
  db.close();
});

test('SQLite loads a large schema as a database-wide inventory', async () => {
  const db = new Database(':memory:');
  db.exec(Array.from({length: 2000}, (_, i) => `CREATE TABLE t${i} (id INTEGER PRIMARY KEY);`).join(''));
  const result = await loadErDiagram({ _open: () => db }, 'sqlite', 'sample');
  assert.equal(result.tables.length, 2000);
  assert.equal(result.links.length, 0);
  db.close();
});

test('PostgreSQL keeps schema-qualified names and relationship endpoints', async () => {
  let count = 0;
  const pool = { query: async () => ++count === 1
    ? { rows: [{ nspname:'public', relname:'child' }, { nspname:'other', relname:'parent' }] }
    : { rows: [{ source_schema:'public', source_table:'child', source_column:'pid', target_schema:'other', target_table:'parent', target_column:'id', constraint_name:'fk' }] } };
  const result = await loadErDiagram({pool: () => pool}, 'postgres', 'db');
  assert.equal(result.links[0].targetSchema, 'other');
  assert.equal(result.links[0].targetTable, 'parent');
});

test('non-relational drivers do not invent foreign keys', async () => {
  const mongo = await loadErDiagram({listObjects:async () => ({tables:['people']})}, 'mongodb', 'db');
  assert.equal(mongo.tables[0].name, 'people'); assert.equal(mongo.links.length,0);
  const redis = await loadErDiagram({}, 'redis', 'db0');
  assert.equal(redis.tables.length,0); assert.match(redis.note,/key-value/);
});

test('MySQL binds the selected database and preserves declared foreign keys', async () => {
  const calls=[];
  const pool={query:async (sql,args) => { calls.push(args); return calls.length===1
    ? [[{TABLE_SCHEMA:'app',TABLE_NAME:'orders'},{TABLE_SCHEMA:'app',TABLE_NAME:'users'}]]
    : [[{TABLE_SCHEMA:'app',TABLE_NAME:'orders',COLUMN_NAME:'user_id',REFERENCED_TABLE_SCHEMA:'app',REFERENCED_TABLE_NAME:'users',REFERENCED_COLUMN_NAME:'id',CONSTRAINT_NAME:'fk'}]]; }};
  const result=await loadErDiagram({_pool:()=>pool},'mariadb','app');
  assert.deepEqual(calls,[['app'],['app']]); assert.equal(result.links[0].targetTable,'users');
});

test('Snowflake quotes database identifiers and maps imported keys', async () => {
  const statements=[];
  const driver={_exec:async sql => { statements.push(sql); return statements.length===1
    ? {rows:[{schema_name:'PUBLIC',name:'A'},{schema_name:'PUBLIC',name:'B'}]}
    : {rows:[{fk_schema_name:'PUBLIC',fk_table_name:'A',fk_column_name:'B_ID',pk_schema_name:'PUBLIC',pk_table_name:'B',pk_column_name:'ID',fk_name:'FK'}]}; }};
  const result=await loadErDiagram(driver,'snowflake','A"B');
  assert.match(statements[0], /"A""B"/); assert.equal(result.links[0].targetColumn,'ID');
});

test('metadata errors are returned to the caller', async () => {
  await assert.rejects(loadErDiagram({_pool:()=>({query:async()=>{throw Error('permission denied');}})},'mysql','db'),/permission denied/);
});
