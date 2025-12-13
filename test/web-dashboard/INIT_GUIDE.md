# 🚀 Quick Initialization Guide

**Ultimate Security Testing Dashboard v2.0**

---

## ⚡ Quick Start

### Windows (PowerShell)

```powershell
.\scripts\init-all.ps1
```

أو:

```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\init-all.ps1
```

### Linux/Mac (Bash)

```bash
chmod +x scripts/init-all.sh
./scripts/init-all.sh
```

---

## 📋 What the Script Does

1. ✅ **Checks Prerequisites**
   - Node.js 18+
   - npm

2. ✅ **Initializes Database**
   - Creates SQLite database
   - Sets up schema
   - Creates user tables

3. ✅ **Installs Dependencies**
   - Backend dependencies
   - Frontend dependencies

4. ✅ **Starts Services**
   - Backend server (port 1005)
   - Frontend server (port 1051)

---

## 🎯 Manual Steps

If you prefer to do it manually:

### 1. Initialize Database

```bash
cd backend
npm install
npm run db:init
npm run db:create-admin  # Optional: Create admin user
```

### 2. Start Backend

```bash
cd backend
npm run dev
```

Backend runs on: `http://localhost:1005`

### 3. Start Frontend

```bash
cd frontend
npm install
npm run dev
```

Frontend runs on: `http://localhost:1051`

---

## 📊 Services URLs

- **Frontend**: http://localhost:1051
- **Backend API**: http://localhost:1005
- **Health Check**: http://localhost:1005/api/health

---

## 🔐 Create Admin User

After initialization, create an admin user:

```bash
cd backend
npm run db:create-admin
```

Follow the prompts:
- Email: `admin@example.com`
- Name: `Admin User`
- Password: Must meet requirements:
  - At least 8 characters
  - At least one lowercase letter
  - At least one uppercase letter
  - At least one number
  - At least one special character

---

## 🛑 Stop Services

### Windows

Close the PowerShell windows where the servers are running.

Or find and kill the processes:

```powershell
# Find Node processes
Get-Process node

# Kill specific process
Stop-Process -Id <PID>
```

### Linux/Mac

```bash
# If using the script, it saves PIDs
kill $(cat /tmp/backend.pid) $(cat /tmp/frontend.pid)

# Or find and kill manually
pkill -f "node.*server.js"  # Backend
pkill -f "vite.*dev"         # Frontend
```

---

## 🐛 Troubleshooting

### Port Already in Use

**Backend (1005):**
```bash
# Windows
netstat -ano | findstr :1005
taskkill /PID <PID> /F

# Linux/Mac
lsof -ti:1005 | xargs kill
```

**Frontend (1051):**
```bash
# Windows
netstat -ano | findstr :1051
taskkill /PID <PID> /F

# Linux/Mac
lsof -ti:1051 | xargs kill
```

### Database Errors

```bash
cd backend
# Remove old database
rm database/test_results.db
# Reinitialize
npm run db:init
```

### Dependencies Issues

```bash
# Backend
cd backend
rm -rf node_modules package-lock.json
npm install

# Frontend
cd frontend
rm -rf node_modules package-lock.json
npm install
```

---

## 📝 Notes

- The initialization script creates separate PowerShell/terminal windows for each service
- Close those windows to stop the servers
- Database is SQLite by default (file: `backend/database/test_results.db`)
- For production, configure PostgreSQL in `.env`

---

## ✅ Verification

After starting, verify services are running:

```bash
# Check backend
curl http://localhost:1005/api/health

# Check frontend
curl http://localhost:1051
```

Both should return HTTP 200.

---

**Last Updated:** December 8, 2025

