/**
 * User Model
 * Database operations for users
 */

const bcrypt = require('bcryptjs')
const { query, getDatabase, getDatabaseType } = require('../database/db-factory')

class User {
  /**
   * Create user table if not exists
   */
  static async createTable() {
    const dbType = getDatabaseType()
    const db = getDatabase()

    if (dbType === 'postgres') {
      await db.query(`
        CREATE TABLE IF NOT EXISTS users (
          id SERIAL PRIMARY KEY,
          email VARCHAR(255) UNIQUE NOT NULL,
          password_hash VARCHAR(255) NOT NULL,
          name VARCHAR(255),
          role VARCHAR(50) DEFAULT 'user',
          email_verified BOOLEAN DEFAULT FALSE,
          password_changed_at TIMESTAMP,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
          last_login TIMESTAMP,
          is_active BOOLEAN DEFAULT TRUE
        )
      `)

      await db.query(`
        CREATE INDEX IF NOT EXISTS idx_users_email ON users(email)
      `)
    } else {
      // SQLite
      await query(`
        CREATE TABLE IF NOT EXISTS users (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          email TEXT UNIQUE NOT NULL,
          password_hash TEXT NOT NULL,
          name TEXT,
          role TEXT DEFAULT 'user',
          email_verified INTEGER DEFAULT 0,
          password_changed_at TEXT,
          created_at TEXT DEFAULT CURRENT_TIMESTAMP,
          updated_at TEXT DEFAULT CURRENT_TIMESTAMP,
          last_login TEXT,
          is_active INTEGER DEFAULT 1
        )
      `)

      await query(`
        CREATE INDEX IF NOT EXISTS idx_users_email ON users(email)
      `)
    }
  }

  /**
   * Create user
   */
  static async create(userData) {
    const { email, password, name, role = 'user' } = userData

    // Hash password
    const passwordHash = await bcrypt.hash(password, 12)

    const dbType = getDatabaseType()

    if (dbType === 'postgres') {
      const result = await query(
        `INSERT INTO users (email, password_hash, name, role) 
         VALUES ($1, $2, $3, $4) 
         RETURNING id, email, name, role, created_at`,
        [email.toLowerCase(), passwordHash, name, role]
      )
      return result.rows[0]
    } else {
      const result = await query(
        `INSERT INTO users (email, password_hash, name, role) 
         VALUES (?, ?, ?, ?)`,
        [email.toLowerCase(), passwordHash, name, role]
      )
      return await this.findById(result.lastID)
    }
  }

  /**
   * Find user by ID
   */
  static async findById(id) {
    const result = await query('SELECT * FROM users WHERE id = ?', [id])
    return result.rows[0] || null
  }

  /**
   * Find user by email
   */
  static async findByEmail(email) {
    const dbType = getDatabaseType()
    const params = [email.toLowerCase()]

    if (dbType === 'postgres') {
      const result = await query('SELECT * FROM users WHERE email = $1', params)
      return result.rows[0] || null
    } else {
      const result = await query('SELECT * FROM users WHERE email = ?', params)
      return result.rows[0] || null
    }
  }

  /**
   * Update user
   */
  static async update(id, updates) {
    const dbType = getDatabaseType()
    const fields = []
    const values = []

    Object.keys(updates).forEach((key) => {
      if (key !== 'id' && key !== 'password_hash') {
        fields.push(key)
        values.push(updates[key])
      }
    })

    if (fields.length === 0) {
      return await this.findById(id)
    }

    fields.push('updated_at')
    values.push(new Date().toISOString())

    const setClause = fields.map((field, index) => {
      if (dbType === 'postgres') {
        return `${field} = $${index + 1}`
      }
      return `${field} = ?`
    }).join(', ')

    values.push(id)

    if (dbType === 'postgres') {
      await query(
        `UPDATE users SET ${setClause} WHERE id = $${values.length}`,
        values
      )
    } else {
      await query(
        `UPDATE users SET ${setClause} WHERE id = ?`,
        values
      )
    }

    return await this.findById(id)
  }

  /**
   * Update password
   */
  static async updatePassword(id, newPassword) {
    const passwordHash = await bcrypt.hash(newPassword, 12)
    const passwordChangedAt = new Date().toISOString()

    const dbType = getDatabaseType()

    if (dbType === 'postgres') {
      await query(
        `UPDATE users SET password_hash = $1, password_changed_at = $2, updated_at = $3 WHERE id = $4`,
        [passwordHash, passwordChangedAt, passwordChangedAt, id]
      )
    } else {
      await query(
        `UPDATE users SET password_hash = ?, password_changed_at = ?, updated_at = ? WHERE id = ?`,
        [passwordHash, passwordChangedAt, passwordChangedAt, id]
      )
    }

    return await this.findById(id)
  }

  /**
   * Verify password
   */
  static async verifyPassword(user, password) {
    return await bcrypt.compare(password, user.password_hash)
  }

  /**
   * Update last login
   */
  static async updateLastLogin(id) {
    const lastLogin = new Date().toISOString()
    return await this.update(id, { last_login: lastLogin })
  }

  /**
   * Delete user
   */
  static async delete(id) {
    await query('DELETE FROM users WHERE id = ?', [id])
    return true
  }

  /**
   * Get all users (with pagination)
   */
  static async findAll(options = {}) {
    const { page = 1, limit = 10, role } = options
    const offset = (page - 1) * limit

    let sql = 'SELECT id, email, name, role, created_at, last_login, is_active FROM users'
    const params = []

    if (role) {
      sql += ' WHERE role = ?'
      params.push(role)
    }

    sql += ' ORDER BY created_at DESC'

    const dbType = getDatabaseType()
    if (dbType === 'postgres') {
      sql += ` LIMIT $${params.length + 1} OFFSET $${params.length + 2}`
      params.push(limit, offset)
    } else {
      sql += ' LIMIT ? OFFSET ?'
      params.push(limit, offset)
    }

    const result = await query(sql, params)
    return result.rows || []
  }

  /**
   * Count users
   */
  static async count(conditions = {}) {
    const dbType = getDatabaseType()
    let sql = 'SELECT COUNT(*) as count FROM users'
    const params = []

    if (conditions.role) {
      if (dbType === 'postgres') {
        sql += ' WHERE role = $1'
      } else {
        sql += ' WHERE role = ?'
      }
      params.push(conditions.role)
    }

    const result = await query(sql, params)
    return dbType === 'postgres' ? parseInt(result.rows[0].count) : result.rows[0].count
  }
}

module.exports = User

