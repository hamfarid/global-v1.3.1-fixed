/**
 * Simple Logger Utility
 * Replaces console.log with proper logging levels
 */

const LOG_LEVELS = {
  ERROR: 'ERROR',
  WARN: 'WARN',
  INFO: 'INFO',
  DEBUG: 'DEBUG'
};

const COLORS = {
  ERROR: '\x1b[31m', // Red
  WARN: '\x1b[33m',  // Yellow
  INFO: '\x1b[36m',  // Cyan
  DEBUG: '\x1b[90m', // Gray
  RESET: '\x1b[0m'
};

class Logger {
  constructor() {
    this.level = process.env.LOG_LEVEL || 'INFO';
    this.enabled = process.env.NODE_ENV !== 'test';
  }

  _log(level, message, ...args) {
    if (!this.enabled) return;
    
    const timestamp = new Date().toISOString();
    const color = COLORS[level] || '';
    const reset = COLORS.RESET;
    
    console.log(`${color}[${timestamp}] [${level}]${reset} ${message}`, ...args);
  }

  error(message, ...args) {
    this._log(LOG_LEVELS.ERROR, message, ...args);
  }

  warn(message, ...args) {
    this._log(LOG_LEVELS.WARN, message, ...args);
  }

  info(message, ...args) {
    if (this.level === 'DEBUG' || this.level === 'INFO') {
      this._log(LOG_LEVELS.INFO, message, ...args);
    }
  }

  debug(message, ...args) {
    if (this.level === 'DEBUG') {
      this._log(LOG_LEVELS.DEBUG, message, ...args);
    }
  }
}

module.exports = new Logger();
