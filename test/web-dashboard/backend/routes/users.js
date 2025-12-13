/**
 * User Management Routes
 * CRUD operations for users
 */

const express = require('express')
const router = express.Router()
const User = require('../models/User')
const { authenticate, adminOnly, ownerOrAdmin } = require('../middleware/auth')
const { asyncHandler } = require('../middleware/error-handler')

/**
 * GET /api/users
 * Get all users (admin only)
 */
router.get('/', authenticate, adminOnly, asyncHandler(async (req, res) => {
  const { page = 1, limit = 10, role } = req.query

  const users = await User.findAll({
    page: parseInt(page),
    limit: parseInt(limit),
    role
  })

  const total = await User.count({ role })

  res.json({
    success: true,
    users,
    pagination: {
      page: parseInt(page),
      limit: parseInt(limit),
      total,
      pages: Math.ceil(total / limit)
    }
  })
}))

/**
 * GET /api/users/:id
 * Get user by ID
 */
router.get('/:id', authenticate, ownerOrAdmin('id'), asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id)

  if (!user) {
    return res.status(404).json({
      success: false,
      error: 'User not found'
    })
  }

  delete user.password_hash

  res.json({
    success: true,
    user
  })
}))

/**
 * PUT /api/users/:id
 * Update user
 */
router.put('/:id', authenticate, ownerOrAdmin('id'), asyncHandler(async (req, res) => {
  const { name, email, role } = req.body
  const updates = {}

  // Only allow updating own name/email, or admin can update anything
  if (req.user.role === 'admin') {
    if (name) updates.name = name
    if (email) updates.email = email
    if (role) updates.role = role
  } else {
    if (name) updates.name = name
    if (email) updates.email = email
  }

  const user = await User.update(req.params.id, updates)

  delete user.password_hash

  res.json({
    success: true,
    user
  })
}))

/**
 * DELETE /api/users/:id
 * Delete user (admin only)
 */
router.delete('/:id', authenticate, adminOnly, asyncHandler(async (req, res) => {
  if (req.params.id === req.user.id.toString()) {
    return res.status(400).json({
      success: false,
      error: 'Cannot delete your own account'
    })
  }

  await User.delete(req.params.id)

  res.json({
    success: true,
    message: 'User deleted successfully'
  })
}))

/**
 * POST /api/users/:id/deactivate
 * Deactivate user (admin only)
 */
router.post('/:id/deactivate', authenticate, adminOnly, asyncHandler(async (req, res) => {
  const dbType = require('../database/db-factory').getDatabaseType()
  const isActive = dbType === 'postgres' ? false : 0

  await User.update(req.params.id, { is_active: isActive })

  res.json({
    success: true,
    message: 'User deactivated successfully'
  })
}))

/**
 * POST /api/users/:id/activate
 * Activate user (admin only)
 */
router.post('/:id/activate', authenticate, adminOnly, asyncHandler(async (req, res) => {
  const dbType = require('../database/db-factory').getDatabaseType()
  const isActive = dbType === 'postgres' ? true : 1

  await User.update(req.params.id, { is_active: isActive })

  res.json({
    success: true,
    message: 'User activated successfully'
  })
}))

module.exports = router

