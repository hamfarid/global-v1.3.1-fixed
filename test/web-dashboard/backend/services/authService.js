/**
 * Authentication Service
 * Business logic for authentication
 */

const User = require('../models/User')
const { generateTokenPair, verifyToken, generateResetToken, hashResetToken } = require('../utils/jwt')
const { query, getDatabaseType } = require('../database/db-factory')

class AuthService {
  /**
   * Register new user
   */
  async register(userData) {
    const { email, password, name } = userData

    // Check if user exists
    const existingUser = await User.findByEmail(email)
    if (existingUser) {
      throw new Error('User already exists')
    }

    // Validate password
    this.validatePassword(password)

    // Create user
    const user = await User.create({ email, password, name, role: 'user' })

    // Generate tokens
    const tokens = generateTokenPair({
      userId: user.id,
      email: user.email,
      role: user.role
    })

    // Remove password from response
    delete user.password_hash

    return {
      user,
      ...tokens
    }
  }

  /**
   * Login user
   */
  async login(email, password) {
    // Find user
    const user = await User.findByEmail(email)
    if (!user) {
      throw new Error('Invalid credentials')
    }

    // Check if user is active
    const dbType = getDatabaseType()
    const isActive = dbType === 'postgres' ? user.is_active : user.is_active === 1
    if (!isActive) {
      throw new Error('Account is disabled')
    }

    // Verify password
    const isValid = await User.verifyPassword(user, password)
    if (!isValid) {
      throw new Error('Invalid credentials')
    }

    // Update last login
    await User.updateLastLogin(user.id)

    // Generate tokens
    const tokens = generateTokenPair({
      userId: user.id,
      email: user.email,
      role: user.role
    })

    // Store refresh token
    await this.storeRefreshToken(user.id, tokens.refreshToken)

    // Remove password from response
    delete user.password_hash

    return {
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role
      },
      ...tokens
    }
  }

  /**
   * Refresh access token
   */
  async refreshToken(refreshToken) {
    try {
      // Verify refresh token
      const decoded = verifyToken(refreshToken)

      if (decoded.type !== 'refresh') {
        throw new Error('Invalid token type')
      }

      // Check if token exists in database
      const tokenExists = await this.checkRefreshToken(decoded.userId, refreshToken)
      if (!tokenExists) {
        throw new Error('Token not found or revoked')
      }

      // Get user
      const user = await User.findById(decoded.userId)
      if (!user) {
        throw new Error('User not found')
      }

      // Generate new tokens
      const tokens = generateTokenPair({
        userId: user.id,
        email: user.email,
        role: user.role
      })

      // Update refresh token
      await this.updateRefreshToken(decoded.userId, refreshToken, tokens.refreshToken)

      return tokens
    } catch (error) {
      throw new Error('Invalid refresh token')
    }
  }

  /**
   * Request password reset
   */
  async requestPasswordReset(email) {
    const user = await User.findByEmail(email)
    
    // Always return success to prevent email enumeration
    if (!user) {
      return { success: true, message: 'If email exists, reset link will be sent' }
    }

    // Generate reset token
    const resetToken = generateResetToken()
    const hashedToken = hashResetToken(resetToken)
    const expiresAt = new Date(Date.now() + 60 * 60 * 1000) // 1 hour

    // Store reset token
    await this.storeResetToken(user.id, hashedToken, expiresAt)

    // In production, send email here
    console.log(`Password reset token for ${email}: ${resetToken}`)

    return {
      success: true,
      message: 'Reset link sent to email',
      token: resetToken // Only for development
    }
  }

  /**
   * Reset password
   */
  async resetPassword(token, newPassword) {
    // Validate password
    this.validatePassword(newPassword)

    // Hash token
    const hashedToken = hashResetToken(token)

    // Find reset token
    const resetToken = await this.findResetToken(hashedToken)
    if (!resetToken || new Date() > new Date(resetToken.expires_at)) {
      throw new Error('Invalid or expired token')
    }

    // Update password
    await User.updatePassword(resetToken.user_id, newPassword)

    // Delete reset token
    await this.deleteResetToken(hashedToken)

    return { success: true, message: 'Password reset successful' }
  }

  /**
   * Change password
   */
  async changePassword(userId, currentPassword, newPassword) {
    // Get user
    const user = await User.findById(userId)
    if (!user) {
      throw new Error('User not found')
    }

    // Verify current password
    const isValid = await User.verifyPassword(user, currentPassword)
    if (!isValid) {
      throw new Error('Current password is incorrect')
    }

    // Validate new password
    this.validatePassword(newPassword)

    // Update password
    await User.updatePassword(userId, newPassword)

    return { success: true, message: 'Password changed successfully' }
  }

  /**
   * Logout (revoke refresh token)
   */
  async logout(userId, refreshToken) {
    await this.revokeRefreshToken(userId, refreshToken)
    return { success: true, message: 'Logged out successfully' }
  }

  /**
   * Validate password strength
   */
  validatePassword(password) {
    if (!password || password.length < 8) {
      throw new Error('Password must be at least 8 characters')
    }

    if (!/(?=.*[a-z])/.test(password)) {
      throw new Error('Password must contain at least one lowercase letter')
    }

    if (!/(?=.*[A-Z])/.test(password)) {
      throw new Error('Password must contain at least one uppercase letter')
    }

    if (!/(?=.*\d)/.test(password)) {
      throw new Error('Password must contain at least one number')
    }

    if (!/(?=.*[!@#$%^&*(),.?":{}|<>])/.test(password)) {
      throw new Error('Password must contain at least one special character')
    }
  }

  /**
   * Store refresh token
   */
  async storeRefreshToken(userId, token) {
    const dbType = getDatabaseType()
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) // 7 days

    if (dbType === 'postgres') {
      await query(
        `INSERT INTO refresh_tokens (user_id, token, expires_at) 
         VALUES ($1, $2, $3) 
         ON CONFLICT (user_id) DO UPDATE SET token = $2, expires_at = $3`,
        [userId, token, expiresAt]
      )
    } else {
      await query(
        `INSERT OR REPLACE INTO refresh_tokens (user_id, token, expires_at) 
         VALUES (?, ?, ?)`,
        [userId, token, expiresAt]
      )
    }
  }

  /**
   * Check refresh token
   */
  async checkRefreshToken(userId, token) {
    const result = await query(
      'SELECT * FROM refresh_tokens WHERE user_id = ? AND token = ? AND expires_at > ?',
      [userId, token, new Date().toISOString()]
    )
    return result.rows.length > 0
  }

  /**
   * Update refresh token
   */
  async updateRefreshToken(userId, oldToken, newToken) {
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
    await query(
      'UPDATE refresh_tokens SET token = ?, expires_at = ? WHERE user_id = ? AND token = ?',
      [newToken, expiresAt, userId, oldToken]
    )
  }

  /**
   * Revoke refresh token
   */
  async revokeRefreshToken(userId, token) {
    await query('DELETE FROM refresh_tokens WHERE user_id = ? AND token = ?', [userId, token])
  }

  /**
   * Store reset token
   */
  async storeResetToken(userId, hashedToken, expiresAt) {
    const dbType = getDatabaseType()

    if (dbType === 'postgres') {
      await query(
        `INSERT INTO password_reset_tokens (user_id, token_hash, expires_at) 
         VALUES ($1, $2, $3)`,
        [userId, hashedToken, expiresAt]
      )
    } else {
      await query(
        `INSERT INTO password_reset_tokens (user_id, token_hash, expires_at) 
         VALUES (?, ?, ?)`,
        [userId, hashedToken, expiresAt]
      )
    }
  }

  /**
   * Find reset token
   */
  async findResetToken(hashedToken) {
    const result = await query(
      'SELECT * FROM password_reset_tokens WHERE token_hash = ?',
      [hashedToken]
    )
    return result.rows[0] || null
  }

  /**
   * Delete reset token
   */
  async deleteResetToken(hashedToken) {
    await query('DELETE FROM password_reset_tokens WHERE token_hash = ?', [hashedToken])
  }
}

module.exports = new AuthService()

