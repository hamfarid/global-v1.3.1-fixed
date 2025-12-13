/**
 * Database Factory
 * Creates appropriate database connection based on configuration
 */

const sqlite3 = require('sqlite3').verbose()
const path = require('path')
const fs = require('fs')
const { config, getConfig } = require('../config/database')

let db = null
let dbType = null

/**
 * Initialize SQLite database
 */
function initSQLite() {
  return new Promise(async (resolve, reject) => {
    const sqliteConfig = getConfig()
    const dbPath = sqliteConfig.path
    const schemaPath = sqliteConfig.schema

    // Ensure directory exists
    const dbDir = path.dirname(dbPath)
    if (!fs.existsSync(dbDir)) {
      fs.mkdirSync(dbDir, { recursive: true })
    }

    db = new sqlite3.Database(dbPath, async (err) => {
      if (err) {
        console.error('❌ Error opening SQLite database:', err)
        reject(err)
        return
      }

      console.log('✅ SQLite database connected:', dbPath)

      // Read and execute schema
      if (fs.existsSync(schemaPath)) {
        const schema = fs.readFileSync(schemaPath, 'utf8')
        db.exec(schema, async (err) => {
          if (err) {
            console.error('❌ Error creating SQLite schema:', err)
            reject(err)
            return
          }
          console.log('✅ SQLite schema created')

          // Also create user tables
          try {
            const userSchemaPath = path.join(__dirname, 'schema-users.sql')
            if (fs.existsSync(userSchemaPath)) {
              const userSchema = fs.readFileSync(userSchemaPath, 'utf8')
              db.exec(userSchema, (err) => {
                if (err) {
                  console.warn('⚠️ Error creating user schema:', err)
                } else {
                  console.log('✅ User tables created')
                }
                resolve(db)
              })
            } else {
              resolve(db)
            }
          } catch (error) {
            console.warn('⚠️ Error creating user tables:', error)
            resolve(db)
          }
        })
      } else {
        console.warn('⚠️ Schema file not found:', schemaPath)
        resolve(db)
      }
    })
  })
}

/**
 * Initialize PostgreSQL database
 */
async function initPostgreSQL() {
  try {
    const pg = require('pg')
    const { Pool } = pg
    const postgresConfig = getConfig()

    const pool = new Pool({
      host: postgresConfig.host,
      port: postgresConfig.port,
      database: postgresConfig.database,
      user: postgresConfig.user,
      password: postgresConfig.password,
      ssl: postgresConfig.ssl,
      ...postgresConfig.pool
    })

    // Test connection
    const client = await pool.connect()
    console.log('✅ PostgreSQL database connected')
    client.release()

    // Run migrations
    await runMigrations(pool)

    db = pool
    return pool
  } catch (error) {
    console.error('❌ Error connecting to PostgreSQL:', error)
    throw error
  }
}

/**
 * Run database migrations
 */
async function runMigrations(pool) {
  try {
    const migrationsDir = path.join(__dirname, 'migrations')
    if (!fs.existsSync(migrationsDir)) {
      console.log('⚠️ Migrations directory not found, skipping migrations')
      return
    }

    // Create migrations table if it doesn't exist
    await pool.query(`
      CREATE TABLE IF NOT EXISTS migrations (
        id SERIAL PRIMARY KEY,
        name VARCHAR(255) NOT NULL UNIQUE,
        executed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `)

    // Get executed migrations
    const result = await pool.query('SELECT name FROM migrations')
    const executed = new Set(result.rows.map(row => row.name))

    // Get migration files
    const files = fs.readdirSync(migrationsDir)
      .filter(file => file.endsWith('.sql'))
      .sort()

    // Execute pending migrations
    for (const file of files) {
      if (!executed.has(file)) {
        console.log(`📦 Running migration: ${file}`)
        const migration = fs.readFileSync(path.join(migrationsDir, file), 'utf8')
        await pool.query(migration)
        await pool.query('INSERT INTO migrations (name) VALUES ($1)', [file])
        console.log(`✅ Migration completed: ${file}`)
      }
    }

    // Also create user tables if they don't exist
    const User = require('../models/User')
    await User.createTable()
  } catch (error) {
    console.error('❌ Error running migrations:', error)
    throw error
  }
}

/**
 * Initialize database based on configuration
 */
async function initDatabase() {
  try {
    dbType = config.type

    if (dbType === 'postgres') {
      db = await initPostgreSQL()
    } else {
      db = await initSQLite()
    }

    return db
  } catch (error) {
    console.error('❌ Database initialization failed:', error)
    throw error
  }
}

/**
 * Close database connection
 */
async function closeDatabase() {
  try {
    if (!db) {
      return
    }

    if (dbType === 'postgres') {
      await db.end()
      console.log('✅ PostgreSQL connection closed')
    } else {
      return new Promise((resolve, reject) => {
        db.close((err) => {
          if (err) {
            console.error('❌ Error closing SQLite database:', err)
            reject(err)
            return
          }
          console.log('✅ SQLite connection closed')
          db = null
          resolve()
        })
      })
    }
  } catch (error) {
    console.error('❌ Error closing database:', error)
    throw error
  }
}

/**
 * Get database instance
 */
function getDatabase() {
  return db
}

/**
 * Get database type
 */
function getDatabaseType() {
  return dbType
}

/**
 * Execute query (works with both SQLite and PostgreSQL)
 */
async function query(sql, params = []) {
  if (!db) {
    throw new Error('Database not initialized')
  }

  if (dbType === 'postgres') {
    const result = await db.query(sql, params)
    return {
      rows: result.rows,
      changes: result.rowCount,
      lastID: result.rows[0]?.id
    }
  } else {
    return new Promise((resolve, reject) => {
      if (sql.trim().toUpperCase().startsWith('SELECT')) {
        db.all(sql, params, (err, rows) => {
          if (err) {
            reject(err)
            return
          }
          resolve({ rows, changes: rows.length, lastID: null })
        })
      } else {
        db.run(sql, params, function(err) {
          if (err) {
            reject(err)
            return
          }
          resolve({
            rows: [],
            changes: this.changes,
            lastID: this.lastID
          })
        })
      }
    })
  }
}

module.exports = {
  initDatabase,
  closeDatabase,
  getDatabase,
  getDatabaseType,
  query
}

