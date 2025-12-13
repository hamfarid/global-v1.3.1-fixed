/**
 * Database Configuration
 * Supports both SQLite and PostgreSQL
 */

const path = require('path')

const config = {
  // Database type: 'sqlite' or 'postgres'
  type: process.env.DATABASE_TYPE || 'sqlite',

  // SQLite Configuration
  sqlite: {
    path: process.env.DATABASE_PATH || path.join(__dirname, '../database/test_results.db'),
    schema: path.join(__dirname, '../database/schema.sql')
  },

  // PostgreSQL Configuration
  postgres: {
    host: process.env.POSTGRES_HOST || 'localhost',
    port: parseInt(process.env.POSTGRES_PORT || '5432', 10),
    database: process.env.POSTGRES_DB || 'security_dashboard',
    user: process.env.POSTGRES_USER || 'dashboard_user',
    password: process.env.POSTGRES_PASSWORD || 'dashboard_pass',
    ssl: process.env.POSTGRES_SSL === 'true' ? { rejectUnauthorized: false } : false,
    pool: {
      min: parseInt(process.env.POSTGRES_POOL_MIN || '2', 10),
      max: parseInt(process.env.POSTGRES_POOL_MAX || '10', 10),
      idleTimeoutMillis: parseInt(process.env.POSTGRES_POOL_IDLE || '30000', 10)
    }
  },

  // Migration settings
  migrations: {
    directory: path.join(__dirname, '../database/migrations'),
    tableName: 'migrations'
  }
}

/**
 * Get database connection string
 */
function getConnectionString() {
  if (config.type === 'postgres') {
    const { host, port, database, user, password } = config.postgres
    return `postgresql://${user}:${password}@${host}:${port}/${database}`
  }
  return config.sqlite.path
}

/**
 * Get database configuration
 */
function getConfig() {
  return config.type === 'postgres' ? config.postgres : config.sqlite
}

module.exports = {
  config,
  getConnectionString,
  getConfig
}

