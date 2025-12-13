#!/usr/bin/env node

/**
 * Database Initialization Script
 * Initializes database on startup
 */

const { initDatabase, closeDatabase } = require('../database/db-factory')

async function initialize() {
  try {
    console.log('🔄 Initializing database...')
    await initDatabase()
    console.log('✅ Database initialized successfully')
    await closeDatabase()
    process.exit(0)
  } catch (error) {
    console.error('❌ Database initialization failed:', error)
    process.exit(1)
  }
}

if (require.main === module) {
  initialize()
}

module.exports = { initialize }

