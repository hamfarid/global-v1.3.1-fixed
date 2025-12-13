# 🧪 Testing Guide - Ultimate Security Testing Dashboard

**Version:** 1.0  
**Date:** 2025-11-20

---

## 📋 Table of Contents

1. [Overview](#overview)
2. [Prerequisites](#prerequisites)
3. [Installation](#installation)
4. [Database Setup](#database-setup)
5. [Running Tests](#running-tests)
6. [Understanding Results](#understanding-results)
7. [Troubleshooting](#troubleshooting)

---

## 🎯 Overview

This testing suite provides comprehensive automated testing for the Ultimate Security Testing Dashboard using:

- **Playwright MCP** - Browser automation for frontend testing
- **Axios** - HTTP client for backend API testing
- **SQLite** - Database for storing test results
- **Node.js** - Test execution environment

**What Gets Tested:**

✅ Backend API endpoints  
✅ Frontend UI components  
✅ User workflows  
✅ Error handling  
✅ Performance  
✅ Integration between frontend and backend

---

## 📦 Prerequisites

### Required Software:

1. **Node.js** (v14 or higher)
   ```bash
   node --version
   ```

2. **npm** (comes with Node.js)
   ```bash
   npm --version
   ```

3. **Manus MCP CLI** (for Playwright MCP)
   ```bash
   manus-mcp-cli --version
   ```

4. **Docker** (for running the dashboard)
   ```bash
   docker --version
   docker-compose --version
   ```

### Required Services:

- Backend running on `http://localhost:4005`
- Frontend running on `http://localhost:4505`

---

## 🚀 Installation

### Step 1: Navigate to Testing Directory

```bash
cd test/web-dashboard/testing
```

### Step 2: Install Dependencies

```bash
npm install
```

This will install:
- `axios` - For HTTP requests
- `sqlite3` - For database operations

---

## 🗄️ Database Setup

### Step 1: Initialize Database

```bash
npm run db:init
```

This creates:
- `backend/database/test_results.db` - SQLite database
- All required tables and views

### Step 2: Verify Database

```bash
sqlite3 ../backend/database/test_results.db ".tables"
```

You should see:
```
analysis_runs       playwright_tests    test_runs
issues_found        test_results        test_statistics
```

### Step 3: Reset Database (if needed)

```bash
npm run db:reset
```

⚠️ **Warning:** This deletes all test results!

---

## 🧪 Running Tests

### Option 1: Run All Tests (Recommended)

```bash
npm test
```

This runs:
1. Backend API tests (6 tests)
2. Frontend UI tests (7 tests)
3. Generates comprehensive report
4. Saves results to database

**Expected Output:**
```
🚀 Ultimate Security Testing Dashboard
   Comprehensive Test Suite

🔧 Running Backend Tests...
✅ PASSED: GET /api/tests - Should return list of tests (245ms)
✅ PASSED: POST /api/tests/run - Should execute test (1523ms)
...

🎭 Running Frontend Tests...
✅ PASSED: Navigate to Dashboard (892ms)
✅ PASSED: Page Title - Should contain "Security Testing" (156ms)
...

📊 Final Summary
✅ Total Passed: 13
❌ Total Failed: 0
📊 Total Tests: 13
📈 Success Rate: 100%
⏱️  Total Duration: 8.45s
🐛 Issues Found: 0
📄 Report: testing/reports/test-report-1700000000000.md
```

### Option 2: Run Backend Tests Only

```bash
npm run test:backend
```

### Option 3: Run Frontend Tests Only

```bash
npm run test:frontend
```

---

## 📊 Understanding Results

### Test Report

After running tests, a report is generated in:
```
testing/reports/test-report-[timestamp].md
```

**Report Contents:**
- Summary statistics
- Backend test results
- Frontend test results
- Issues found
- Recommendations

### Database Results

Query the database for detailed results:

```bash
sqlite3 ../backend/database/test_results.db
```

**Useful Queries:**

```sql
-- Recent test runs
SELECT * FROM recent_test_runs LIMIT 10;

-- Test summary by category
SELECT * FROM test_summary;

-- Open issues
SELECT * FROM open_issues;

-- Playwright test results
SELECT test_name, status, duration_ms 
FROM playwright_tests 
ORDER BY created_at DESC 
LIMIT 10;
```

### Screenshots

Failed tests automatically capture screenshots:
```
testing/screenshots/[timestamp]-error.png
```

---

## 🔧 Troubleshooting

### Issue 1: "Cannot connect to backend"

**Error:**
```
Error: connect ECONNREFUSED 127.0.0.1:4005
```

**Solution:**
```bash
# Check if backend is running
docker-compose ps

# Start backend if not running
cd test/web-dashboard
docker-compose up -d backend
```

### Issue 2: "Cannot connect to frontend"

**Error:**
```
Error: connect ECONNREFUSED 127.0.0.1:4505
```

**Solution:**
```bash
# Check if frontend is running
docker-compose ps

# Start frontend if not running
cd test/web-dashboard
docker-compose up -d frontend
```

### Issue 3: "Playwright browser not installed"

**Error:**
```
Error: Browser not installed
```

**Solution:**
The tests will automatically install the browser on first run. If it fails:
```bash
# Install manually using MCP
manus-mcp-cli tool call browser_install --server playwright --input '{}'
```

### Issue 4: "Database locked"

**Error:**
```
Error: SQLITE_BUSY: database is locked
```

**Solution:**
```bash
# Close all connections and reset
npm run db:reset
```

### Issue 5: "Module not found"

**Error:**
```
Error: Cannot find module 'axios'
```

**Solution:**
```bash
# Reinstall dependencies
npm install
```

---

## 📈 Next Steps

After running tests:

1. **Review Report:**
   - Open the generated report in `testing/reports/`
   - Check success rate
   - Review failed tests

2. **Fix Issues:**
   - Check `TASK_LIST_COMPREHENSIVE.md` for all issues
   - Prioritize P0 and P1 issues
   - Fix and re-test

3. **Monitor Database:**
   - Query `open_issues` view
   - Track test statistics over time
   - Identify patterns in failures

4. **Continuous Testing:**
   - Run tests after every change
   - Aim for 95%+ success rate
   - Keep database for historical data

---

## 📚 Additional Resources

- **[TASK_LIST_COMPREHENSIVE.md](TASK_LIST_COMPREHENSIVE.md)** - Complete task list
- **[playwright-test-plan.md](playwright-test-plan.md)** - Detailed test plan
- **[START_HERE.md](START_HERE.md)** - Dashboard documentation
- **[FIXES_AND_IMPROVEMENTS.md](FIXES_AND_IMPROVEMENTS.md)** - Recent fixes

---

**Happy Testing!** 🚀

