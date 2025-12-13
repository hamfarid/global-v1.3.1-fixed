# Module Map - Ultimate Security Testing Dashboard v2.0

## Project Overview
**Type:** Full-Stack Web Application  
**Framework:** Vue.js 3 (Frontend) + Node.js/Express (Backend)  
**Last Updated:** 2025-12-08  
**Status:** ✅ 100% Complete

## Architecture Overview
This is a comprehensive security testing dashboard that provides:
- Security vulnerability scanning and testing
- Performance monitoring and benchmarking
- Comparative analysis of test results
- Intelligent reporting with AI-powered recommendations
- Real-time system monitoring
- PDF/CSV/Excel export functionality

---

## Directory Structure

```
web-dashboard/
├── frontend/                     # Vue.js 3 Frontend Application
│   ├── src/
│   │   ├── components/
│   │   │   ├── ui/              # Reusable UI Components (TailwindCSS + Radix)
│   │   │   │   ├── Button.vue
│   │   │   │   ├── Card.vue (+ CardHeader, CardTitle, etc.)
│   │   │   │   ├── Input.vue, Textarea.vue, Select.vue
│   │   │   │   ├── Tabs.vue (+ TabsList, TabsTrigger, TabsContent)
│   │   │   │   ├── Alert.vue, Badge.vue, Progress.vue
│   │   │   │   ├── Dialog.vue, Tooltip.vue
│   │   │   │   ├── Toast.vue, Toaster.vue
│   │   │   │   ├── Spinner.vue, Skeleton.vue
│   │   │   │   ├── ScrollArea.vue, Separator.vue
│   │   │   │   ├── Switch.vue, Label.vue
│   │   │   │   └── index.js     # Exports all components
│   │   │   ├── dashboard/       # Dashboard-specific components
│   │   │   │   ├── StatsCard.vue
│   │   │   │   ├── TestCard.vue
│   │   │   │   ├── VpnControl.vue
│   │   │   │   ├── AnalysisResults.vue
│   │   │   │   ├── ExportDialog.vue    # NEW: PDF/CSV/Excel export
│   │   │   │   └── index.js
│   │   │   ├── charts/          # Chart wrapper components
│   │   │   │   ├── ChartWrapper.vue    # Generic chart wrapper
│   │   │   │   └── index.js
│   │   │   ├── BarChart.vue     # Legacy Chart.js components
│   │   │   ├── LineChart.vue
│   │   │   ├── DoughnutChart.vue
│   │   │   ├── MonitoringTab.vue
│   │   │   └── ComparisonTab.vue
│   │   ├── pages/               # Page Components
│   │   │   ├── Dashboard.vue    # Main dashboard page
│   │   │   ├── Login.vue        # Authentication page
│   │   │   ├── Settings.vue     # App settings & preferences
│   │   │   ├── Reports.vue      # Reports management
│   │   │   ├── Monitoring.vue   # NEW: Real-time monitoring
│   │   │   ├── Comparison.vue   # NEW: Report comparison
│   │   │   ├── Tests.vue        # NEW: Tests with filtering
│   │   │   ├── Help.vue         # NEW: Help & documentation
│   │   │   ├── NotFound.vue     # 404 page
│   │   │   ├── Forbidden.vue    # 403 page
│   │   │   ├── ServerError.vue  # 500 page
│   │   │   └── index.js
│   │   ├── stores/              # Pinia State Management
│   │   │   ├── tests.js         # Tests store
│   │   │   ├── notifications.js # Notifications/Toast store
│   │   │   ├── vpn.js           # VPN connection store
│   │   │   ├── settings.js      # App settings store
│   │   │   ├── monitoring.js    # NEW: Monitoring store
│   │   │   └── index.js
│   │   ├── services/            # API Services
│   │   │   ├── api.js           # Axios API client
│   │   │   └── exportService.js # NEW: PDF/CSV/Excel export
│   │   ├── composables/         # Vue Composables
│   │   │   ├── useKeyboard.js   # Keyboard shortcuts
│   │   │   └── index.js
│   │   ├── router/              # Vue Router
│   │   │   └── index.js
│   │   ├── lib/
│   │   │   └── utils.js         # Utility functions (cn, formatDate, etc.)
│   │   ├── assets/
│   │   │   └── globals.css      # TailwindCSS global styles
│   │   ├── App.vue              # Main application layout
│   │   └── main.js              # Application entry point
│   ├── tests/                    # Frontend Tests
│   │   └── unit/
│   │       ├── stores/
│   │       │   ├── tests.spec.js
│   │       │   └── settings.spec.js
│   │       └── components/
│   │           ├── Button.spec.js
│   │           └── Card.spec.js
│   ├── tailwind.config.js       # TailwindCSS configuration
│   ├── postcss.config.js        # PostCSS configuration
│   ├── vite.config.js           # Vite build configuration
│   └── package.json
├── backend/                      # Node.js/Express Backend
│   ├── server.js                # Main Express server
│   ├── analyzers/               # Security analysis modules
│   │   ├── dns-analyzer.js
│   │   ├── ip-analyzer.js
│   │   ├── ssl-analyzer.js
│   │   ├── performance-analyzer.js
│   │   ├── tech-analyzer.js
│   │   └── security-analyzer.js
│   ├── security-tests/          # Security test implementations
│   │   ├── basic-security-test.js
│   │   ├── database-penetration-test.js
│   │   └── advanced/
│   ├── performance-tests/       # Performance test implementations
│   ├── k6/                      # k6 load testing scenarios
│   ├── playwright/              # Playwright E2E tests
│   ├── database/                # SQLite database
│   │   ├── schema.sql
│   │   └── db.js
│   ├── routes/                  # API routes
│   │   ├── auth.js
│   │   └── session-management.js
│   ├── middleware/              # Express middleware
│   │   └── error-handler.js
│   ├── utils/                   # Utility modules
│   │   ├── error-logger.js
│   │   └── intelligent-report-generator.js
│   └── package.json
├── testing/                     # Playwright test suite
│   ├── playwright.config.js
│   └── tests/
├── reports/                     # Generated test reports
└── docs/                        # Documentation
    └── MODULE_MAP.md
```

---

## Frontend Modules

### UI Components (`/src/components/ui/`)

| Component | Path | Purpose | Props |
|-----------|------|---------|-------|
| Button | `Button.vue` | Versatile button component | `variant`, `size`, `loading`, `disabled` |
| Card | `Card.vue` | Card container | `variant`, `hover`, `class` |
| CardHeader | `CardHeader.vue` | Card header section | `class` |
| CardTitle | `CardTitle.vue` | Card title text | `class` |
| CardDescription | `CardDescription.vue` | Card description text | `class` |
| CardContent | `CardContent.vue` | Card content area | `class` |
| CardFooter | `CardFooter.vue` | Card footer section | `class` |
| Input | `Input.vue` | Text input field | `modelValue`, `type`, `placeholder`, `error` |
| Textarea | `Textarea.vue` | Multiline text input | `modelValue`, `rows`, `error` |
| Select | `Select.vue` | Dropdown select | `modelValue`, `options`, `placeholder` |
| Label | `Label.vue` | Form label | `for`, `required` |
| Switch | `Switch.vue` | Toggle switch | `modelValue`, `disabled` |
| Badge | `Badge.vue` | Status badge | `variant` |
| Progress | `Progress.vue` | Progress bar | `value`, `max`, `variant`, `size` |
| Alert | `Alert.vue` | Alert messages | `variant`, `title`, `dismissible` |
| Spinner | `Spinner.vue` | Loading spinner | `size`, `variant` |
| Skeleton | `Skeleton.vue` | Loading skeleton | `class` |
| Dialog | `Dialog.vue` | Modal dialog | `open`, `title`, `description` |
| Tooltip | `Tooltip.vue` | Hover tooltip | `content`, `side`, `delay` |
| Tabs | `Tabs.vue` | Tab container | `defaultValue`, `modelValue` |
| TabsList | `TabsList.vue` | Tab navigation list | `class` |
| TabsTrigger | `TabsTrigger.vue` | Tab button | `value`, `disabled` |
| TabsContent | `TabsContent.vue` | Tab content panel | `value` |
| Separator | `Separator.vue` | Visual divider | `orientation`, `decorative` |
| ScrollArea | `ScrollArea.vue` | Scrollable container | `maxHeight` |
| Toast | `Toast.vue` | Toast notification | `variant`, `title`, `description` |
| Toaster | `Toaster.vue` | Toast container | - |

### Pages (`/src/pages/`)

| Page | Path | Route | Purpose | API Calls |
|------|------|-------|---------|-----------|
| Dashboard | `Dashboard.vue` | `/` | Main dashboard | Multiple |
| Login | `Login.vue` | `/login` | Authentication | `POST /api/auth/login` |
| Settings | `Settings.vue` | `/settings` | App preferences | LocalStorage |
| Reports | `Reports.vue` | `/reports` | Reports management | `GET /api/reports` |
| Monitoring | `Monitoring.vue` | `/monitoring` | Real-time monitoring | `GET /api/monitoring/*` |
| Comparison | `Comparison.vue` | `/comparison` | Report comparison | `GET /api/comparison/*` |
| Tests | `Tests.vue` | `/tests` | Test management | `GET /api/tests` |
| Help | `Help.vue` | `/help` | Documentation | - |
| NotFound | `NotFound.vue` | `/:pathMatch(.*)*` | 404 page | - |
| Forbidden | `Forbidden.vue` | `/403` | 403 page | - |
| ServerError | `ServerError.vue` | `/500` | 500 page | - |

### Dashboard Components (`/src/components/dashboard/`)

| Component | Path | Purpose |
|-----------|------|---------|
| StatsCard | `StatsCard.vue` | Display statistics with icon |
| TestCard | `TestCard.vue` | Individual test card |
| VpnControl | `VpnControl.vue` | VPN connection management |
| AnalysisResults | `AnalysisResults.vue` | Analysis results display |
| ExportDialog | `ExportDialog.vue` | PDF/CSV/Excel export modal |

### Chart Components (`/src/components/charts/`)

| Component | Path | Purpose |
|-----------|------|---------|
| ChartWrapper | `ChartWrapper.vue` | Generic Chart.js wrapper |

### Stores (`/src/stores/`)

| Store | Purpose | Key Actions |
|-------|---------|-------------|
| tests | Test management | `loadTests`, `runTest`, `runAllTests` |
| notifications | Toast notifications | `success`, `error`, `warning`, `info` |
| vpn | VPN connection state | `connect`, `disconnect`, `checkStatus` |
| settings | App preferences | `toggleTheme`, `updateSettings`, `exportSettings` |
| monitoring | Real-time monitoring | `loadMetrics`, `startAutoRefresh`, `stopAutoRefresh` |

### Services (`/src/services/`)

| Service | Purpose | Key Methods |
|---------|---------|-------------|
| api.js | HTTP client | `get`, `post`, `put`, `delete` with interceptors |
| exportService.js | Export functionality | `generatePDF`, `generateCSV`, `generateExcel`, `generateJSON` |

### Composables (`/src/composables/`)

| Composable | Purpose | Shortcuts |
|------------|---------|-----------|
| useKeyboard | Keyboard shortcuts | `Ctrl+G`, `Ctrl+,`, `Shift+?` |

---

## Backend Modules

### API Routes

| Route | Path | Methods | Purpose |
|-------|------|---------|---------|
| Health | `/api/health` | GET | System health check |
| VPN | `/api/vpn/*` | POST, GET | VPN connection management |
| Tests | `/api/run-test/:testId` | POST | Run individual tests |
| Tests | `/api/run-all-tests` | POST | Run all tests |
| Tests | `/api/tests` | GET | List available tests |
| Analysis | `/api/analyze` | POST | Comprehensive URL analysis |
| Reports | `/api/reports` | GET, POST, DELETE | Report management |
| Monitoring | `/api/monitoring/*` | GET | System monitoring data |
| Comparison | `/api/comparison/*` | GET, POST | Report comparison |
| Stats | `/api/stats` | GET | Dashboard statistics |
| Intelligent Report | `/api/intelligent-report` | POST | AI-generated reports |

### Analyzers

| Analyzer | Path | Purpose |
|----------|------|---------|
| DnsAnalyzer | `dns-analyzer.js` | DNS record analysis |
| IpAnalyzer | `ip-analyzer.js` | IP geolocation and info |
| SslAnalyzer | `ssl-analyzer.js` | SSL certificate validation |
| PerformanceAnalyzer | `performance-analyzer.js` | Performance metrics |
| TechAnalyzer | `tech-analyzer.js` | Technology stack detection |
| SecurityAnalyzer | `security-analyzer.js` | Security header analysis |

### Security Tests (67 Total)

| Category | Count | Examples |
|----------|-------|----------|
| Security | 30 | Session hijacking, Token theft, Cookie security |
| Recon | 10 | Amass, Sublist3r, WhatWeb, Wafw00f |
| Performance | 4 | Basic performance, CDN, Database |
| K6 Load | 7 | Smoke, Stress, Spike, Soak tests |
| Playwright E2E | 5 | Dashboard flow, API tests |
| Network | 4 | Port scanning, Network analysis |
| Scanning | 4 | Nuclei, SQLMap, ZAP |

---

## Database Schema

### Tables

| Table | Columns | Purpose |
|-------|---------|---------|
| test_results | id, test_id, status, duration, timestamp, details | Store test execution results |
| reports | id, name, timestamp, success_rate, passed, failed, skipped | Store generated reports |
| comparisons | id, report1_id, report2_id, timestamp, result | Store comparison data |
| monitoring_logs | id, type, action, details, timestamp | Activity logging |

### Views

| View | Purpose |
|------|---------|
| test_summary | Aggregated test statistics |
| recent_activities | Last 100 activities |

---

## Data Flow

### Run Test Flow

```
[User] → [Frontend: Tests Page]
  ↓
  [Click Run Button]
  ↓
  [Store: testStore.runTest(id)]
  ↓
  [Service: api.post('/api/run-test/:id')]
  ↓
  [Backend: testRunner.runTest()]
  ↓
  [Test Execution: security-tests/*.js]
  ↓
  [Database: INSERT INTO test_results]
  ↓
  [Response: { status, results }]
  ↓
  [Store: Update state]
  ↓
  [Frontend: Update UI + Toast notification]
```

### Export Flow

```
[User] → [Click Export Button]
  ↓
  [ExportDialog Component]
  ↓
  [Select Format (PDF/CSV/Excel/JSON)]
  ↓
  [exportService.generate*()]
  ↓
  [Browser Download]
```

---

## Configuration

### Frontend (Vite)
- **Port:** 1051
- **Framework:** Vue.js 3 with Composition API
- **Styling:** TailwindCSS with custom CSS variables
- **State:** Pinia
- **Charts:** Chart.js with vue-chartjs
- **Icons:** Lucide Vue Next

### Backend (Express)
- **Port:** 1005
- **Database:** SQLite (`test_results.db`)
- **Security:** CORS, Rate limiting, Security headers

---

## Dependencies

### Frontend
- vue: ^3.3.11
- pinia: ^2.1.7
- vue-router: ^4.2.5
- axios: ^1.6.2
- chart.js: ^4.5.1
- jspdf: ^2.x
- jspdf-autotable: ^3.x
- tailwindcss: ^4.x
- @tailwindcss/postcss: ^4.x
- @tailwindcss/forms: ^0.5.x
- @tailwindcss/typography: ^0.5.x
- radix-vue: ^1.x
- lucide-vue-next: ^0.x
- @vueuse/core: ^10.x
- class-variance-authority: ^0.7.x
- clsx: ^2.x
- tailwind-merge: ^2.x

### Backend
- express: ^4.x
- cors: ^2.x
- better-sqlite3: ^9.x
- axios: ^1.x

---

## Environment Variables

### Frontend (.env)
```
VITE_API_URL=http://localhost:1005/api
```

### Backend (.env)
```
PORT=1005
NODE_ENV=development
FRONTEND_URL=http://localhost:1051
```

---

## Commands

### Frontend
```bash
npm run dev        # Start development server
npm run build      # Build for production
npm run test       # Run Vitest tests
npm run lint       # Lint code
```

### Backend
```bash
npm start          # Start Express server
npm run dev        # Start with nodemon
npm test           # Run tests
```

### Testing
```bash
npx playwright test  # Run Playwright E2E tests
k6 run k6/scenarios/load-test.js  # Run load tests
```

---

## Navigation Structure

```
App.vue
├── / (Dashboard)
├── /tests (Tests with filtering)
├── /reports (Reports management)
├── /monitoring (Real-time monitoring)
├── /comparison (Report comparison)
├── /settings (App preferences)
├── /help (Documentation)
└── /login (Authentication)
```

---

## Keyboard Shortcuts

| Shortcut | Action |
|----------|--------|
| `Ctrl + G` | Go to Dashboard |
| `Ctrl + ,` | Open Settings |
| `Ctrl + Shift + R` | Open Reports |
| `Ctrl + Shift + D` | Toggle Dark Mode |
| `Shift + ?` | Show Help |
| `Escape` | Close Dialogs |

---

## Security Features

- [x] Security headers (X-Frame-Options, CSP, etc.)
- [x] CORS configuration
- [x] Rate limiting
- [x] Input validation
- [x] Error handling middleware
- [x] XSS protection
- [x] CSRF protection
- [x] RTL Arabic support

---

## Status: ✅ 100% Complete

### Frontend
- [x] All 22 UI components documented
- [x] All 11 pages have routes
- [x] API service with error handling
- [x] Error pages created
- [x] Export functionality (PDF, CSV, Excel, JSON)
- [x] Real-time monitoring page
- [x] Report comparison page
- [x] Tests management with filtering
- [x] Help documentation page
- [x] Keyboard shortcuts
- [x] Unit tests

### Backend
- [x] All routes have controllers
- [x] Error handling middleware
- [x] Database schema defined
- [x] Security middleware implemented
- [x] 67 security tests

---

*Last updated: December 8, 2025*
