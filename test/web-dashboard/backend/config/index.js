/**
 * Configuration Index
 * Centralized configuration exports
 */

const databaseConfig = require('./database')
const apiConfig = require('./api')

module.exports = {
  database: databaseConfig,
  api: apiConfig
}
