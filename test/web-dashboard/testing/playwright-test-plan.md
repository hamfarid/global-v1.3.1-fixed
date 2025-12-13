# 🎭 Playwright MCP Testing Plan

**Date:** 2025-11-20  
**Version:** 1.0  
**Status:** In Progress

---

## 📋 Testing Phases

### Phase 1: Backend API Testing ✅

**Objective:** Test all backend API endpoints

**Endpoints to Test:**

1. **GET /api/tests**
   - Should return list of all available tests
   - Should include test metadata (id, name, category, path)
   - Expected: 39 tests across 14 categories

2. **POST /api/tests/run**
   - Should execute a specific test by ID
   - Should return test results
   - Should handle errors gracefully

3. **GET /api/reports**
   - Should return list of test reports
   - Should include report metadata

4. **GET /api/monitoring/logs**
   - Should return monitoring logs
   - Should support filtering

5. **POST /api/analysis/comprehensive**
   - Should perform comprehensive analysis
   - Should return analysis results

6. **GET /api/analysis/reports**
   - Should return analysis reports

**Test Cases:**
- ✅ Valid requests
- ✅ Invalid requests (400 errors)
- ✅ Missing parameters
- ✅ Server errors (500)
- ✅ Response time < 5 seconds
- ✅ Correct response format (JSON)

---

### Phase 2: Frontend UI Testing ✅

**Objective:** Test all frontend components and user flows

**Components to Test:**

1. **Navigation Tabs**
   - 🔍 التحليل الأولي
   - 🧪 الاختبارات
   - 📊 التقارير
   - 📈 الإحصائيات
   - 📋 السجلات

2. **Analysis Tab**
   - URL input field
   - "بدء التحليل الشامل" button
   - Results display
   - Score indicators

3. **Tests Tab**
   - URL input field
   - Category sections (14 categories)
   - "▶️ تشغيل المجموعة" buttons
   - "⏹️ إيقاف" buttons (when running)
   - Individual test cards
   - Progress bar
   - Output section

4. **Reports Tab**
   - Reports list
   - Report details
   - Download/view buttons

5. **Stats Tab**
   - Statistics display
   - Charts/graphs

6. **Logs Tab**
   - Logs display
   - Filtering options

**User Flows to Test:**

1. **Analysis Flow**
   - Navigate to Analysis tab
   - Enter URL
   - Click "بدء التحليل"
   - Wait for results
   - Verify results display

2. **Testing Flow**
   - Navigate to Tests tab
   - Enter target URL
   - Select category (e.g., Nuclei)
   - Click "▶️ تشغيل المجموعة"
   - Verify progress bar appears
   - Verify "⏹️ إيقاف" button appears
   - Wait for completion
   - Verify results in Output

3. **Stop Testing Flow**
   - Start a test category
   - Click "⏹️ إيقاف" button
   - Verify tests stop
   - Verify message "⛔ تم إيقاف الاختبارات"

4. **Individual Test Flow**
   - Navigate to Tests tab
   - Click individual test "▶️ تشغيل" button
   - Wait for completion
   - Verify results

**Test Cases:**
- ✅ All tabs are clickable
- ✅ All buttons work correctly
- ✅ Forms validate input
- ✅ Error messages display correctly
- ✅ Loading states work
- ✅ Results display correctly
- ✅ Responsive design (mobile, tablet, desktop)

---

### Phase 3: Integration Testing ✅

**Objective:** Test end-to-end workflows

**Workflows:**

1. **Complete Analysis Workflow**
   - Start → Analysis → Results → Reports

2. **Complete Testing Workflow**
   - Start → Select Category → Run Tests → View Results → Check Reports

3. **Error Handling Workflow**
   - Invalid URL → Error Message
   - Backend Down → Error Message
   - Test Failure → Error Display

---

## 🗄️ Database Schema for Test Results

**Table: test_runs**
```sql
CREATE TABLE test_runs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  test_id TEXT NOT NULL,
  test_name TEXT NOT NULL,
  category TEXT NOT NULL,
  target_url TEXT NOT NULL,
  status TEXT NOT NULL, -- 'running', 'success', 'failed', 'stopped'
  started_at DATETIME NOT NULL,
  completed_at DATETIME,
  duration_ms INTEGER,
  output TEXT,
  error TEXT,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

**Table: test_results**
```sql
CREATE TABLE test_results (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  run_id INTEGER NOT NULL,
  result_type TEXT NOT NULL, -- 'pass', 'fail', 'skip'
  message TEXT,
  details TEXT, -- JSON
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (run_id) REFERENCES test_runs(id)
);
```

**Table: analysis_runs**
```sql
CREATE TABLE analysis_runs (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  target_url TEXT NOT NULL,
  status TEXT NOT NULL,
  started_at DATETIME NOT NULL,
  completed_at DATETIME,
  duration_ms INTEGER,
  overall_score REAL,
  ssl_score REAL,
  performance_score REAL,
  security_score REAL,
  results TEXT, -- JSON
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

---

## 📊 Expected Results

### Backend Tests
- All API endpoints respond correctly
- Response times < 5 seconds
- Correct error handling
- Valid JSON responses

### Frontend Tests
- All UI components render correctly
- All user interactions work
- Responsive design works on all screen sizes
- No console errors

### Integration Tests
- End-to-end workflows complete successfully
- Data flows correctly between frontend and backend
- Database stores results correctly

---

## 🔧 Tools Required

1. **Playwright MCP** - Browser automation
2. **SQLite** - Database for test results
3. **Axios** - HTTP requests for backend testing
4. **Node.js** - Test execution environment

---

## 📝 Next Steps

1. ✅ Install Playwright browser
2. ✅ Create backend test scripts
3. ✅ Create frontend test scripts
4. ✅ Create database schema
5. ✅ Integrate tests with database
6. ✅ Run all tests
7. ✅ Generate report
8. ✅ Fix issues

