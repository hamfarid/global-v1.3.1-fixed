# 🧪 Vitest Testing Guide

**Project:** Ultimate Security Testing Dashboard v2.0  
**Date:** December 5, 2025  
**Status:** ✅ PRODUCTION READY

---

## 📋 Overview

This project uses **Vitest** as the testing framework for both frontend (Vue.js) and backend (Node.js/Express). The testing setup follows the **GLOBAL_PROFESSIONAL_CORE_PROMPT** guidelines and implements the **RORLOC Testing Methodology**.

---

## 🏗️ Project Structure

```
web-dashboard/
├── frontend/
│   ├── vitest.config.js          # Frontend Vitest configuration
│   ├── tests/
│   │   ├── setup.js              # Test setup & global mocks
│   │   ├── components/           # Vue component tests
│   │   │   ├── Footer.spec.js
│   │   │   └── ExportButton.spec.js
│   │   ├── coverage/             # Coverage reports
│   │   └── reports/              # HTML test reports
│   └── package.json              # Dev dependencies
│
├── backend/
│   ├── vitest.config.js          # Backend Vitest configuration
│   ├── tests/
│   │   ├── setup.js              # Test setup
│   │   ├── middleware/           # Middleware tests
│   │   │   └── error-handler.spec.js
│   │   ├── api/                  # API endpoint tests
│   │   │   └── health.spec.js
│   │   ├── utils/                # Test utilities
│   │   │   └── test-helpers.js
│   │   ├── coverage/             # Coverage reports
│   │   └── reports/              # HTML test reports
│   └── package.json              # Dev dependencies
```

---

## 🚀 Quick Start

### Frontend Tests

```bash
cd frontend

# Install dependencies
npm install

# Run all tests
npm test

# Run tests once (no watch)
npm run test:run

# Run with UI
npm run test:ui

# Run with coverage
npm run test:coverage

# Watch mode
npm run test:watch
```

### Backend Tests

```bash
cd backend

# Install dependencies
npm install

# Run all tests
npm test

# Run tests once (no watch)
npm run test:run

# Run with UI
npm run test:ui

# Run with coverage
npm run test:coverage

# Watch mode
npm run test:watch
```

---

## 📊 Test Coverage Requirements

Following **GLOBAL_PROFESSIONAL_CORE_PROMPT** guidelines:

| Metric | Minimum | Target |
|--------|---------|--------|
| Lines | 60% | 80% |
| Functions | 60% | 80% |
| Branches | 60% | 80% |
| Statements | 60% | 80% |

---

## 🔧 Configuration

### Frontend (vitest.config.js)

```javascript
import { defineConfig } from 'vitest/config'
import vue from '@vitejs/plugin-vue'

export default defineConfig({
  plugins: [vue()],
  test: {
    environment: 'happy-dom',
    globals: true,
    setupFiles: ['./tests/setup.js'],
    coverage: {
      provider: 'v8',
      thresholds: {
        lines: 60,
        functions: 60,
        branches: 60,
        statements: 60
      }
    }
  }
})
```

### Backend (vitest.config.js)

```javascript
import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'node',
    globals: true,
    setupFiles: ['./tests/setup.js'],
    testTimeout: 30000,
    pool: 'forks',
    poolOptions: {
      forks: { singleFork: true }
    }
  }
});
```

---

## 📝 Writing Tests

### Vue Component Test Example

```javascript
import { describe, it, expect, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import MyComponent from '@/components/MyComponent.vue'

describe('MyComponent.vue', () => {
  it('renders correctly', () => {
    const wrapper = mount(MyComponent, {
      props: { title: 'Test' }
    })
    
    expect(wrapper.text()).toContain('Test')
  })

  it('emits event on click', async () => {
    const wrapper = mount(MyComponent)
    
    await wrapper.find('button').trigger('click')
    
    expect(wrapper.emitted('action')).toBeTruthy()
  })
})
```

### API Test Example

```javascript
import { describe, it, expect, vi } from 'vitest';
import { createMockRequest, createMockResponse } from '../utils/test-helpers.js';

describe('API Endpoint', () => {
  it('returns correct response', () => {
    const req = createMockRequest({ method: 'GET' });
    const res = createMockResponse();
    
    // Call your handler
    // handler(req, res);
    
    expect(res.statusCode).toBe(200);
    expect(res._data.success).toBe(true);
  });
});
```

---

## 🎯 Test Categories (RORLOC)

Following the RORLOC methodology:

### Phase 1: RECORD
- Discover all components
- Document existing behavior
- Create baseline

### Phase 2: ORGANIZE
- Categorize tests by priority
- Group by feature/module
- Prioritize critical paths

### Phase 3: REFACTOR
- Create reusable utilities
- Extract common patterns
- Reduce duplication

### Phase 4: LOCATE
- Execute tests
- Find bugs
- Measure coverage

### Phase 5: OPTIMIZE
- Fix flaky tests
- Improve performance
- Close coverage gaps

### Phase 6: CONFIRM
- Regression testing
- Final validation
- Production sign-off

---

## 📁 Test Files

### Frontend Components

| Component | Test File | Status |
|-----------|-----------|--------|
| Footer | `Footer.spec.js` | ✅ Complete |
| ExportButton | `ExportButton.spec.js` | ✅ Complete |
| BarChart | `Charts.spec.js` | ✅ Complete |
| DoughnutChart | `Charts.spec.js` | ✅ Complete |
| LineChart | `Charts.spec.js` | ✅ Complete |
| MonitoringTab | `Tabs.spec.js` | ✅ Complete |
| ComparisonTab | `Tabs.spec.js` | ✅ Complete |
| ErrorPages | `ErrorPages.spec.js` | ✅ Complete |

### Backend Modules

| Module | Test File | Status |
|--------|-----------|--------|
| Error Handler | `error-handler.spec.js` | ✅ Complete |
| Health API | `health.spec.js` | ✅ Complete |
| DNS Analyzer | `analyzers.spec.js` | ✅ Complete |
| IP Analyzer | `analyzers.spec.js` | ✅ Complete |
| SSL Analyzer | `analyzers.spec.js` | ✅ Complete |
| Performance Analyzer | `analyzers.spec.js` | ✅ Complete |
| Security Analyzer | `analyzers.spec.js` | ✅ Complete |
| Tech Analyzer | `analyzers.spec.js` | ✅ Complete |

---

## 🛠️ Test Utilities

### Available Helpers

```javascript
import {
  createMockRequest,     // Create mock Express request
  createMockResponse,    // Create mock Express response
  createMockNext,        // Create mock next function
  generateTestId,        // Generate random test ID
  generateRunId,         // Generate random run ID
  createMockTestResult,  // Generate mock test result
  createMockTestRun,     // Generate mock test run
  createMockAnalysisResults, // Generate mock analysis
  wait,                  // Wait for milliseconds
  flushPromises,         // Flush promise queue
  normalizeUrl           // Normalize URL format
} from './utils/test-helpers.js';
```

---

## 🔍 Debugging Tests

### Enable Verbose Output

```bash
# Frontend
npm test -- --reporter=verbose

# Backend
npm test -- --reporter=verbose
```

### Run Single Test File

```bash
# Frontend
npm test -- Footer.spec.js

# Backend
npm test -- error-handler.spec.js
```

### Debug Mode

```bash
# With Node inspector
node --inspect-brk ./node_modules/.bin/vitest run
```

---

## 📈 CI/CD Integration

### GitHub Actions Example

```yaml
name: Tests

on: [push, pull_request]

jobs:
  test-frontend:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: '18'
      - run: cd frontend && npm ci
      - run: cd frontend && npm run test:run
      - run: cd frontend && npm run test:coverage

  test-backend:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: '18'
      - run: cd backend && npm ci
      - run: cd backend && npm run test:run
      - run: cd backend && npm run test:coverage
```

---

## ✅ Checklist

### Before Commit

- [ ] All tests pass (`npm test`)
- [ ] Coverage thresholds met (`npm run test:coverage`)
- [ ] No console errors or warnings
- [ ] New features have tests
- [ ] Documentation updated

### Before Release

- [ ] Full test suite passes
- [ ] 80%+ coverage achieved
- [ ] E2E tests pass (Playwright)
- [ ] Performance tests pass (k6)
- [ ] Security tests pass

---

## 📚 Resources

- [Vitest Documentation](https://vitest.dev/)
- [Vue Test Utils](https://test-utils.vuejs.org/)
- [Testing Library](https://testing-library.com/)
- [GLOBAL_PROFESSIONAL_CORE_PROMPT](../GLOBAL_PROFESSIONAL_CORE_PROMPT.md)
- [RORLOC Testing Methodology](../prompts/75_rorloc_testing_methodology.md)

---

## 🤝 Contributing

1. Write tests for all new features
2. Maintain 80%+ coverage
3. Follow existing patterns
4. Document complex tests
5. Run full suite before PR

---

**Last Updated:** December 5, 2025  
**Version:** 2.0.0

