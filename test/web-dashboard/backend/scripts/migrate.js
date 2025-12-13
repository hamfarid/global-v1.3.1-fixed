#!/usr/bin/env node

/**
 * Database Migration Script
 * Runs database migrations
 */

const { initDatabase, closeDatabase, getDatabaseType } = require('../database/db-factory')
const fs = require('fs')
const path = require('path')

async function runMigrations() {
  try {
    console.log('🔄 Initializing database...')
    await initDatabase()
    
    const dbType = getDatabaseType()
    console.log(`📦 Database type: ${dbType}`)

    if (dbType === 'postgres') {
      const db = require('../database/db-factory').getDatabase()
      const migrationsDir = path.join(__dirname, '../database/migrations')
      
      if (!fs.existsSync(migrationsDir)) {
        console.log('⚠️ Migrations directory not found')
        return
      }

      // Create migrations table
      await db.query(`
        CREATE TABLE IF NOT EXISTS migrations (
          id SERIAL PRIMARY KEY,
          name VARCHAR(255) NOT NULL UNIQUE,
          executed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
      `)

      // Get executed migrations
      const result = await db.query('SELECT name FROM migrations')
      const executed = new Set(result.rows.map(row => row.name))

      // Get migration files
      const files = fs.readdirSync(migrationsDir)
        .filter(file => file.endsWith('.sql'))
        .sort()

      console.log(`📋 Found ${files.length} migration files`)

      // Execute pending migrations
      for (const file of files) {
        if (!executed.has(file)) {
          console.log(`▶️ Running migration: ${file}`)
          const migration = fs.readFileSync(path.join(migrationsDir, file), 'utf8')
          await db.query(migration)
          await db.query('INSERT INTO migrations (name) VALUES ($1)', [file])
          console.log(`✅ Migration completed: ${file}`)
        } else {
          console.log(`⏭️ Skipping already executed: ${file}`)
        }
      }

      console.log('✅ All migrations completed')
    } else {
      console.log('ℹ️ SQLite migrations are handled by schema.sql')
    }

    await closeDatabase()
  } catch (error) {
    console.error('❌ Migration failed:', error)
    process.exit(1)
  }
}

if (require.main === module) {
  runMigrations()
}

module.exports = { runMigrations }

