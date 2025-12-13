# Docker Guide - Ultimate Security Testing Dashboard

Complete guide for Docker setup and deployment.

---

## 🐳 Quick Start

### Prerequisites
- Docker 20.10+
- Docker Compose 2.0+

### Start All Services

```bash
# Production
docker-compose up -d

# Development
docker-compose -f docker-compose.dev.yml up -d
```

---

## 📦 Services

### Backend Service
- **Image:** Built from `backend/Dockerfile`
- **Port:** 1005
- **Health Check:** `/api/health`

### Frontend Service
- **Image:** Built from `frontend/Dockerfile`
- **Port:** 80 (mapped to 1051)
- **Web Server:** Nginx

### PostgreSQL Service
- **Image:** postgres:16-alpine
- **Port:** 5432
- **Database:** security_dashboard

---

## 🚀 Docker Commands

### Build Images

```bash
# Build all services
docker-compose build

# Build specific service
docker-compose build backend
docker-compose build frontend

# Build without cache
docker-compose build --no-cache
```

### Start Services

```bash
# Start in background
docker-compose up -d

# Start with logs
docker-compose up

# Start specific service
docker-compose up backend
```

### Stop Services

```bash
# Stop all services
docker-compose down

# Stop and remove volumes
docker-compose down -v

# Stop specific service
docker-compose stop backend
```

### View Logs

```bash
# All services
docker-compose logs -f

# Specific service
docker-compose logs -f backend

# Last 100 lines
docker-compose logs --tail=100 backend
```

### Execute Commands

```bash
# Run command in container
docker-compose exec backend npm run test

# Access shell
docker-compose exec backend sh

# Run one-off command
docker-compose run backend node -v
```

---

## 🔧 Configuration

### Environment Variables

Create `.env` file in project root:

```env
# Database
DATABASE_TYPE=postgres
POSTGRES_HOST=postgres
POSTGRES_PORT=5432
POSTGRES_DB=security_dashboard
POSTGRES_USER=dashboard_user
POSTGRES_PASSWORD=secure_password

# API
PORT=1005
FRONTEND_URL=http://localhost:1051
JWT_SECRET=your-secret-key-min-32-chars

# Features
ENABLE_MONITORING=true
ENABLE_COMPARISON=true
```

### Volume Mounts

Data is persisted in Docker volumes:
- `postgres_data` - PostgreSQL data
- `./backend/database` - SQLite database (if used)
- `./backend/reports` - Test reports
- `./backend/logs` - Application logs

---

## 🗄️ Database Setup

### SQLite (Default)

No additional setup needed. Database file is created automatically.

### PostgreSQL

1. Set `DATABASE_TYPE=postgres` in `.env`
2. Configure PostgreSQL credentials
3. Start services: `docker-compose up -d`
4. Database is initialized automatically

### Database Migrations

Migrations run automatically on startup for PostgreSQL.

---

## 🧪 Development

### Development Mode

```bash
# Start development environment
docker-compose -f docker-compose.dev.yml up

# With hot reload
docker-compose -f docker-compose.dev.yml up --build
```

### Access Services

- **Frontend:** http://localhost:1051
- **Backend API:** http://localhost:1005
- **PostgreSQL:** localhost:5432

---

## 🔍 Troubleshooting

### Container Won't Start

```bash
# Check logs
docker-compose logs backend

# Check container status
docker-compose ps

# Restart service
docker-compose restart backend
```

### Database Connection Issues

```bash
# Check PostgreSQL logs
docker-compose logs postgres

# Test connection
docker-compose exec backend node -e "require('./config/database')"
```

### Port Already in Use

```bash
# Change ports in docker-compose.yml
ports:
  - "1006:1005"  # Use different host port
```

### Permission Issues

```bash
# Fix permissions
sudo chown -R $USER:$USER ./backend/database
sudo chown -R $USER:$USER ./backend/logs
```

---

## 📊 Monitoring

### Container Health

```bash
# Check health status
docker-compose ps

# Health check details
docker inspect security-dashboard-backend | grep Health
```

### Resource Usage

```bash
# Container stats
docker stats

# Specific container
docker stats security-dashboard-backend
```

---

## 🔒 Security

### Best Practices

1. **Use Secrets Management**
   ```bash
   # Use Docker secrets or environment files
   docker-compose --env-file .env.production up
   ```

2. **Non-Root User**
   - Backend runs as non-root user
   - Frontend uses Nginx (non-root)

3. **Network Isolation**
   - Services on internal network
   - Only necessary ports exposed

4. **Image Security**
   ```bash
   # Scan images
   docker scan security-dashboard-backend
   ```

---

## 🚢 Production Deployment

### Build for Production

```bash
# Build production images
docker-compose -f docker-compose.yml build

# Tag for registry
docker tag security-dashboard-backend:latest your-registry/backend:v2.0.0
docker tag security-dashboard-frontend:latest your-registry/frontend:v2.0.0

# Push to registry
docker push your-registry/backend:v2.0.0
docker push your-registry/frontend:v2.0.0
```

### Production Environment

1. Set `NODE_ENV=production`
2. Use strong `JWT_SECRET`
3. Configure proper CORS origins
4. Enable SSL/TLS
5. Set up backups

### Backup Database

```bash
# PostgreSQL backup
docker-compose exec postgres pg_dump -U dashboard_user security_dashboard > backup.sql

# SQLite backup
docker-compose exec backend cp /app/database/test_results.db /app/database/backup.db
```

---

## 📝 Dockerfile Details

### Backend Dockerfile

- **Multi-stage build** for optimization
- **Non-root user** for security
- **Health checks** for monitoring
- **Minimal dependencies** for smaller image

### Frontend Dockerfile

- **Multi-stage build** with Nginx
- **Optimized assets** for production
- **SPA routing** configuration
- **Security headers** included

---

## 🔄 Updates

### Update Services

```bash
# Pull latest images
docker-compose pull

# Rebuild and restart
docker-compose up -d --build
```

### Database Migrations

Migrations run automatically. To run manually:

```bash
docker-compose exec backend node scripts/migrate.js
```

---

## 📚 Additional Resources

- [Docker Documentation](https://docs.docker.com/)
- [Docker Compose Documentation](https://docs.docker.com/compose/)
- [PostgreSQL Docker](https://hub.docker.com/_/postgres)

---

*Last Updated: December 8, 2025*
