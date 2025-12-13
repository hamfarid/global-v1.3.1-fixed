/**
 * Rate Limiting Middleware
 * Prevents abuse and ensures fair usage
 */

const apiConfig = require('../config/api')

// Simple in-memory rate limiter (use Redis in production)
const rateLimitStore = new Map()

/**
 * Rate limiter middleware
 */
function rateLimiter(req, res, next) {
  if (!apiConfig.rateLimit.enabled) {
    return next()
  }

  const key = req.ip || req.connection.remoteAddress
  const now = Date.now()
  const windowStart = now - apiConfig.rateLimit.window

  // Get or create rate limit entry
  let entry = rateLimitStore.get(key)

  if (!entry) {
    entry = {
      requests: [],
      resetTime: now + apiConfig.rateLimit.window
    }
    rateLimitStore.set(key, entry)
  }

  // Clean old requests
  entry.requests = entry.requests.filter(time => time > windowStart)

  // Check if limit exceeded
  if (entry.requests.length >= apiConfig.rateLimit.max) {
    const retryAfter = Math.ceil((entry.resetTime - now) / 1000)

    res.setHeader('Retry-After', retryAfter)
    res.setHeader('X-RateLimit-Limit', apiConfig.rateLimit.max)
    res.setHeader('X-RateLimit-Remaining', 0)
    res.setHeader('X-RateLimit-Reset', new Date(entry.resetTime).toISOString())

    return res.status(429).json({
      success: false,
      error: 'RATE_LIMIT_EXCEEDED',
      message: apiConfig.rateLimit.message,
      retryAfter
    })
  }

  // Add current request
  entry.requests.push(now)

  // Set rate limit headers
  res.setHeader('X-RateLimit-Limit', apiConfig.rateLimit.max)
  res.setHeader('X-RateLimit-Remaining', apiConfig.rateLimit.max - entry.requests.length)
  res.setHeader('X-RateLimit-Reset', new Date(entry.resetTime).toISOString())

  next()
}

/**
 * Cleanup old entries periodically
 */
setInterval(() => {
  const now = Date.now()
  for (const [key, entry] of rateLimitStore.entries()) {
    if (entry.resetTime < now) {
      rateLimitStore.delete(key)
    }
  }
}, 60000) // Clean every minute

module.exports = rateLimiter

