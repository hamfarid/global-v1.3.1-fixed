# 🧪 Testing & Coverage Guide

**Target Coverage: >= 80%**

---

## 📊 Coverage Requirements

### Thresholds
- **Lines:** 80%
- **Functions:** 80%
- **Branches:** 80%
- **Statements:** 80%

### Enforcement
- ✅ CI/CD pipeline will fail if coverage < 80%
- ✅ Pre-commit hooks check coverage
- ✅ Coverage reports generated automatically

---

## 🚀 Running Tests

### Backend Tests

```bash
cd backend

# Run tests with coverage
npm run test:coverage

# Run tests in watch mode
npm test

# Run tests with UI
npm run test:ui
```

### Frontend Tests

```bash
cd frontend

# Run tests with coverage
npm run test:coverage

# Run tests in watch mode
npm test

# Run tests with UI
npm run test:ui
```

### All Tests with Coverage Verification

**Linux/Mac:**
```bash
./scripts/run-tests-with-coverage.sh
```

**Windows:**
```powershell
.\scripts\run-tests-with-coverage.ps1
```

---

## 📈 Coverage Reports

### Location
- **Backend:** `backend/tests/coverage/`
- **Frontend:** `frontend/tests/coverage/`

### Formats
- **HTML:** `coverage/index.html` (open in browser)
- **JSON:** `coverage/coverage-summary.json`
- **LCOV:** `coverage/lcov.info` (for CI/CD)

### Viewing Reports

```bash
# Backend
open backend/tests/coverage/index.html

# Frontend
open frontend/tests/coverage/index.html
```

---

## 🎭 Playwright E2E Tests

### Running Playwright Tests

```bash
cd testing

# Run all Playwright tests
npm run test:playwright

# Run with UI
npx playwright test --ui

# Run specific test
npx playwright test tests/01-dashboard-ui.spec.js
```

### Playwright MCP Server

```bash
cd testing

# Start MCP server
npm run mcp:start

# Test MCP server
npm run mcp:test
```

---

## 🔧 MCP (Model Context Protocol) Testing

### MCP Server Endpoints

- **Health:** `GET http://localhost:3001/mcp/health`
- **Tools List:** `GET http://localhost:3001/mcp/tools`
- **Browser Install:** `POST http://localhost:3001/mcp/browser_install`
- **Navigate:** `POST http://localhost:3001/mcp/browser_navigate`
- **Screenshot:** `POST http://localhost:3001/mcp/browser_screenshot`
- **Click:** `POST http://localhost:3001/mcp/browser_click`
- **Fill:** `POST http://localhost:3001/mcp/browser_fill`
- **Evaluate:** `POST http://localhost:3001/mcp/browser_evaluate`
- **Test:** `POST http://localhost:3001/mcp/browser_test`
- **Get Content:** `POST http://localhost:3001/mcp/browser_get_content`

### Example MCP Test

```javascript
// Test MCP server
const response = await fetch('http://localhost:3001/mcp/browser_navigate', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ url: 'http://localhost:1051' })
});

const result = await response.json();
console.log(result);
```

---

## 🔄 CI/CD Integration

### GitHub Actions

The CI/CD pipeline automatically:
1. ✅ Runs backend tests with coverage
2. ✅ Runs frontend tests with coverage
3. ✅ Verifies coverage >= 80%
4. ✅ Runs Playwright E2E tests
5. ✅ Tests MCP server
6. ✅ Generates coverage reports
7. ✅ Uploads coverage artifacts

### Coverage Badges

Add to README.md:

```markdown
![Backend Coverage](https://img.shields.io/badge/backend%20coverage-80%25-green)
![Frontend Coverage](https://img.shields.io/badge/frontend%20coverage-80%25-green)
```

---

## 📝 Writing Tests

### Backend Test Example

```javascript
import { describe, it, expect } from 'vitest';
import { errorHandler } from '../middleware/error-handler.js';

describe('Error Handler', () => {
  it('should handle errors correctly', () => {
    const error = new Error('Test error');
    const result = errorHandler(error);
    expect(result).toBeDefined();
  });
});
```

### Frontend Test Example

```javascript
import { describe, it, expect } from 'vitest';
import { mount } from '@vue/test-utils';
import Button from '@/components/ui/Button.vue';

describe('Button Component', () => {
  it('should render correctly', () => {
    const wrapper = mount(Button, {
      props: { label: 'Click me' }
    });
    expect(wrapper.text()).toContain('Click me');
  });
});
```

---

## 🎯 Coverage Goals

### Current Status
- **Backend:** Target 80%+
- **Frontend:** Target 80%+

### Areas to Cover
- ✅ All API endpoints
- ✅ All middleware functions
- ✅ All utility functions
- ✅ All Vue components
- ✅ All Pinia stores
- ✅ All composables

---

## 🐛 Troubleshooting

### Coverage Below Threshold

1. **Check coverage report:**
   ```bash
   open backend/tests/coverage/index.html
   ```

2. **Identify uncovered lines:**
   - Red: Not covered
   - Yellow: Partially covered
   - Green: Fully covered

3. **Add tests for uncovered code:**
   - Write unit tests
   - Write integration tests
   - Write E2E tests

### Tests Failing

1. **Check test output:**
   ```bash
   npm test -- --reporter=verbose
   ```

2. **Run specific test:**
   ```bash
   npm test -- path/to/test.spec.js
   ```

3. **Check CI/CD logs:**
   - GitHub Actions logs
   - Coverage reports

---

## 📚 Resources

- [Vitest Documentation](https://vitest.dev/)
- [Playwright Documentation](https://playwright.dev/)
- [MCP Documentation](https://modelcontextprotocol.io/)
- [Coverage Best Practices](https://github.com/gotwarlost/istanbul)

---

**Last Updated:** December 8, 2025

