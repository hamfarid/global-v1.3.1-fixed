/**
 * JWT Utilities
 * Token generation and management
 */

const jwt = require('jsonwebtoken')
const crypto = require('crypto')
const apiConfig = require('../config/api')

/**
 * Generate access token
 */
function generateAccessToken(payload) {
  return jwt.sign(
    {
      userId: payload.userId || payload.id,
      email: payload.email,
      role: payload.role
    },
    apiConfig.jwt.secret,
    {
      expiresIn: apiConfig.jwt.expiresIn,
      issuer: 'security-dashboard',
      audience: 'security-dashboard-client'
    }
  )
}

/**
 * Generate refresh token
 */
function generateRefreshToken(payload) {
  return jwt.sign(
    {
      userId: payload.userId || payload.id,
      email: payload.email,
      type: 'refresh'
    },
    apiConfig.jwt.secret,
    {
      expiresIn: apiConfig.jwt.refreshExpiresIn,
      issuer: 'security-dashboard',
      audience: 'security-dashboard-client'
    }
  )
}

/**
 * Generate token pair (access + refresh)
 */
function generateTokenPair(payload) {
  return {
    accessToken: generateAccessToken(payload),
    refreshToken: generateRefreshToken(payload)
  }
}

/**
 * Verify token
 */
function verifyToken(token, options = {}) {
  try {
    return jwt.verify(token, apiConfig.jwt.secret, {
      issuer: 'security-dashboard',
      audience: 'security-dashboard-client',
      ...options
    })
  } catch (error) {
    throw error
  }
}

/**
 * Decode token without verification
 */
function decodeToken(token) {
  return jwt.decode(token)
}

/**
 * Generate password reset token
 */
function generateResetToken() {
  return crypto.randomBytes(32).toString('hex')
}

/**
 * Hash reset token for storage
 */
function hashResetToken(token) {
  return crypto.createHash('sha256').update(token).digest('hex')
}

/**
 * Generate email verification token
 */
function generateEmailVerificationToken() {
  return crypto.randomBytes(32).toString('hex')
}

/**
 * Get token expiration time
 */
function getTokenExpiration(token) {
  const decoded = decodeToken(token)
  if (decoded && decoded.exp) {
    return new Date(decoded.exp * 1000)
  }
  return null
}

/**
 * Check if token is expired
 */
function isTokenExpired(token) {
  const decoded = decodeToken(token)
  if (!decoded || !decoded.exp) {
    return true
  }
  return Date.now() >= decoded.exp * 1000
}

module.exports = {
  generateAccessToken,
  generateRefreshToken,
  generateTokenPair,
  verifyToken,
  decodeToken,
  generateResetToken,
  hashResetToken,
  generateEmailVerificationToken,
  getTokenExpiration,
  isTokenExpired
}

