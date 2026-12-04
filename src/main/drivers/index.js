const { PostgresDriver } = require('./postgres');
const { MySQLDriver } = require('./mysql');
const { SQLiteDriver } = require('./sqlite');
const { MSSQLDriver } = require('./mssql');
const { OracleDriver } = require('./oracle');
const { MongoDBDriver } = require('./mongodb');
const { RedisDriver } = require('./redis');
const { ClickHouseDriver } = require('./clickhouse');
const { SnowflakeDriver } = require('./snowflake');
const { getDriverCatalog, getDatabaseDef } = require('./registry');
const { analyzeExplainResult } = require('./explainAnalyzer');
const {
  fetchTableData,
  buildTableQuery,
  qualifiedTable,
  generateDmlStatements,
  commitTableChanges,
  buildExplainQuery,
  generateTableDdl,
  buildTruncateSql,
  buildDropSql,
  isWriteQuery,
} = require('./tableData');

const DRIVER_MAP = {
  postgres: PostgresDriver,
  mysql: MySQLDriver,
  mariadb: MySQLDriver,
  sqlite: SQLiteDriver,
  mssql: MSSQLDriver,
  oracle: OracleDriver,
  mongodb: MongoDBDriver,
  redis: RedisDriver,
  clickhouse: ClickHouseDriver,
  snowflake: SnowflakeDriver,
};

function createDriver(config) {
  const type = config.type || 'postgres';
  const DriverClass = DRIVER_MAP[type];
  if (!DriverClass) {
    throw new Error(`Unsupported database type: ${type}`);
  }
  return new DriverClass(config);
}

module.exports = {
  createDriver,
  getDriverCatalog,
  getDatabaseDef,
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
};
