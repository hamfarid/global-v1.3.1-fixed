/**
 * Authentication Routes v2
 * Database-backed authentication with JWT
 */

const express = require('express')
const router = express.Router()
const authService = require('../services/authService')
const { authenticate, optionalAuth } = require('../middleware/auth')
const { asyncHandler } = require('../middleware/error-handler')
const User = require('../models/User')

/**
 * POST /api/auth/register
 * Register new user
 */
router.post('/register', asyncHandler(async (req, res) => {
  const { email, password, name } = req.body

  if (!email || !password || !name) {
    return res.status(400).json({
      success: false,
      error: 'All fields are required'
    })
  }

  try {
    const result = await authService.register({ email, password, name })
    
    res.status(201).json({
      success: true,
      ...result
    })
  } catch (error) {
    if (error.message === 'User already exists') {
      return res.status(400).json({
        success: false,
        error: 'User already exists'
      })
    }
    throw error
  }
}))

/**
 * POST /api/auth/login
 * User login
 */
router.post('/login', asyncHandler(async (req, res) => {
  const { email, password } = req.body

  if (!email || !password) {
    return res.status(400).json({
      success: false,
      error: 'Email and password are required'
    })
  }

  try {
    const result = await authService.login(email, password)
    
    res.json({
      success: true,
      ...result
    })
  } catch (error) {
    if (error.message === 'Invalid credentials' || error.message === 'Account is disabled') {
      return res.status(401).json({
        success: false,
        error: error.message
      })
    }
    throw error
  }
}))

/**
 * POST /api/auth/refresh
 * Refresh access token
 */
router.post('/refresh', asyncHandler(async (req, res) => {
  const { refreshToken } = req.body

  if (!refreshToken) {
    return res.status(400).json({
      success: false,
      error: 'Refresh token is required'
    })
  }

  try {
    const tokens = await authService.refreshToken(refreshToken)
    
    res.json({
      success: true,
      ...tokens
    })
  } catch (error) {
    return res.status(401).json({
      success: false,
      error: 'Invalid refresh token'
    })
  }
}))

/**
 * POST /api/auth/logout
 * Logout user
 */
router.post('/logout', authenticate, asyncHandler(async (req, res) => {
  const { refreshToken } = req.body

  if (refreshToken) {
    await authService.logout(req.user.id, refreshToken)
  }

  res.json({
    success: true,
    message: 'Logged out successfully'
  })
}))

/**
 * GET /api/auth/me
 * Get current user
 */
router.get('/me', authenticate, asyncHandler(async (req, res) => {
  const user = await User.findById(req.user.id)
  
  if (!user) {
    return res.status(404).json({
      success: false,
      error: 'User not found'
    })
  }

  delete user.password_hash

  res.json({
    success: true,
    user: {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      email_verified: user.email_verified,
      created_at: user.created_at,
      last_login: user.last_login
    }
  })
}))

/**
 * POST /api/auth/forgot-password
 * Request password reset
 */
router.post('/forgot-password', asyncHandler(async (req, res) => {
  const { email } = req.body

  if (!email) {
    return res.status(400).json({
      success: false,
      error: 'Email is required'
    })
  }

  const result = await authService.requestPasswordReset(email)
  
  res.json(result)
}))

/**
 * POST /api/auth/reset-password
 * Reset password with token
 */
router.post('/reset-password', asyncHandler(async (req, res) => {
  const { token, password, confirmPassword } = req.body

  if (!token || !password || !confirmPassword) {
    return res.status(400).json({
      success: false,
      error: 'Token, password, and confirmation are required'
    })
  }

  if (password !== confirmPassword) {
    return res.status(400).json({
      success: false,
      error: 'Passwords do not match'
    })
  }

  try {
    const result = await authService.resetPassword(token, password)
    res.json(result)
  } catch (error) {
    return res.status(400).json({
      success: false,
      error: error.message
    })
  }
}))

/**
 * POST /api/auth/change-password
 * Change password (authenticated)
 */
router.post('/change-password', authenticate, asyncHandler(async (req, res) => {
  const { currentPassword, newPassword, confirmPassword } = req.body

  if (!currentPassword || !newPassword || !confirmPassword) {
    return res.status(400).json({
      success: false,
      error: 'All password fields are required'
    })
  }

  if (newPassword !== confirmPassword) {
    return res.status(400).json({
      success: false,
      error: 'New passwords do not match'
    })
  }

  try {
    const result = await authService.changePassword(
      req.user.id,
      currentPassword,
      newPassword
    )
    res.json(result)
  } catch (error) {
    return res.status(400).json({
      success: false,
      error: error.message
    })
  }
}))

module.exports = router

