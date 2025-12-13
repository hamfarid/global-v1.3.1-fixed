// 🗄️ Database Manager for Test Results
// Version: 1.0
// Date: 2025-11-20

const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const fs = require('fs');

// Database path
const DB_PATH = path.join(__dirname, 'test_results.db');
const SCHEMA_PATH = path.join(__dirname, 'schema.sql');

// Create database connection
let db = null;

/**
 * Initialize database
 */
function initDatabase() {
  return new Promise((resolve, reject) => {
    db = new sqlite3.Database(DB_PATH, (err) => {
      if (err) {
        console.error('❌ Error opening database:', err);
        reject(err);
        return;
      }

      console.log('✅ Database connected:', DB_PATH);

      // Read and execute schema
      const schema = fs.readFileSync(SCHEMA_PATH, 'utf8');
      
      db.exec(schema, (err) => {
        if (err) {
          console.error('❌ Error creating schema:', err);
          reject(err);
          return;
        }

        console.log('✅ Database schema created');
        resolve(db);
      });
    });
  });
}

/**
 * Close database connection
 */
function closeDatabase() {
  return new Promise((resolve, reject) => {
    if (!db) {
      resolve();
      return;
    }

    db.close((err) => {
      if (err) {
        console.error('❌ Error closing database:', err);
        reject(err);
        return;
      }

      console.log('✅ Database connection closed');
      db = null;
      resolve();
    });
  });
}

/**
 * Insert test run
 */
function insertTestRun(data) {
  return new Promise((resolve, reject) => {
    const sql = `
      INSERT INTO test_runs (test_id, test_name, category, target_url, status, started_at)
      VALUES (?, ?, ?, ?, ?, ?)
    `;

    const params = [
      data.test_id,
      data.test_name,
      data.category,
      data.target_url,
      data.status || 'running',
      data.started_at || new Date().toISOString()
    ];

    db.run(sql, params, function(err) {
      if (err) {
        console.error('❌ Error inserting test run:', err);
        reject(err);
        return;
      }

      console.log(`✅ Test run inserted: ID ${this.lastID}`);
      resolve(this.lastID);
    });
  });
}

/**
 * Update test run
 */
function updateTestRun(id, data) {
  return new Promise((resolve, reject) => {
    const sql = `
      UPDATE test_runs
      SET status = ?, completed_at = ?, duration_ms = ?, output = ?, error = ?
      WHERE id = ?
    `;

    const params = [
      data.status,
      data.completed_at || new Date().toISOString(),
      data.duration_ms,
      data.output,
      data.error,
      id
    ];

    db.run(sql, params, function(err) {
      if (err) {
        console.error('❌ Error updating test run:', err);
        reject(err);
        return;
      }

      console.log(`✅ Test run updated: ID ${id}`);
      resolve(this.changes);
    });
  });
}

/**
 * Insert test result
 */
function insertTestResult(data) {
  return new Promise((resolve, reject) => {
    const sql = `
      INSERT INTO test_results (run_id, result_type, message, details)
      VALUES (?, ?, ?, ?)
    `;

    const params = [
      data.run_id,
      data.result_type,
      data.message,
      JSON.stringify(data.details)
    ];

    db.run(sql, params, function(err) {
      if (err) {
        console.error('❌ Error inserting test result:', err);
        reject(err);
        return;
      }

      console.log(`✅ Test result inserted: ID ${this.lastID}`);
      resolve(this.lastID);
    });
  });
}

/**
 * Insert analysis run
 */
function insertAnalysisRun(data) {
  return new Promise((resolve, reject) => {
    const sql = `
      INSERT INTO analysis_runs (
        target_url, status, started_at, completed_at, duration_ms,
        overall_score, ssl_score, performance_score, security_score,
        dns_data, ip_data, ssl_data, performance_data, tech_data, security_data
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;

    const params = [
      data.target_url,
      data.status,
      data.started_at,
      data.completed_at,
      data.duration_ms,
      data.overall_score,
      data.ssl_score,
      data.performance_score,
      data.security_score,
      JSON.stringify(data.dns_data),
      JSON.stringify(data.ip_data),
      JSON.stringify(data.ssl_data),
      JSON.stringify(data.performance_data),
      JSON.stringify(data.tech_data),
      JSON.stringify(data.security_data)
    ];

    db.run(sql, params, function(err) {
      if (err) {
        console.error('❌ Error inserting analysis run:', err);
        reject(err);
        return;
      }

      console.log(`✅ Analysis run inserted: ID ${this.lastID}`);
      resolve(this.lastID);
    });
  });
}

/**
 * Insert Playwright test
 */
function insertPlaywrightTest(data) {
  return new Promise((resolve, reject) => {
    const sql = `
      INSERT INTO playwright_tests (
        test_name, test_type, target, status, started_at,
        screenshot_path, video_path
      )
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `;

    const params = [
      data.test_name,
      data.test_type,
      data.target,
      data.status || 'running',
      data.started_at || new Date().toISOString(),
      data.screenshot_path,
      data.video_path
    ];

    db.run(sql, params, function(err) {
      if (err) {
        console.error('❌ Error inserting Playwright test:', err);
        reject(err);
        return;
      }

      console.log(`✅ Playwright test inserted: ID ${this.lastID}`);
      resolve(this.lastID);
    });
  });
}

/**
 * Update Playwright test
 */
function updatePlaywrightTest(id, data) {
  return new Promise((resolve, reject) => {
    const sql = `
      UPDATE playwright_tests
      SET status = ?, completed_at = ?, duration_ms = ?,
          error_message = ?, stack_trace = ?,
          assertions_passed = ?, assertions_failed = ?
      WHERE id = ?
    `;

    const params = [
      data.status,
      data.completed_at || new Date().toISOString(),
      data.duration_ms,
      data.error_message,
      data.stack_trace,
      data.assertions_passed || 0,
      data.assertions_failed || 0,
      id
    ];

    db.run(sql, params, function(err) {
      if (err) {
        console.error('❌ Error updating Playwright test:', err);
        reject(err);
        return;
      }

      console.log(`✅ Playwright test updated: ID ${id}`);
      resolve(this.changes);
    });
  });
}

/**
 * Insert issue
 */
function insertIssue(data) {
  return new Promise((resolve, reject) => {
    const sql = `
      INSERT INTO issues_found (
        test_run_id, playwright_test_id, issue_type, severity,
        title, description, location, line_number, screenshot_path, status
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;

    const params = [
      data.test_run_id,
      data.playwright_test_id,
      data.issue_type,
      data.severity,
      data.title,
      data.description,
      data.location,
      data.line_number,
      data.screenshot_path,
      data.status || 'open'
    ];

    db.run(sql, params, function(err) {
      if (err) {
        console.error('❌ Error inserting issue:', err);
        reject(err);
        return;
      }

      console.log(`✅ Issue inserted: ID ${this.lastID}`);
      resolve(this.lastID);
    });
  });
}

/**
 * Get recent test runs
 */
function getRecentTestRuns(limit = 100) {
  return new Promise((resolve, reject) => {
    const sql = `SELECT * FROM recent_test_runs LIMIT ?`;

    db.all(sql, [limit], (err, rows) => {
      if (err) {
        console.error('❌ Error getting recent test runs:', err);
        reject(err);
        return;
      }

      resolve(rows);
    });
  });
}

/**
 * Get test summary
 */
function getTestSummary() {
  return new Promise((resolve, reject) => {
    const sql = `SELECT * FROM test_summary`;

    db.all(sql, [], (err, rows) => {
      if (err) {
        console.error('❌ Error getting test summary:', err);
        reject(err);
        return;
      }

      resolve(rows);
    });
  });
}

/**
 * Get open issues
 */
function getOpenIssues() {
  return new Promise((resolve, reject) => {
    const sql = `SELECT * FROM open_issues`;

    db.all(sql, [], (err, rows) => {
      if (err) {
        console.error('❌ Error getting open issues:', err);
        reject(err);
        return;
      }

      resolve(rows);
    });
  });
}

/**
 * Get database instance
 */
function getDatabase() {
  return db;
}

module.exports = {
  initDatabase,
  closeDatabase,
  insertTestRun,
  updateTestRun,
  insertTestResult,
  insertAnalysisRun,
  insertPlaywrightTest,
  updatePlaywrightTest,
  insertIssue,
  getRecentTestRuns,
  getTestSummary,
  getOpenIssues,
  getDatabase
};

