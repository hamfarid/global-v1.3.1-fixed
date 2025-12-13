-- 🗄️ Database Schema for Test Results
-- Version: 1.0
-- Date: 2025-11-20

-- Table: test_runs
-- Stores information about each test execution
CREATE TABLE IF NOT EXISTS test_runs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  test_id TEXT NOT NULL,
  test_name TEXT NOT NULL,
  category TEXT NOT NULL,
  target_url TEXT NOT NULL,
  status TEXT NOT NULL CHECK(status IN ('running', 'success', 'failed', 'stopped')),
  started_at DATETIME NOT NULL,
  completed_at DATETIME,
  duration_ms INTEGER,
  output TEXT,
  error TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Index for faster queries
CREATE INDEX IF NOT EXISTS idx_test_runs_test_id ON test_runs(test_id);
CREATE INDEX IF NOT EXISTS idx_test_runs_category ON test_runs(category);
CREATE INDEX IF NOT EXISTS idx_test_runs_status ON test_runs(status);
CREATE INDEX IF NOT EXISTS idx_test_runs_created_at ON test_runs(created_at DESC);

-- Table: test_results
-- Stores detailed results for each test run
CREATE TABLE IF NOT EXISTS test_results (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  run_id INTEGER NOT NULL,
  result_type TEXT NOT NULL CHECK(result_type IN ('pass', 'fail', 'skip', 'error')),
  message TEXT,
  details TEXT, -- JSON format
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (run_id) REFERENCES test_runs(id) ON DELETE CASCADE
);

-- Index for faster queries
CREATE INDEX IF NOT EXISTS idx_test_results_run_id ON test_results(run_id);
CREATE INDEX IF NOT EXISTS idx_test_results_result_type ON test_results(result_type);

-- Table: analysis_runs
-- Stores comprehensive analysis results
CREATE TABLE IF NOT EXISTS analysis_runs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  target_url TEXT NOT NULL,
  status TEXT NOT NULL CHECK(status IN ('running', 'success', 'failed')),
  started_at DATETIME NOT NULL,
  completed_at DATETIME,
  duration_ms INTEGER,
  overall_score REAL,
  ssl_score REAL,
  performance_score REAL,
  security_score REAL,
  dns_data TEXT, -- JSON format
  ip_data TEXT, -- JSON format
  ssl_data TEXT, -- JSON format
  performance_data TEXT, -- JSON format
  tech_data TEXT, -- JSON format
  security_data TEXT, -- JSON format
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Index for faster queries
CREATE INDEX IF NOT EXISTS idx_analysis_runs_target_url ON analysis_runs(target_url);
CREATE INDEX IF NOT EXISTS idx_analysis_runs_status ON analysis_runs(status);
CREATE INDEX IF NOT EXISTS idx_analysis_runs_created_at ON analysis_runs(created_at DESC);

-- Table: playwright_tests
-- Stores Playwright MCP test results
CREATE TABLE IF NOT EXISTS playwright_tests (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  test_name TEXT NOT NULL,
  test_type TEXT NOT NULL CHECK(test_type IN ('backend', 'frontend', 'integration')),
  target TEXT NOT NULL, -- URL or API endpoint
  status TEXT NOT NULL CHECK(status IN ('running', 'passed', 'failed', 'skipped')),
  started_at DATETIME NOT NULL,
  completed_at DATETIME,
  duration_ms INTEGER,
  screenshot_path TEXT,
  video_path TEXT,
  error_message TEXT,
  stack_trace TEXT,
  assertions_passed INTEGER DEFAULT 0,
  assertions_failed INTEGER DEFAULT 0,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Index for faster queries
CREATE INDEX IF NOT EXISTS idx_playwright_tests_test_type ON playwright_tests(test_type);
CREATE INDEX IF NOT EXISTS idx_playwright_tests_status ON playwright_tests(status);
CREATE INDEX IF NOT EXISTS idx_playwright_tests_created_at ON playwright_tests(created_at DESC);

-- Table: test_statistics
-- Stores aggregated statistics
CREATE TABLE IF NOT EXISTS test_statistics (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  date DATE NOT NULL UNIQUE,
  total_tests INTEGER DEFAULT 0,
  passed_tests INTEGER DEFAULT 0,
  failed_tests INTEGER DEFAULT 0,
  skipped_tests INTEGER DEFAULT 0,
  total_duration_ms INTEGER DEFAULT 0,
  avg_duration_ms INTEGER DEFAULT 0,
  success_rate REAL DEFAULT 0.0,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Index for faster queries
CREATE INDEX IF NOT EXISTS idx_test_statistics_date ON test_statistics(date DESC);

-- Table: issues_found
-- Stores issues found during testing
CREATE TABLE IF NOT EXISTS issues_found (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  test_run_id INTEGER,
  playwright_test_id INTEGER,
  issue_type TEXT NOT NULL, -- 'bug', 'performance', 'security', 'ui', 'api'
  severity TEXT NOT NULL CHECK(severity IN ('critical', 'high', 'medium', 'low')),
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  location TEXT, -- File path or URL
  line_number INTEGER,
  screenshot_path TEXT,
  status TEXT NOT NULL DEFAULT 'open' CHECK(status IN ('open', 'in_progress', 'fixed', 'wont_fix')),
  assigned_to TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  resolved_at DATETIME,
  FOREIGN KEY (test_run_id) REFERENCES test_runs(id) ON DELETE SET NULL,
  FOREIGN KEY (playwright_test_id) REFERENCES playwright_tests(id) ON DELETE SET NULL
);

-- Index for faster queries
CREATE INDEX IF NOT EXISTS idx_issues_found_issue_type ON issues_found(issue_type);
CREATE INDEX IF NOT EXISTS idx_issues_found_severity ON issues_found(severity);
CREATE INDEX IF NOT EXISTS idx_issues_found_status ON issues_found(status);
CREATE INDEX IF NOT EXISTS idx_issues_found_created_at ON issues_found(created_at DESC);

-- Views for easy querying

-- View: recent_test_runs
CREATE VIEW IF NOT EXISTS recent_test_runs AS
SELECT 
  id,
  test_id,
  test_name,
  category,
  target_url,
  status,
  started_at,
  completed_at,
  duration_ms,
  created_at
FROM test_runs
ORDER BY created_at DESC
LIMIT 100;

-- View: test_summary
CREATE VIEW IF NOT EXISTS test_summary AS
SELECT 
  category,
  COUNT(*) as total_runs,
  SUM(CASE WHEN status = 'success' THEN 1 ELSE 0 END) as successful_runs,
  SUM(CASE WHEN status = 'failed' THEN 1 ELSE 0 END) as failed_runs,
  AVG(duration_ms) as avg_duration_ms
FROM test_runs
GROUP BY category;

-- View: open_issues
CREATE VIEW IF NOT EXISTS open_issues AS
SELECT 
  id,
  issue_type,
  severity,
  title,
  description,
  location,
  status,
  created_at
FROM issues_found
WHERE status IN ('open', 'in_progress')
ORDER BY 
  CASE severity
    WHEN 'critical' THEN 1
    WHEN 'high' THEN 2
    WHEN 'medium' THEN 3
    WHEN 'low' THEN 4
  END,
  created_at DESC;

-- ============================================================================
-- SESSION MANAGEMENT TABLES (NEW)
-- ============================================================================

-- Table: user_sessions
-- Stores active user sessions for session management and security
CREATE TABLE IF NOT EXISTS user_sessions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  session_id TEXT NOT NULL UNIQUE,
  user_id INTEGER,
  user_agent TEXT,
  ip_address TEXT,
  device_fingerprint TEXT,
  geo_location TEXT, -- JSON: {country, city, lat, lon}
  is_active INTEGER DEFAULT 1,
  last_activity DATETIME DEFAULT CURRENT_TIMESTAMP,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  expires_at DATETIME,
  revoked_at DATETIME,
  revoked_reason TEXT -- 'logout', 'password_change', 'admin_revoke', 'suspicious_activity'
);

-- Indexes for user_sessions
CREATE INDEX IF NOT EXISTS idx_user_sessions_session_id ON user_sessions(session_id);
CREATE INDEX IF NOT EXISTS idx_user_sessions_user_id ON user_sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_user_sessions_is_active ON user_sessions(is_active);
CREATE INDEX IF NOT EXISTS idx_user_sessions_ip_address ON user_sessions(ip_address);
CREATE INDEX IF NOT EXISTS idx_user_sessions_created_at ON user_sessions(created_at DESC);

-- Table: session_tokens
-- Stores refresh tokens and their rotation history
CREATE TABLE IF NOT EXISTS session_tokens (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  token_hash TEXT NOT NULL UNIQUE, -- Hashed token, never store raw
  session_id INTEGER NOT NULL,
  token_type TEXT NOT NULL CHECK(token_type IN ('access', 'refresh')),
  is_valid INTEGER DEFAULT 1,
  used_at DATETIME,
  rotated_to INTEGER, -- ID of the new token after rotation
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  expires_at DATETIME NOT NULL,
  revoked_at DATETIME,
  revoke_reason TEXT,
  FOREIGN KEY (session_id) REFERENCES user_sessions(id) ON DELETE CASCADE
);

-- Indexes for session_tokens
CREATE INDEX IF NOT EXISTS idx_session_tokens_token_hash ON session_tokens(token_hash);
CREATE INDEX IF NOT EXISTS idx_session_tokens_session_id ON session_tokens(session_id);
CREATE INDEX IF NOT EXISTS idx_session_tokens_is_valid ON session_tokens(is_valid);

-- ============================================================================
-- AUDIT LOG TABLES (NEW)
-- ============================================================================

-- Table: audit_logs
-- Comprehensive audit trail for security events
CREATE TABLE IF NOT EXISTS audit_logs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  event_type TEXT NOT NULL, -- 'login', 'logout', 'password_change', 'permission_change', etc.
  event_category TEXT NOT NULL CHECK(event_category IN ('auth', 'security', 'data', 'admin', 'system')),
  severity TEXT NOT NULL CHECK(severity IN ('info', 'warning', 'error', 'critical')),
  user_id INTEGER,
  session_id TEXT,
  ip_address TEXT,
  user_agent TEXT,
  resource_type TEXT, -- 'user', 'test', 'report', 'setting'
  resource_id TEXT,
  action TEXT NOT NULL, -- 'create', 'read', 'update', 'delete', 'login', 'logout'
  old_value TEXT, -- JSON of previous state
  new_value TEXT, -- JSON of new state
  metadata TEXT, -- JSON for additional context
  request_id TEXT, -- For tracing requests
  success INTEGER DEFAULT 1,
  error_message TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Indexes for audit_logs
CREATE INDEX IF NOT EXISTS idx_audit_logs_event_type ON audit_logs(event_type);
CREATE INDEX IF NOT EXISTS idx_audit_logs_event_category ON audit_logs(event_category);
CREATE INDEX IF NOT EXISTS idx_audit_logs_user_id ON audit_logs(user_id);
CREATE INDEX IF NOT EXISTS idx_audit_logs_ip_address ON audit_logs(ip_address);
CREATE INDEX IF NOT EXISTS idx_audit_logs_created_at ON audit_logs(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_audit_logs_severity ON audit_logs(severity);

-- Table: security_events
-- Dedicated table for security-specific events and alerts
CREATE TABLE IF NOT EXISTS security_events (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  event_type TEXT NOT NULL, -- 'brute_force', 'session_hijack', 'token_theft', 'suspicious_ip', etc.
  severity TEXT NOT NULL CHECK(severity IN ('low', 'medium', 'high', 'critical')),
  source_ip TEXT,
  target_user_id INTEGER,
  target_session_id TEXT,
  threat_score REAL DEFAULT 0.0, -- 0.0 to 1.0
  is_resolved INTEGER DEFAULT 0,
  resolution_notes TEXT,
  resolved_by TEXT,
  resolved_at DATETIME,
  detection_method TEXT, -- 'rate_limit', 'anomaly', 'rule', 'ml_model'
  raw_data TEXT, -- JSON with full event data
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Indexes for security_events
CREATE INDEX IF NOT EXISTS idx_security_events_event_type ON security_events(event_type);
CREATE INDEX IF NOT EXISTS idx_security_events_severity ON security_events(severity);
CREATE INDEX IF NOT EXISTS idx_security_events_source_ip ON security_events(source_ip);
CREATE INDEX IF NOT EXISTS idx_security_events_is_resolved ON security_events(is_resolved);
CREATE INDEX IF NOT EXISTS idx_security_events_created_at ON security_events(created_at DESC);

-- ============================================================================
-- USER ACTIVITY TRACKING (NEW)
-- ============================================================================

-- Table: user_activity
-- Tracks user actions for analytics and security monitoring
CREATE TABLE IF NOT EXISTS user_activity (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id INTEGER,
  session_id TEXT,
  activity_type TEXT NOT NULL, -- 'page_view', 'api_call', 'test_run', 'report_view', etc.
  activity_target TEXT, -- URL, API endpoint, resource ID
  activity_details TEXT, -- JSON with additional context
  ip_address TEXT,
  user_agent TEXT,
  device_type TEXT, -- 'desktop', 'mobile', 'tablet'
  browser TEXT,
  os TEXT,
  geo_country TEXT,
  geo_city TEXT,
  response_time_ms INTEGER,
  success INTEGER DEFAULT 1,
  error_code TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Indexes for user_activity
CREATE INDEX IF NOT EXISTS idx_user_activity_user_id ON user_activity(user_id);
CREATE INDEX IF NOT EXISTS idx_user_activity_session_id ON user_activity(session_id);
CREATE INDEX IF NOT EXISTS idx_user_activity_activity_type ON user_activity(activity_type);
CREATE INDEX IF NOT EXISTS idx_user_activity_created_at ON user_activity(created_at DESC);

-- Table: login_attempts
-- Tracks login attempts for brute force protection
CREATE TABLE IF NOT EXISTS login_attempts (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  username_or_email TEXT NOT NULL,
  ip_address TEXT NOT NULL,
  user_agent TEXT,
  success INTEGER NOT NULL, -- 0 = failed, 1 = success
  failure_reason TEXT, -- 'invalid_password', 'user_not_found', 'account_locked', '2fa_failed'
  geo_country TEXT,
  geo_city TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Indexes for login_attempts
CREATE INDEX IF NOT EXISTS idx_login_attempts_username ON login_attempts(username_or_email);
CREATE INDEX IF NOT EXISTS idx_login_attempts_ip_address ON login_attempts(ip_address);
CREATE INDEX IF NOT EXISTS idx_login_attempts_success ON login_attempts(success);
CREATE INDEX IF NOT EXISTS idx_login_attempts_created_at ON login_attempts(created_at DESC);

-- ============================================================================
-- VIEWS FOR SESSION & SECURITY MONITORING
-- ============================================================================

-- View: active_sessions
CREATE VIEW IF NOT EXISTS active_sessions AS
SELECT 
  us.id,
  us.session_id,
  us.user_id,
  us.ip_address,
  us.user_agent,
  us.device_fingerprint,
  us.geo_location,
  us.last_activity,
  us.created_at,
  us.expires_at,
  julianday('now') - julianday(us.last_activity) as idle_days
FROM user_sessions us
WHERE us.is_active = 1 
  AND us.revoked_at IS NULL
  AND (us.expires_at IS NULL OR us.expires_at > datetime('now'))
ORDER BY us.last_activity DESC;

-- View: recent_security_events
CREATE VIEW IF NOT EXISTS recent_security_events AS
SELECT 
  id,
  event_type,
  severity,
  source_ip,
  threat_score,
  is_resolved,
  detection_method,
  created_at
FROM security_events
WHERE created_at > datetime('now', '-7 days')
ORDER BY 
  CASE severity
    WHEN 'critical' THEN 1
    WHEN 'high' THEN 2
    WHEN 'medium' THEN 3
    WHEN 'low' THEN 4
  END,
  created_at DESC;

-- View: failed_login_summary
CREATE VIEW IF NOT EXISTS failed_login_summary AS
SELECT 
  ip_address,
  username_or_email,
  COUNT(*) as attempt_count,
  MAX(created_at) as last_attempt,
  MIN(created_at) as first_attempt
FROM login_attempts
WHERE success = 0
  AND created_at > datetime('now', '-24 hours')
GROUP BY ip_address, username_or_email
HAVING COUNT(*) >= 3
ORDER BY attempt_count DESC;

-- View: session_security_status
CREATE VIEW IF NOT EXISTS session_security_status AS
SELECT 
  us.session_id,
  us.user_id,
  us.ip_address,
  us.created_at as session_created,
  us.last_activity,
  COUNT(st.id) as token_count,
  SUM(CASE WHEN st.is_valid = 1 THEN 1 ELSE 0 END) as valid_tokens,
  MAX(st.created_at) as last_token_created
FROM user_sessions us
LEFT JOIN session_tokens st ON us.id = st.session_id
WHERE us.is_active = 1
GROUP BY us.session_id;

-- ============================================================================
-- TRIGGERS FOR AUTOMATIC LOGGING
-- ============================================================================

-- Trigger: Log session creation
CREATE TRIGGER IF NOT EXISTS log_session_creation
AFTER INSERT ON user_sessions
BEGIN
  INSERT INTO audit_logs (event_type, event_category, severity, user_id, session_id, ip_address, user_agent, resource_type, action, created_at)
  VALUES ('session_created', 'auth', 'info', NEW.user_id, NEW.session_id, NEW.ip_address, NEW.user_agent, 'session', 'create', datetime('now'));
END;

-- Trigger: Log session revocation
CREATE TRIGGER IF NOT EXISTS log_session_revocation
AFTER UPDATE ON user_sessions
WHEN OLD.revoked_at IS NULL AND NEW.revoked_at IS NOT NULL
BEGIN
  INSERT INTO audit_logs (event_type, event_category, severity, user_id, session_id, ip_address, action, metadata, created_at)
  VALUES ('session_revoked', 'security', 'warning', NEW.user_id, NEW.session_id, NEW.ip_address, 'revoke', 
          json_object('reason', NEW.revoked_reason), datetime('now'));
END;

