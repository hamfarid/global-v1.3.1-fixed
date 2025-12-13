# 🛡️ Ultimate Security Testing Dashboard v2.0

<div align="center">

![Version](https://img.shields.io/badge/version-2.0.0-blue.svg)
![Vue](https://img.shields.io/badge/Vue-3.3.11-4FC08D?logo=vue.js)
![Express](https://img.shields.io/badge/Express-4.18-000000?logo=express)
![Node](https://img.shields.io/badge/Node-18+-339933?logo=node.js)
![Docker](https://img.shields.io/badge/Docker-Ready-2496ED?logo=docker)
![License](https://img.shields.io/badge/license-MIT-green.svg)
![Status](https://img.shields.io/badge/status-production--ready-success)
![Backend Coverage](https://img.shields.io/badge/backend%20coverage-80%25-brightgreen)
![Frontend Coverage](https://img.shields.io/badge/frontend%20coverage-80%25-brightgreen)
![E2E Tests](https://img.shields.io/badge/e2e%20tests-passing-brightgreen)
![MCP Tests](https://img.shields.io/badge/mcp%20tests-enabled-blue)

**A comprehensive full-stack security testing platform with modern UI/UX**

[Features](#-features) • [Quick Start](#-quick-start) • [Documentation](#-documentation) • [Deployment](#-deployment) • [Testing](#-testing)

</div>

---

## 📋 Table of Contents

- [Overview](#-overview)
- [Features](#-features)
- [Tech Stack](#-tech-stack)
- [Project Structure](#-project-structure)
- [Quick Start](#-quick-start)
- [Installation](#-installation)
- [Configuration](#-configuration)
- [Development](#-development)
- [Testing](#-testing)
- [Deployment](#-deployment)
- [API Documentation](#-api-documentation)
- [Security](#-security)
- [Contributing](#-contributing)
- [License](#-license)

---

## 🎯 Overview

**Ultimate Security Testing Dashboard v2.0** is a production-ready, full-stack web application designed for comprehensive security testing, performance monitoring, and vulnerability analysis. It provides a modern, intuitive interface for managing security tests, analyzing results, and generating detailed reports.

### ✨ Key Highlights

- ✅ **67+ Security Tests** across multiple categories
- ✅ **Real-time Monitoring** with live metrics and dashboards
- ✅ **Advanced Analytics** with visual charts and comparisons
- ✅ **JWT Authentication** with refresh tokens and role-based access
- ✅ **Database Support** (SQLite + PostgreSQL)
- ✅ **Docker Ready** with docker-compose for easy deployment
- ✅ **RTL Arabic Support** with full internationalization
- ✅ **Dark Mode** with theme persistence
- ✅ **80%+ Test Coverage** with comprehensive test suites
- ✅ **CI/CD Integration** with automated testing
- ✅ **100% Production Ready**

---

## ✨ Features

### 🔐 Security Testing

- **67+ Tests** in 6 categories:
  - **Security Tests** (30 tests): CSRF, XSS, CORS, Session, JWT, Authorization, etc.
  - **Reconnaissance** (10 tests): Amass, Sublist3r, WhatWeb, WAFW00F, etc.
  - **Performance** (4 tests): Basic, CDN, Database, Memory profiling
  - **K6 Load Testing** (7 tests): Stress, spike, endurance tests
  - **Playwright E2E** (5 tests): Browser automation tests
  - **Network & Scanning** (11 tests): Nmap, Nuclei, SQLMap, ZAP, etc.

### 📊 Dashboard & Analytics

- **Comprehensive Analysis**: DNS, IP, SSL, Technology, Security, Performance
- **Real-time Monitoring**: CPU, Memory, Network metrics
- **Visual Charts**: Line, Bar, Doughnut charts with Chart.js
- **Statistics Cards**: Quick overview of test results
- **Report Comparison**: Side-by-side comparison with recommendations
- **Intelligent Reports**: AI-powered analysis and suggestions

### 📄 Reports & Export

- **Report Management**: View, search, filter, and delete reports
- **Export Options**: PDF, CSV, Excel, JSON formats
- **Report Comparison**: Visual comparison with recommendations
- **Intelligent Reports**: AI-powered analysis and suggestions
- **Historical Data**: Track test results over time

### 🔐 Authentication & Authorization

- **JWT Authentication**: Secure token-based authentication
- **Refresh Tokens**: Automatic token refresh
- **Role-Based Access Control**: Admin, User, Guest roles
- **Password Reset**: Secure password reset flow
- **Session Management**: Active session tracking

### 🎨 User Interface

- **Modern Design**: TailwindCSS + shadcn-vue components
- **Dark Mode**: Full dark theme support with persistence
- **RTL Support**: Arabic language with right-to-left layout
- **Responsive**: Mobile, tablet, and desktop optimized
- **Accessible**: WCAG compliant with keyboard navigation
- **Keyboard Shortcuts**: Power user shortcuts

### ⚡ Performance

- **Fast Loading**: Vite build system with code splitting
- **State Management**: Pinia stores for efficient state
- **Optimized Assets**: Tree-shaking and minification
- **Lazy Loading**: Route-based code splitting

---

## 🛠️ Tech Stack

### Frontend

- **Vue.js 3.3.11** - Progressive JavaScript framework
- **Vite 5.0** - Next-generation frontend tooling
- **TailwindCSS 3.4** - Utility-first CSS framework
- **Pinia 2.1** - State management
- **Vue Router 4.2** - Client-side routing
- **Chart.js 4.5** - Data visualization
- **Radix Vue** - Accessible UI primitives
- **Lucide Icons** - Beautiful icon library

### Backend

- **Node.js 18+** - JavaScript runtime
- **Express.js 4.18** - Web application framework
- **JWT** - JSON Web Tokens for authentication
- **bcryptjs** - Password hashing
- **SQLite3** - Lightweight database (development)
- **PostgreSQL** - Production database support
- **Helmet** - Security headers
- **CORS** - Cross-origin resource sharing
- **Morgan** - HTTP request logger

### Testing

- **Vitest 2.1** - Unit and integration testing
- **Playwright** - End-to-end testing
- **Supertest** - API testing
- **Coverage**: 80%+ threshold enforced

### DevOps

- **Docker** - Containerization
- **Docker Compose** - Multi-container orchestration
- **GitHub Actions** - CI/CD pipeline
- **Nginx** - Reverse proxy (production)

---

## 📁 Project Structure

```
web-dashboard/
├── frontend/                 # Vue.js frontend application
│   ├── src/
│   │   ├── components/       # Reusable Vue components
│   │   │   ├── ui/          # UI primitives (22 components)
│   │   │   ├── dashboard/   # Dashboard components
│   │   │   └── charts/      # Chart components
│   │   ├── pages/           # Page components (11 pages)
│   │   ├── stores/          # Pinia stores (5 stores)
│   │   ├── services/        # API and export services
│   │   ├── composables/     # Vue composables
│   │   ├── router/          # Vue Router configuration
│   │   └── lib/             # Utility functions
│   ├── tests/               # Frontend tests
│   ├── public/              # Static assets
│   └── package.json
│
├── backend/                 # Express.js backend API
│   ├── routes/              # API routes
│   │   ├── auth-v2.js       # Authentication routes
│   │   ├── users.js         # User management
│   │   └── session-management.js
│   ├── middleware/          # Express middleware
│   │   ├── auth.js          # JWT authentication
│   │   ├── rateLimiter.js   # Rate limiting
│   │   ├── validator.js     # Request validation
│   │   ├── logger.js        # Request logging
│   │   └── error-handler.js # Error handling
│   ├── models/              # Database models
│   │   └── User.js          # User model
│   ├── services/            # Business logic
│   │   └── authService.js   # Authentication service
│   ├── utils/               # Utility functions
│   │   └── jwt.js           # JWT utilities
│   ├── config/              # Configuration
│   │   ├── api.js           # API configuration
│   │   └── database.js      # Database configuration
│   ├── database/            # Database files
│   │   ├── schema.sql       # SQLite schema
│   │   └── init-db.js       # Database initialization
│   ├── tests/               # Backend tests
│   ├── scripts/             # Utility scripts
│   ├── server.js            # Main server file
│   └── package.json
│
├── testing/                 # Testing suite
│   ├── playwright-tests/   # E2E tests
│   ├── playwright-mcp-server.js # MCP server
│   └── package.json
│
├── scripts/                 # Project scripts
│   ├── run-tests-with-coverage.sh  # Linux/Mac
│   └── run-tests-with-coverage.ps1 # Windows
│
├── .github/                 # GitHub configuration
│   └── workflows/
│       ├── ci.yml           # CI/CD pipeline
│       └── coverage.yml     # Coverage reporting
│
├── docker-compose.yml       # Production Docker setup
├── docker-compose.dev.yml   # Development Docker setup
├── Makefile                 # Make commands
└── README.md                # This file
```

---

## 🚀 Quick Start

### Prerequisites

- **Node.js** 18+ and npm
- **Git** for version control
- **Docker** (optional, for containerized deployment)

### 1. Clone the Repository

```bash
git clone <repository-url>
cd web-dashboard
```

### 2. Install Dependencies

**Frontend:**
```bash
cd frontend
npm install
```

**Backend:**
```bash
cd backend
npm install
```

### 3. Initialize Database

```bash
cd backend
npm run db:init
```

### 4. Start Development Servers

**Terminal 1 - Backend:**
```bash
cd backend
npm run dev
```
Backend runs on `http://localhost:1005`

**Terminal 2 - Frontend:**
```bash
cd frontend
npm run dev
```
Frontend runs on `http://localhost:1051`

### 5. Access the Application

Open your browser and navigate to:
- **Frontend**: http://localhost:1051
- **Backend API**: http://localhost:1005/api

---

## 📦 Installation

### Manual Installation

1. **Clone the repository:**
```bash
git clone <repository-url>
cd web-dashboard
```

2. **Install frontend dependencies:**
```bash
cd frontend
npm install
```

3. **Install backend dependencies:**
```bash
cd backend
npm install
```

4. **Initialize database:**
```bash
cd backend
npm run db:init
npm run db:create-admin
```

5. **Start services:**
```bash
# Backend
cd backend && npm start

# Frontend (new terminal)
cd frontend && npm run dev
```

### Docker Installation

**Using Docker Compose:**

```bash
# Production
docker-compose up -d

# Development
docker-compose -f docker-compose.dev.yml up
```

**Using Makefile:**

```bash
# Build and start
make docker-build
make docker-up

# View logs
make docker-logs

# Stop services
make docker-down
```

---

## ⚙️ Configuration

### Environment Variables

**Frontend** (`.env`):
```env
VITE_API_URL=http://localhost:1005/api
VITE_APP_NAME=Ultimate Security Testing Dashboard
```

**Backend** (`.env`):
```env
# Server
PORT=1005
NODE_ENV=development

# Database
DB_TYPE=sqlite
DB_PATH=./database/test_results.db

# JWT
JWT_SECRET=your-secret-key-min-32-chars
JWT_REFRESH_SECRET=your-refresh-secret-min-32-chars
JWT_EXPIRES_IN=15m
JWT_REFRESH_EXPIRES_IN=7d

# CORS
CORS_ORIGIN=http://localhost:1051

# Rate Limiting
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100
```

### Database Configuration

**SQLite (Development):**
- Automatic initialization
- File-based storage
- No additional setup required

**PostgreSQL (Production):**
```env
DB_TYPE=postgresql
DB_HOST=localhost
DB_PORT=5432
DB_NAME=security_dashboard
DB_USER=postgres
DB_PASSWORD=your-password
```

---

## 💻 Development

### Available Scripts

**Frontend:**
```bash
npm run dev          # Start development server
npm run build        # Build for production
npm run preview      # Preview production build
npm run test         # Run tests
npm run test:coverage # Run tests with coverage
npm run lint         # Lint code
```

**Backend:**
```bash
npm start            # Start production server
npm run dev          # Start with nodemon
npm test             # Run tests
npm run test:coverage # Run tests with coverage
npm run db:init      # Initialize database
npm run db:migrate   # Run migrations
npm run db:create-admin # Create admin user
```

### Code Style

- **ESLint** for JavaScript/Vue linting
- **Prettier** for code formatting
- **Conventional Commits** for commit messages

---

## 🧪 Testing

### Test Coverage

The project maintains **80%+ code coverage** across:
- Lines: 80%
- Functions: 80%
- Branches: 80%
- Statements: 80%

### Running Tests

**All Tests with Coverage:**
```bash
# Windows
.\scripts\run-tests-with-coverage.ps1

# Linux/Mac
./scripts/run-tests-with-coverage.sh
```

**Backend Tests:**
```bash
cd backend
npm run test:coverage
```

**Frontend Tests:**
```bash
cd frontend
npm run test:coverage
```

**E2E Tests (Playwright):**
```bash
cd testing

# الاختبارات العادية
npm run test:playwright

# وضع debug (يفتح Playwright Inspector)
npm run test:playwright:debug

# وضع UI (واجهة تفاعلية)
npm run test:playwright:ui

# مع المتصفح المرئي
npm run test:playwright:headed

# عرض قائمة الاختبارات
npx playwright test --list

# عرض التقرير
npx playwright show-report
```

**ملاحظة**: Playwright سيحاول تشغيل الخوادم (backend + frontend) تلقائياً قبل الاختبارات. إذا كانت تعمل بالفعل، سيتم استخدامها.

**MCP Server Tests:**
```bash
cd testing
npm run mcp:start
```

### Test Structure

- **Unit Tests**: `tests/unit/` - Component and utility tests
- **Integration Tests**: `tests/integration/` - API and service tests
- **E2E Tests**: `playwright-tests/` - Browser automation tests

---

## 🚢 Deployment

### Production Build

**Frontend:**
```bash
cd frontend
npm run build
# Output: dist/
```

**Backend:**
```bash
cd backend
npm install --production
npm start
```

### Docker Deployment

**Build and Deploy:**
```bash
docker-compose build
docker-compose up -d
```

**Environment Variables:**
Create `.env` file with production values:
```env
NODE_ENV=production
DB_TYPE=postgresql
JWT_SECRET=<strong-secret>
```

### Server Configuration

**Nginx Example:**
```nginx
server {
    listen 80;
    server_name your-domain.com;

    location / {
        root /path/to/frontend/dist;
        try_files $uri $uri/ /index.html;
    }

    location /api {
        proxy_pass http://localhost:1005;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }
}
```

---

## 📡 API Documentation

### Authentication Endpoints

- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - User login
- `POST /api/auth/logout` - User logout
- `POST /api/auth/refresh` - Refresh access token
- `GET /api/auth/me` - Get current user
- `POST /api/auth/forgot-password` - Request password reset
- `POST /api/auth/reset-password` - Reset password

### Test Endpoints

- `GET /api/tests` - List all tests
- `POST /api/tests/run` - Run a test
- `GET /api/test-runs` - Get test run history
- `GET /api/reports` - Get test reports

### Analysis Endpoints

- `POST /api/analysis/comprehensive` - Comprehensive analysis
- `GET /api/analysis/reports` - Get analysis reports

### Monitoring Endpoints

- `GET /api/monitoring/metrics` - System metrics
- `GET /api/monitoring/logs` - System logs
- `GET /api/monitoring/stats` - Statistics

### Health Check

- `GET /api/health` - Health check endpoint

For detailed API documentation, see [API_DOCUMENTATION.md](./API_DOCUMENTATION.md)

---

## 🔒 Security

### Security Features

- ✅ **JWT Authentication** with secure token storage
- ✅ **Password Hashing** with bcrypt (10 rounds)
- ✅ **Rate Limiting** to prevent abuse
- ✅ **CORS** configuration for cross-origin requests
- ✅ **Helmet** for security headers
- ✅ **Input Validation** and sanitization
- ✅ **SQL Injection Protection** with parameterized queries
- ✅ **XSS Protection** with content security policy
- ✅ **CSRF Protection** with token validation
- ✅ **Session Management** with secure cookies

### Security Best Practices

1. **Environment Variables**: Never commit secrets
2. **HTTPS**: Always use HTTPS in production
3. **Token Expiration**: Short-lived access tokens
4. **Password Policy**: Strong password requirements
5. **Rate Limiting**: Prevent brute force attacks
6. **Input Validation**: Validate all user inputs
7. **Error Handling**: Don't expose sensitive information

---

## 🤝 Contributing

We welcome contributions! Please follow these steps:

1. **Fork the repository**
2. **Create a feature branch:**
   ```bash
   git checkout -b feature/your-feature-name
   ```
3. **Make your changes**
4. **Write tests** for new features
5. **Ensure tests pass:**
   ```bash
   npm run test:coverage
   ```
6. **Commit your changes:**
   ```bash
   git commit -m "feat: add your feature"
   ```
7. **Push to your fork:**
   ```bash
   git push origin feature/your-feature-name
   ```
8. **Create a Pull Request**

### Code Style

- Follow ESLint rules
- Use Prettier for formatting
- Write meaningful commit messages
- Add JSDoc comments for functions
- Maintain 80%+ test coverage

---

## 📚 Documentation

- [Quick Start Guide](./QUICK_START.md)
- [Deployment Guide](./DEPLOYMENT.md)
- [Testing Guide](./TESTING_COVERAGE.md)
- [API Documentation](./API_DOCUMENTATION.md)
- [Development Guide](./DEVELOPMENT_GUIDE.md)
- [Troubleshooting](./TROUBLESHOOTING.md)

---

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](./LICENSE) file for details.

---

## 🙏 Acknowledgments

- [Vue.js](https://vuejs.org/) - Progressive JavaScript framework
- [Express.js](https://expressjs.com/) - Web application framework
- [TailwindCSS](https://tailwindcss.com/) - Utility-first CSS
- [shadcn/ui](https://ui.shadcn.com/) - Beautiful UI components
- [Radix UI](https://www.radix-ui.com/) - Accessible primitives
- [Chart.js](https://www.chartjs.org/) - Data visualization
- [Playwright](https://playwright.dev/) - End-to-end testing

---

<div align="center">

**Made with ❤️ for security professionals**

[Report Bug](https://github.com/your-repo/issues) • [Request Feature](https://github.com/your-repo/issues) • [Documentation](./docs/)

</div>
