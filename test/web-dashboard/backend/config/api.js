/**
 * API Configuration
 * Centralized API configuration
 */

const config = {
  // Server configuration
  server: {
    port: parseInt(process.env.PORT || '1005', 10),
    host: process.env.HOST || '0.0.0.0',
    env: process.env.NODE_ENV || 'development'
  },

  // CORS configuration
  cors: {
    origin: process.env.CORS_ORIGIN || process.env.FRONTEND_URL || 'http://localhost:1051',
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
    credentials: true,
    maxAge: 86400 // 24 hours
  },

  // Rate limiting
  rateLimit: {
    enabled: process.env.RATE_LIMIT_ENABLED !== 'false',
    max: parseInt(process.env.RATE_LIMIT_MAX || '100', 10),
    window: parseInt(process.env.RATE_LIMIT_WINDOW || '15', 10) * 1000, // Convert to ms
    message: 'Too many requests, please try again later'
  },

  // JWT configuration
  jwt: {
    secret: process.env.JWT_SECRET || 'change-this-secret-in-production',
    expiresIn: process.env.JWT_EXPIRES_IN || '24h',
    refreshExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '7d'
  },

  // Body parser limits
  bodyParser: {
    json: {
      limit: process.env.BODY_LIMIT || '10mb'
    },
    urlencoded: {
      limit: process.env.BODY_LIMIT || '10mb',
      extended: true
    }
  },

  // File upload limits
  upload: {
    maxFileSize: parseInt(process.env.MAX_FILE_SIZE || '10485760', 10), // 10MB
    allowedTypes: ['application/json', 'text/csv', 'application/pdf']
  },

  // Timeouts
  timeouts: {
    request: parseInt(process.env.REQUEST_TIMEOUT || '30000', 10), // 30s
    test: parseInt(process.env.TEST_TIMEOUT || '300000', 10) // 5min
  },

  // Feature flags
  features: {
    monitoring: process.env.ENABLE_MONITORING !== 'false',
    comparison: process.env.ENABLE_COMPARISON !== 'false',
    intelligentReports: process.env.ENABLE_INTELLIGENT_REPORTS !== 'false',
    vpn: process.env.VPN_ENABLED === 'true',
    tor: process.env.TOR_ENABLED === 'true'
  }
}

/**
 * Validate configuration
 */
function validateConfig() {
  const errors = []

  if (config.jwt.secret === 'change-this-secret-in-production' && config.server.env === 'production') {
    errors.push('JWT_SECRET must be changed in production')
  }

  if (config.jwt.secret.length < 32) {
    errors.push('JWT_SECRET must be at least 32 characters long')
  }

  if (errors.length > 0) {
    throw new Error(`Configuration errors:\n${errors.join('\n')}`)
  }
}

// Validate on load (only in production)
if (process.env.NODE_ENV === 'production') {
  validateConfig()
}

module.exports = config

