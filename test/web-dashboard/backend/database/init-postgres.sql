-- PostgreSQL Initialization Script
-- Creates database schema for PostgreSQL

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Table: test_runs
CREATE TABLE IF NOT EXISTS test_runs (
  id SERIAL PRIMARY KEY,
  test_id VARCHAR(255) NOT NULL,
  test_name VARCHAR(255) NOT NULL,
  category VARCHAR(100) NOT NULL,
  target_url TEXT NOT NULL,
  status VARCHAR(50) NOT NULL CHECK(status IN ('running', 'success', 'failed', 'stopped')),
  started_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  completed_at TIMESTAMP,
  duration_ms INTEGER,
  output TEXT,
  error TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Indexes for test_runs
CREATE INDEX IF NOT EXISTS idx_test_runs_test_id ON test_runs(test_id);
CREATE INDEX IF NOT EXISTS idx_test_runs_category ON test_runs(category);
CREATE INDEX IF NOT EXISTS idx_test_runs_status ON test_runs(status);
CREATE INDEX IF NOT EXISTS idx_test_runs_created_at ON test_runs(created_at DESC);

-- Table: test_results
CREATE TABLE IF NOT EXISTS test_results (
  id SERIAL PRIMARY KEY,
  run_id INTEGER NOT NULL REFERENCES test_runs(id) ON DELETE CASCADE,
  result_type VARCHAR(50) NOT NULL CHECK(result_type IN ('pass', 'fail', 'skip', 'error')),
  message TEXT,
  details JSONB,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Indexes for test_results
CREATE INDEX IF NOT EXISTS idx_test_results_run_id ON test_results(run_id);
CREATE INDEX IF NOT EXISTS idx_test_results_result_type ON test_results(result_type);

-- Table: analysis_runs
CREATE TABLE IF NOT EXISTS analysis_runs (
  id SERIAL PRIMARY KEY,
  target_url TEXT NOT NULL,
  status VARCHAR(50) NOT NULL CHECK(status IN ('running', 'success', 'failed')),
  started_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  completed_at TIMESTAMP,
  duration_ms INTEGER,
  overall_score INTEGER,
  ssl_score INTEGER,
  performance_score INTEGER,
  security_score INTEGER,
  dns_data JSONB,
  ip_data JSONB,
  ssl_data JSONB,
  performance_data JSONB,
  tech_data JSONB,
  security_data JSONB,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Indexes for analysis_runs
CREATE INDEX IF NOT EXISTS idx_analysis_runs_target_url ON analysis_runs(target_url);
CREATE INDEX IF NOT EXISTS idx_analysis_runs_status ON analysis_runs(status);
CREATE INDEX IF NOT EXISTS idx_analysis_runs_created_at ON analysis_runs(created_at DESC);

-- Table: reports
CREATE TABLE IF NOT EXISTS reports (
  id SERIAL PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  url TEXT,
  timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  status VARCHAR(50) NOT NULL CHECK(status IN ('passed', 'failed', 'warning', 'pending')),
  score INTEGER,
  passed INTEGER DEFAULT 0,
  failed INTEGER DEFAULT 0,
  warnings INTEGER DEFAULT 0,
  data JSONB,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Indexes for reports
CREATE INDEX IF NOT EXISTS idx_reports_status ON reports(status);
CREATE INDEX IF NOT EXISTS idx_reports_timestamp ON reports(timestamp DESC);

-- Table: monitoring_logs
CREATE TABLE IF NOT EXISTS monitoring_logs (
  id SERIAL PRIMARY KEY,
  type VARCHAR(50) NOT NULL,
  action VARCHAR(255) NOT NULL,
  details JSONB,
  timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Indexes for monitoring_logs
CREATE INDEX IF NOT EXISTS idx_monitoring_logs_type ON monitoring_logs(type);
CREATE INDEX IF NOT EXISTS idx_monitoring_logs_timestamp ON monitoring_logs(timestamp DESC);

-- Views
CREATE OR REPLACE VIEW recent_test_runs AS
SELECT * FROM test_runs
ORDER BY created_at DESC
LIMIT 100;

CREATE OR REPLACE VIEW test_summary AS
SELECT 
  category,
  COUNT(*) as total,
  COUNT(*) FILTER (WHERE status = 'success') as passed,
  COUNT(*) FILTER (WHERE status = 'failed') as failed,
  COUNT(*) FILTER (WHERE status = 'running') as running
FROM test_runs
GROUP BY category;

-- Grant permissions (adjust as needed)
-- GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO dashboard_user;
-- GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public TO dashboard_user;

