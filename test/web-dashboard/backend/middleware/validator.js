/**
 * Request Validation Middleware
 * Validates request data
 */

/**
 * Validate email format
 */
function validateEmail(email) {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  return emailRegex.test(email)
}

/**
 * Validate URL format
 */
function validateURL(url) {
  try {
    new URL(url)
    return true
  } catch {
    return false
  }
}

/**
 * Validate password strength
 */
function validatePassword(password) {
  if (!password || password.length < 8) {
    return { valid: false, error: 'Password must be at least 8 characters' }
  }

  if (!/(?=.*[a-z])/.test(password)) {
    return { valid: false, error: 'Password must contain at least one lowercase letter' }
  }

  if (!/(?=.*[A-Z])/.test(password)) {
    return { valid: false, error: 'Password must contain at least one uppercase letter' }
  }

  if (!/(?=.*\d)/.test(password)) {
    return { valid: false, error: 'Password must contain at least one number' }
  }

  if (!/(?=.*[!@#$%^&*(),.?":{}|<>])/.test(password)) {
    return { valid: false, error: 'Password must contain at least one special character' }
  }

  return { valid: true }
}

/**
 * Sanitize string input
 */
function sanitizeString(str) {
  if (typeof str !== 'string') return str
  return str.trim().replace(/[<>]/g, '')
}

/**
 * Validate required fields
 */
function validateRequired(data, fields) {
  const missing = []
  for (const field of fields) {
    if (data[field] === undefined || data[field] === null || data[field] === '') {
      missing.push(field)
    }
  }
  return {
    valid: missing.length === 0,
    missing
  }
}

/**
 * Validation middleware factory
 */
function validate(schema) {
  return (req, res, next) => {
    const errors = []

    // Validate required fields
    if (schema.required) {
      const requiredCheck = validateRequired(req.body, schema.required)
      if (!requiredCheck.valid) {
        errors.push(`Missing required fields: ${requiredCheck.missing.join(', ')}`)
      }
    }

    // Validate email
    if (schema.email && req.body.email) {
      if (!validateEmail(req.body.email)) {
        errors.push('Invalid email format')
      }
    }

    // Validate password
    if (schema.password && req.body.password) {
      const passwordCheck = validatePassword(req.body.password)
      if (!passwordCheck.valid) {
        errors.push(passwordCheck.error)
      }
    }

    // Validate URL
    if (schema.url && req.body.url) {
      if (!validateURL(req.body.url)) {
        errors.push('Invalid URL format')
      }
    }

    // Sanitize strings
    if (schema.sanitize) {
      for (const field of schema.sanitize) {
        if (req.body[field]) {
          req.body[field] = sanitizeString(req.body[field])
        }
      }
    }

    if (errors.length > 0) {
      return res.status(400).json({
        success: false,
        error: 'VALIDATION_ERROR',
        message: 'Validation failed',
        errors
      })
    }

    next()
  }
}

module.exports = {
  validate,
  validateEmail,
  validateURL,
  validatePassword,
  sanitizeString,
  validateRequired
}

