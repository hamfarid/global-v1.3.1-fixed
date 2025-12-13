# Backend Setup Guide - Ultimate Security Testing Dashboard

Complete guide for backend setup, configuration, and deployment.

---

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- npm or yarn
- SQLite (default) or PostgreSQL

### Installation

```bash
cd backend
npm install
```

### Configuration

1. Copy environment file:
```bash
cp .env.example .env
```

2. Edit `.env` with your settings:
```env
NODE_ENV=development
PORT=1005
DATABASE_TYPE=sqlite
DATABASE_PATH=./database/test_results.db
```

### Start Server

```bash
# Development
npm run dev

# Production
npm start
```

---

## 🗄️ Database Setup

### SQLite (Default)

No additional setup needed. Database is created automatically.

```bash
# Initialize database
npm run db:init
```

### PostgreSQL

1. Install PostgreSQL
2. Create database:
```sql
CREATE DATABASE security_dashboard;
CREATE USER dashboard_user WITH PASSWORD 'your_password';
GRANT ALL PRIVILEGES ON DATABASE security_dashboard TO dashboard_user;
```

3. Update `.env`:
```env
DATABASE_TYPE=postgres
POSTGRES_HOST=localhost
POSTGRES_PORT=5432
POSTGRES_DB=security_dashboard
POSTGRES_USER=dashboard_user
POSTGRES_PASSWORD=your_password
```

4. Run migrations:
```bash
npm run db:migrate
```

---

## 🐳 Docker Setup

### Using Docker Compose

```bash
# Start all services
docker-compose up -d

# Development
docker-compose -f docker-compose.dev.yml up

# View logs
docker-compose logs -f backend
```

### Using Makefile

```bash
# Build images
make build

# Start services
make up

# View logs
make logs SERVICE=backend

# Stop services
make down
```

See [DOCKER_GUIDE.md](DOCKER_GUIDE.md) for detailed instructions.

---

## 📁 Project Structure

```
backend/
├── config/              # Configuration files
│   ├── database.js     # Database config
│   ├── api.js          # API config
│   └── index.js        # Config index
├── database/           # Database files
│   ├── db.js           # SQLite manager (legacy)
│   ├── db-factory.js   # Database factory (new)
│   ├── schema.sql      # SQLite schema
│   ├── init-postgres.sql  # PostgreSQL schema
│   └── migrations/     # Database migrations
├── routes/             # API routes
├── middleware/         # Express middleware
├── analyzers/          # Analysis modules
├── security-tests/     # Security tests
├── performance-tests/  # Performance tests
├── utils/              # Utility functions
├── scripts/            # Helper scripts
└── server.js           # Main server file
```

---

## 🔧 Configuration

### Environment Variables

See `.env.example` for all available options.

**Required:**
- `PORT` - Server port (default: 1005)
- `DATABASE_TYPE` - sqlite or postgres
- `FRONTEND_URL` - Frontend URL for CORS

**Optional:**
- `JWT_SECRET` - JWT secret key
- `RATE_LIMIT_ENABLED` - Enable rate limiting
- `ENABLE_MONITORING` - Enable monitoring
- `VPN_ENABLED` - Enable VPN features

### API Configuration

Configuration is centralized in `config/api.js`:
- CORS settings
- Rate limiting
- JWT settings
- Timeouts
- Feature flags

### Database Configuration

Configuration is in `config/database.js`:
- Database type selection
- Connection settings
- Pool configuration
- Migration settings

---

## 🗄️ Database Management

### Initialization

```bash
# Initialize database
npm run db:init

# Or using script
node scripts/init-db.js
```

### Migrations

```bash
# Run migrations
npm run db:migrate

# Or using script
node scripts/migrate.js
```

### Backup

**SQLite:**
```bash
cp database/test_results.db database/backup-$(date +%Y%m%d).db
```

**PostgreSQL:**
```bash
pg_dump -U dashboard_user security_dashboard > backup.sql
```

---

## 📡 API Endpoints

See [API_DOCUMENTATION.md](backend/API_DOCUMENTATION.md) for complete API documentation.

### Main Endpoints

- `GET /api/health` - Health check
- `GET /api/tests` - List tests
- `POST /api/run-test/:id` - Run test
- `POST /api/analyze` - Comprehensive analysis
- `GET /api/reports` - List reports
- `GET /api/monitoring/metrics` - System metrics

---

## 🧪 Testing

### Run Tests

```bash
# All tests
npm test

# Watch mode
npm run test:watch

# Coverage
npm run test:coverage

# UI mode
npm run test:ui
```

### Test Structure

```
tests/
├── api/           # API endpoint tests
├── middleware/    # Middleware tests
├── analyzers/     # Analyzer tests
└── routes/        # Route tests
```

---

## 🔒 Security

### Security Features

- ✅ Security headers (X-Frame-Options, CSP, etc.)
- ✅ CORS configuration
- ✅ Rate limiting
- ✅ Input validation
- ✅ SQL injection protection
- ✅ XSS protection
- ✅ JWT authentication

### Best Practices

1. **Change JWT_SECRET** in production
2. **Use HTTPS** in production
3. **Enable rate limiting**
4. **Regular security updates**
5. **Database backups**

---

## 📊 Monitoring

### Health Checks

```bash
# Check health
curl http://localhost:1005/api/health

# Or using script
node scripts/docker-helper.js health
```

### Logs

Logs are stored in `logs/` directory:
- `app.log` - Application logs
- `errors.log` - Error logs
- `monitoring.json` - Monitoring data

---

## 🐛 Troubleshooting

### Port Already in Use

```bash
# Find process using port
lsof -i :1005  # macOS/Linux
netstat -ano | findstr :1005  # Windows

# Kill process or change PORT in .env
```

### Database Connection Issues

**SQLite:**
- Check file permissions
- Ensure directory exists
- Check disk space

**PostgreSQL:**
- Verify credentials
- Check if service is running
- Test connection: `psql -U dashboard_user -d security_dashboard`

### Module Not Found

```bash
# Reinstall dependencies
rm -rf node_modules package-lock.json
npm install
```

---

## 🚀 Production Deployment

### Pre-Deployment Checklist

- [ ] Set `NODE_ENV=production`
- [ ] Change `JWT_SECRET`
- [ ] Configure proper CORS origins
- [ ] Set up database backups
- [ ] Enable rate limiting
- [ ] Configure logging
- [ ] Set up monitoring

### Using Docker

```bash
# Build production image
docker-compose build

# Start services
docker-compose up -d

# Check logs
docker-compose logs -f backend
```

### Using PM2

```bash
# Install PM2
npm install -g pm2

# Start application
pm2 start server.js --name security-dashboard-api

# Save configuration
pm2 save
pm2 startup
```

---

## 📚 Additional Resources

- [API Documentation](backend/API_DOCUMENTATION.md)
- [Docker Guide](DOCKER_GUIDE.md)
- [Database Schema](backend/database/schema.sql)

---

*Last Updated: December 8, 2025*

