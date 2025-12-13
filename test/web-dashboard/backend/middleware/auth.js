/**
 * Authentication Middleware
 * JWT token verification and user authentication
 */

const jwt = require('jsonwebtoken')
const apiConfig = require('../config/api')

/**
 * Verify JWT token and attach user to request
 */
const authenticate = (req, res, next) => {
  try {
    const authHeader = req.headers.authorization

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        error: 'UNAUTHORIZED',
        message: 'Authentication token required'
      })
    }

    const token = authHeader.split(' ')[1]

    if (!token) {
      return res.status(401).json({
        success: false,
        error: 'UNAUTHORIZED',
        message: 'Invalid token format'
      })
    }

    // Verify token
    const decoded = jwt.verify(token, apiConfig.jwt.secret)

    // Attach user info to request
    req.user = {
      id: decoded.userId,
      email: decoded.email,
      role: decoded.role
    }

    next()
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({
        success: false,
        error: 'TOKEN_EXPIRED',
        message: 'Token has expired'
      })
    }

    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({
        success: false,
        error: 'INVALID_TOKEN',
        message: 'Invalid token'
      })
    }

    return res.status(500).json({
      success: false,
      error: 'AUTH_ERROR',
      message: 'Authentication error'
    })
  }
}

/**
 * Optional authentication - doesn't fail if no token
 */
const optionalAuth = (req, res, next) => {
  try {
    const authHeader = req.headers.authorization

    if (authHeader && authHeader.startsWith('Bearer ')) {
      const token = authHeader.split(' ')[1]
      const decoded = jwt.verify(token, apiConfig.jwt.secret)
      req.user = {
        id: decoded.userId,
        email: decoded.email,
        role: decoded.role
      }
    }

    next()
  } catch (error) {
    // Ignore errors for optional auth
    next()
  }
}

/**
 * Role-based authorization
 */
const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        error: 'UNAUTHORIZED',
        message: 'Authentication required'
      })
    }

    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        error: 'FORBIDDEN',
        message: 'Insufficient permissions'
      })
    }

    next()
  }
}

/**
 * Admin only middleware
 */
const adminOnly = authorize('admin')

/**
 * Check if user owns resource or is admin
 */
const ownerOrAdmin = (userIdField = 'userId') => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        error: 'UNAUTHORIZED',
        message: 'Authentication required'
      })
    }

    // Admin can access anything
    if (req.user.role === 'admin') {
      return next()
    }

    // Check if user owns the resource
    const resourceUserId = req.params[userIdField] || req.body[userIdField] || req.query[userIdField]

    if (resourceUserId && resourceUserId.toString() === req.user.id.toString()) {
      return next()
    }

    return res.status(403).json({
      success: false,
      error: 'FORBIDDEN',
      message: 'Access denied'
    })
  }
}

module.exports = {
  authenticate,
  optionalAuth,
  authorize,
  adminOnly,
  ownerOrAdmin
}

