#!/bin/bash

# Ultimate Security Testing Dashboard - Setup Script
# Complete project setup for development and production

set -e

echo "🚀 Ultimate Security Testing Dashboard - Setup Script"
echo "=================================================="
echo ""

# Colors
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo -e "${RED}❌ Node.js is not installed. Please install Node.js 18+ first.${NC}"
    exit 1
fi

NODE_VERSION=$(node -v | cut -d'v' -f2 | cut -d'.' -f1)
if [ "$NODE_VERSION" -lt 18 ]; then
    echo -e "${RED}❌ Node.js version must be 18 or higher. Current: $(node -v)${NC}"
    exit 1
fi

echo -e "${GREEN}✅ Node.js $(node -v) found${NC}"

# Check if Docker is installed (optional)
if command -v docker &> /dev/null; then
    echo -e "${GREEN}✅ Docker $(docker --version | cut -d' ' -f3 | cut -d',' -f1) found${NC}"
    DOCKER_AVAILABLE=true
else
    echo -e "${YELLOW}⚠️ Docker not found (optional for containerized deployment)${NC}"
    DOCKER_AVAILABLE=false
fi

echo ""
echo -e "${BLUE}📦 Installing dependencies...${NC}"
echo ""

# Backend dependencies
echo -e "${BLUE}Installing backend dependencies...${NC}"
cd backend
if [ ! -d "node_modules" ]; then
    npm install
    echo -e "${GREEN}✅ Backend dependencies installed${NC}"
else
    echo -e "${YELLOW}⚠️ Backend node_modules exists, skipping...${NC}"
fi
cd ..

# Frontend dependencies
echo -e "${BLUE}Installing frontend dependencies...${NC}"
cd frontend
if [ ! -d "node_modules" ]; then
    npm install
    echo -e "${GREEN}✅ Frontend dependencies installed${NC}"
else
    echo -e "${YELLOW}⚠️ Frontend node_modules exists, skipping...${NC}"
fi
cd ..

echo ""
echo -e "${BLUE}🗄️ Setting up database...${NC}"
echo ""

# Initialize database
cd backend
echo -e "${BLUE}Initializing database...${NC}"
npm run db:init
echo -e "${GREEN}✅ Database initialized${NC}"

# Create admin user
echo ""
echo -e "${BLUE}👤 Creating admin user...${NC}"
echo -e "${YELLOW}You can skip this and run 'npm run db:create-admin' later${NC}"
read -p "Create admin user now? (y/n): " CREATE_ADMIN

if [ "$CREATE_ADMIN" = "y" ] || [ "$CREATE_ADMIN" = "Y" ]; then
    npm run db:create-admin
else
    echo -e "${YELLOW}⚠️ Skipping admin user creation${NC}"
    echo -e "${YELLOW}Run 'cd backend && npm run db:create-admin' later${NC}"
fi

cd ..

echo ""
echo -e "${BLUE}📝 Setting up environment files...${NC}"

# Backend .env
if [ ! -f "backend/.env" ]; then
    if [ -f "backend/.env.example" ]; then
        cp backend/.env.example backend/.env
        echo -e "${GREEN}✅ Created backend/.env from .env.example${NC}"
        echo -e "${YELLOW}⚠️ Please edit backend/.env with your configuration${NC}"
    else
        echo -e "${YELLOW}⚠️ backend/.env.example not found${NC}"
    fi
else
    echo -e "${YELLOW}⚠️ backend/.env already exists${NC}"
fi

# Frontend .env
if [ ! -f "frontend/.env" ]; then
    if [ -f "frontend/.env.example" ]; then
        cp frontend/.env.example frontend/.env
        echo -e "${GREEN}✅ Created frontend/.env from .env.example${NC}"
        echo -e "${YELLOW}⚠️ Please edit frontend/.env with your configuration${NC}"
    else
        echo -e "${YELLOW}⚠️ frontend/.env.example not found${NC}"
    fi
else
    echo -e "${YELLOW}⚠️ frontend/.env already exists${NC}"
fi

echo ""
echo -e "${GREEN}✅ Setup complete!${NC}"
echo ""
echo -e "${BLUE}📚 Next steps:${NC}"
echo ""
echo "1. Configure environment variables:"
echo "   - Edit backend/.env"
echo "   - Edit frontend/.env"
echo ""
echo "2. Start development servers:"
echo "   Backend:  cd backend && npm run dev"
echo "   Frontend: cd frontend && npm run dev"
echo ""
echo "3. Or use Docker:"
if [ "$DOCKER_AVAILABLE" = true ]; then
    echo "   docker-compose up -d"
    echo "   or"
    echo "   make up"
else
    echo "   (Docker not available)"
fi
echo ""
echo "4. Access the application:"
echo "   Frontend: http://localhost:1051"
echo "   Backend:  http://localhost:4005"
echo ""
echo -e "${GREEN}🎉 Happy coding!${NC}"

