/**
 * Request Logging Middleware
 * Logs API requests for monitoring and debugging
 */

const fs = require('fs')
const path = require('path')

const LOG_DIR = path.join(__dirname, '../logs')
const LOG_FILE = path.join(LOG_DIR, 'api-requests.log')

// Ensure log directory exists
if (!fs.existsSync(LOG_DIR)) {
  fs.mkdirSync(LOG_DIR, { recursive: true })
}

/**
 * Format log entry
 */
function formatLogEntry(req, res, responseTime) {
  const timestamp = new Date().toISOString()
  const method = req.method
  const url = req.originalUrl || req.url
  const status = res.statusCode
  const ip = req.ip || req.connection.remoteAddress
  const userAgent = req.get('user-agent') || 'Unknown'
  const userId = req.user ? req.user.id : 'anonymous'

  return {
    timestamp,
    method,
    url,
    status,
    ip,
    userId,
    userAgent,
    responseTime: `${responseTime}ms`
  }
}

/**
 * Request logger middleware
 */
function requestLogger(req, res, next) {
  const startTime = Date.now()

  // Log response when finished
  res.on('finish', () => {
    const responseTime = Date.now() - startTime
    const logEntry = formatLogEntry(req, res, responseTime)

    // Only log in development or if explicitly enabled
    if (process.env.NODE_ENV === 'development' || process.env.ENABLE_REQUEST_LOGGING === 'true') {
      // Console log
      console.log(
        `${logEntry.timestamp} [${logEntry.method}] ${logEntry.url} ${logEntry.status} ${logEntry.responseTime}`
      )

      // File log
      const logLine = JSON.stringify(logEntry) + '\n'
      fs.appendFile(LOG_FILE, logLine, (err) => {
        if (err) {
          console.error('Error writing to log file:', err)
        }
      })
    }
  })

  next()
}

/**
 * Error logger
 */
function errorLogger(err, req, res, next) {
  const timestamp = new Date().toISOString()
  const errorLog = {
    timestamp,
    error: err.message,
    stack: err.stack,
    method: req.method,
    url: req.originalUrl || req.url,
    ip: req.ip || req.connection.remoteAddress,
    userId: req.user ? req.user.id : 'anonymous'
  }

  // Console error
  console.error('Error:', errorLog)

  // File log
  const logLine = JSON.stringify(errorLog) + '\n'
  const errorLogFile = path.join(LOG_DIR, 'errors.log')
  fs.appendFile(errorLogFile, logLine, (err) => {
    if (err) {
      console.error('Error writing to error log file:', err)
    }
  })

  next(err)
}

module.exports = {
  requestLogger,
  errorLogger
}

