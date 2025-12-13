#!/bin/bash

# Ultimate Security Testing Dashboard - Complete Initialization Script
# This script initializes database, starts backend, and frontend

echo ""
echo "╔═══════════════════════════════════════════════════════════╗"
echo "║                                                               ║"
echo "║   Ultimate Security Testing Dashboard v2.0                   ║"
echo "║   Complete Initialization Script                             ║"
echo "║                                                               ║"
echo "╚═══════════════════════════════════════════════════════════╝"
echo ""

# Colors
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
CYAN='\033[0;36m'
NC='\033[0m' # No Color

# Get project root
PROJECT_ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
BACKEND_DIR="$PROJECT_ROOT/backend"
FRONTEND_DIR="$PROJECT_ROOT/frontend"

# Check Node.js
echo -e "${YELLOW}▶ Checking Node.js installation...${NC}"
if ! command -v node &> /dev/null; then
    echo -e "${RED}❌ Node.js is not installed. Please install Node.js 18+ first.${NC}"
    exit 1
fi
NODE_VERSION=$(node --version)
echo -e "${GREEN}✅ Node.js $NODE_VERSION found${NC}"

# Check npm
echo -e "${YELLOW}▶ Checking npm installation...${NC}"
if ! command -v npm &> /dev/null; then
    echo -e "${RED}❌ npm is not installed.${NC}"
    exit 1
fi
NPM_VERSION=$(npm --version)
echo -e "${GREEN}✅ npm $NPM_VERSION found${NC}"

# ============================================================================
# STEP 1: Initialize Database
# ============================================================================
echo -e "\n${YELLOW}▶ Step 1: Initializing Database...${NC}"

cd "$BACKEND_DIR"

# Check if node_modules exists
if [ ! -d "node_modules" ]; then
    echo -e "${CYAN}ℹ️  Installing backend dependencies...${NC}"
    npm install
    if [ $? -ne 0 ]; then
        echo -e "${RED}❌ Failed to install backend dependencies${NC}"
        exit 1
    fi
    echo -e "${GREEN}✅ Backend dependencies installed${NC}"
fi

# Initialize database
echo -e "${CYAN}ℹ️  Running database initialization...${NC}"
npm run db:init
if [ $? -ne 0 ]; then
    echo -e "${RED}❌ Database initialization failed${NC}"
    exit 1
fi
echo -e "${GREEN}✅ Database initialized successfully${NC}"

# Create admin user (optional, won't fail if user exists)
echo -e "${CYAN}ℹ️  Creating admin user...${NC}"
npm run db:create-admin 2>&1 > /dev/null
echo -e "${GREEN}✅ Admin user setup completed${NC}"

# ============================================================================
# STEP 2: Install Frontend Dependencies
# ============================================================================
echo -e "\n${YELLOW}▶ Step 2: Installing Frontend Dependencies...${NC}"

cd "$FRONTEND_DIR"

# Check if node_modules exists
if [ ! -d "node_modules" ]; then
    echo -e "${CYAN}ℹ️  Installing frontend dependencies...${NC}"
    npm install
    if [ $? -ne 0 ]; then
        echo -e "${RED}❌ Failed to install frontend dependencies${NC}"
        exit 1
    fi
    echo -e "${GREEN}✅ Frontend dependencies installed${NC}"
else
    echo -e "${GREEN}✅ Frontend dependencies already installed${NC}"
fi

# ============================================================================
# STEP 3: Start Backend Server
# ============================================================================
echo -e "\n${YELLOW}▶ Step 3: Starting Backend Server...${NC}"

cd "$BACKEND_DIR"

# Check if backend is already running
if curl -s http://localhost:6001/api/health > /dev/null 2>&1; then
    echo -e "${CYAN}ℹ️  Backend server is already running on port 6001${NC}"
else
    echo -e "${CYAN}ℹ️  Starting backend server in background...${NC}"
    npm run dev > /tmp/backend.log 2>&1 &
    BACKEND_PID=$!
    echo $BACKEND_PID > /tmp/backend.pid
    echo -e "${GREEN}✅ Backend server starting on http://localhost:6001${NC}"
    
    # Wait for backend to be ready
    echo -e "${CYAN}ℹ️  Waiting for backend to be ready...${NC}"
    MAX_ATTEMPTS=30
    ATTEMPT=0
    READY=false
    
    while [ $ATTEMPT -lt $MAX_ATTEMPTS ] && [ "$READY" = false ]; do
        sleep 2
        if curl -s http://localhost:6001/api/health > /dev/null 2>&1; then
            READY=true
            echo -e "${GREEN}✅ Backend server is ready!${NC}"
        else
            ATTEMPT=$((ATTEMPT + 1))
            echo -n "."
        fi
    done
    
    if [ "$READY" = false ]; then
        echo -e "${RED}❌ Backend server did not start in time. Please check manually.${NC}"
    fi
fi

# ============================================================================
# STEP 4: Start Frontend Server
# ============================================================================
echo -e "\n${YELLOW}▶ Step 4: Starting Frontend Server...${NC}"

cd "$FRONTEND_DIR"

# Check if frontend is already running
if curl -s http://localhost:6501 > /dev/null 2>&1; then
    echo -e "${CYAN}ℹ️  Frontend server is already running on port 6501${NC}"
else
    echo -e "${CYAN}ℹ️  Starting frontend server in background...${NC}"
    npm run dev > /tmp/frontend.log 2>&1 &
    FRONTEND_PID=$!
    echo $FRONTEND_PID > /tmp/frontend.pid
    echo -e "${GREEN}✅ Frontend server starting on http://localhost:6501${NC}"
    
    # Wait for frontend to be ready
    echo -e "${CYAN}ℹ️  Waiting for frontend to be ready...${NC}"
    MAX_ATTEMPTS=30
    ATTEMPT=0
    READY=false
    
    while [ $ATTEMPT -lt $MAX_ATTEMPTS ] && [ "$READY" = false ]; do
        sleep 2
        if curl -s http://localhost:6501 > /dev/null 2>&1; then
            READY=true
            echo -e "${GREEN}✅ Frontend server is ready!${NC}"
        else
            ATTEMPT=$((ATTEMPT + 1))
            echo -n "."
        fi
    done
    
    if [ "$READY" = false ]; then
        echo -e "${RED}❌ Frontend server did not start in time. Please check manually.${NC}"
    fi
fi

# ============================================================================
# SUMMARY
# ============================================================================
echo ""
echo "╔═══════════════════════════════════════════════════════════╗"
echo "║                                                               ║"
echo "║   ✅ Initialization Complete!                                 ║"
echo "║                                                               ║"
echo "╚═══════════════════════════════════════════════════════════╝"
echo ""

echo -e "${YELLOW}📊 Services Status:${NC}"
echo -e "   ${CYAN}Backend:  http://localhost:6001${NC}"
echo -e "   ${CYAN}Frontend: http://localhost:6501${NC}"
echo -e "   ${CYAN}API Docs: http://localhost:6001/api/health${NC}"

echo ""
echo -e "${YELLOW}🎯 Next Steps:${NC}"
echo -e "   1. Open http://localhost:6501 in your browser"
echo -e "   2. Login with admin credentials (if created)"
echo -e "   3. Start testing security features!"

echo ""
echo -e "${YELLOW}💡 Tips:${NC}"
echo -e "   - Backend logs: tail -f /tmp/backend.log"
echo -e "   - Frontend logs: tail -f /tmp/frontend.log"
echo -e "   - Stop servers: kill \$(cat /tmp/backend.pid) \$(cat /tmp/frontend.pid)"
echo ""

