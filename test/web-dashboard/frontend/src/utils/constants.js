/**
 * Application Constants
 */

// API Configuration
export const API_CONFIG = {
  BASE_URL: import.meta.env.VITE_API_URL || 'http://localhost:1005/api',
  TIMEOUT: 30000,
  RETRY_ATTEMPTS: 3,
  RETRY_DELAY: 1000
}

// Application Configuration
export const APP_CONFIG = {
  NAME: 'Ultimate Security Testing Dashboard',
  VERSION: '2.0.0',
  DESCRIPTION: 'Comprehensive security testing and monitoring dashboard',
  AUTHOR: 'Security Team',
  SUPPORT_EMAIL: 'support@example.com'
}

// Test Categories
export const TEST_CATEGORIES = {
  SECURITY: 'security',
  PERFORMANCE: 'performance',
  RECON: 'recon',
  NETWORK: 'network',
  E2E: 'e2e',
  SCANNING: 'scanning'
}

// Test Status
export const TEST_STATUS = {
  PENDING: 'pending',
  RUNNING: 'running',
  PASSED: 'passed',
  FAILED: 'failed',
  WARNING: 'warning',
  SKIPPED: 'skipped'
}

// Report Status
export const REPORT_STATUS = {
  PASSED: 'passed',
  FAILED: 'failed',
  WARNING: 'warning',
  PENDING: 'pending'
}

// Export Formats
export const EXPORT_FORMATS = {
  PDF: 'pdf',
  CSV: 'csv',
  EXCEL: 'excel',
  JSON: 'json'
}

// Theme
export const THEMES = {
  LIGHT: 'light',
  DARK: 'dark',
  SYSTEM: 'system'
}

// Storage Keys
export const STORAGE_KEYS = {
  THEME: 'app_theme',
  SETTINGS: 'app_settings',
  AUTH_TOKEN: 'auth_token',
  USER_PREFERENCES: 'user_preferences'
}

// Keyboard Shortcuts
export const KEYBOARD_SHORTCUTS = {
  DASHBOARD: { key: 'g', ctrl: true },
  SETTINGS: { key: ',', ctrl: true },
  REPORTS: { key: 'r', ctrl: true, shift: true },
  TOGGLE_THEME: { key: 'd', ctrl: true, shift: true },
  HELP: { key: '?', shift: true },
  ESCAPE: { key: 'Escape' }
}

// Pagination
export const PAGINATION = {
  DEFAULT_PAGE_SIZE: 10,
  PAGE_SIZE_OPTIONS: [10, 20, 50, 100]
}

// Date Formats
export const DATE_FORMATS = {
  SHORT: 'YYYY-MM-DD',
  MEDIUM: 'YYYY-MM-DD HH:mm',
  LONG: 'YYYY-MM-DD HH:mm:ss',
  ARABIC: 'ar-SA'
}

// Colors (for charts and UI)
export const CHART_COLORS = {
  PRIMARY: 'rgb(59, 130, 246)',
  SUCCESS: 'rgb(34, 197, 94)',
  WARNING: 'rgb(234, 179, 8)',
  DESTRUCTIVE: 'rgb(239, 68, 68)',
  INFO: 'rgb(59, 130, 246)',
  PURPLE: 'rgb(147, 51, 234)'
}

// Animation Durations (ms)
export const ANIMATIONS = {
  FAST: 150,
  NORMAL: 300,
  SLOW: 500
}

// Debounce/Throttle Delays (ms)
export const DELAYS = {
  SEARCH_DEBOUNCE: 300,
  SCROLL_THROTTLE: 100,
  RESIZE_THROTTLE: 150
}

// Monitoring
export const MONITORING = {
  REFRESH_INTERVAL: 3000,
  MAX_DATA_POINTS: 60,
  METRICS_HISTORY: 100
}

// Validation
export const VALIDATION = {
  URL_PATTERN: /^https?:\/\/.+/,
  EMAIL_PATTERN: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  MIN_PASSWORD_LENGTH: 8
}

export default {
  API_CONFIG,
  APP_CONFIG,
  TEST_CATEGORIES,
  TEST_STATUS,
  REPORT_STATUS,
  EXPORT_FORMATS,
  THEMES,
  STORAGE_KEYS,
  KEYBOARD_SHORTCUTS,
  PAGINATION,
  DATE_FORMATS,
  CHART_COLORS,
  ANIMATIONS,
  DELAYS,
  MONITORING,
  VALIDATION
}

