# Ultimate Security Testing Dashboard - Setup Script (PowerShell)
# Complete project setup for Windows

$ErrorActionPreference = "Stop"

Write-Host "🚀 Ultimate Security Testing Dashboard - Setup Script" -ForegroundColor Cyan
Write-Host "==================================================" -ForegroundColor Cyan
Write-Host ""

# Check if Node.js is installed
try {
    $nodeVersion = node -v
    Write-Host "✅ Node.js $nodeVersion found" -ForegroundColor Green
    
    $nodeMajorVersion = [int]($nodeVersion -replace 'v(\d+)\..*', '$1')
    if ($nodeMajorVersion -lt 18) {
        Write-Host "❌ Node.js version must be 18 or higher. Current: $nodeVersion" -ForegroundColor Red
        exit 1
    }
} catch {
    Write-Host "❌ Node.js is not installed. Please install Node.js 18+ first." -ForegroundColor Red
    exit 1
}

# Check if Docker is installed (optional)
try {
    $dockerVersion = docker --version
    Write-Host "✅ Docker found" -ForegroundColor Green
    $dockerAvailable = $true
} catch {
    Write-Host "⚠️ Docker not found (optional for containerized deployment)" -ForegroundColor Yellow
    $dockerAvailable = $false
}

Write-Host ""
Write-Host "📦 Installing dependencies..." -ForegroundColor Blue
Write-Host ""

# Backend dependencies
Write-Host "Installing backend dependencies..." -ForegroundColor Blue
Set-Location backend
if (-not (Test-Path "node_modules")) {
    npm install
    Write-Host "✅ Backend dependencies installed" -ForegroundColor Green
} else {
    Write-Host "⚠️ Backend node_modules exists, skipping..." -ForegroundColor Yellow
}
Set-Location ..

# Frontend dependencies
Write-Host "Installing frontend dependencies..." -ForegroundColor Blue
Set-Location frontend
if (-not (Test-Path "node_modules")) {
    npm install
    Write-Host "✅ Frontend dependencies installed" -ForegroundColor Green
} else {
    Write-Host "⚠️ Frontend node_modules exists, skipping..." -ForegroundColor Yellow
}
Set-Location ..

Write-Host ""
Write-Host "🗄️ Setting up database..." -ForegroundColor Blue
Write-Host ""

# Initialize database
Set-Location backend
Write-Host "Initializing database..." -ForegroundColor Blue
npm run db:init
Write-Host "✅ Database initialized" -ForegroundColor Green

# Create admin user
Write-Host ""
Write-Host "👤 Creating admin user..." -ForegroundColor Blue
Write-Host "You can skip this and run 'npm run db:create-admin' later" -ForegroundColor Yellow
$createAdmin = Read-Host "Create admin user now? (y/n)"

if ($createAdmin -eq "y" -or $createAdmin -eq "Y") {
    npm run db:create-admin
} else {
    Write-Host "⚠️ Skipping admin user creation" -ForegroundColor Yellow
    Write-Host "Run 'cd backend && npm run db:create-admin' later" -ForegroundColor Yellow
}

Set-Location ..

Write-Host ""
Write-Host "📝 Setting up environment files..." -ForegroundColor Blue

# Backend .env
if (-not (Test-Path "backend\.env")) {
    if (Test-Path "backend\.env.example") {
        Copy-Item "backend\.env.example" "backend\.env"
        Write-Host "✅ Created backend/.env from .env.example" -ForegroundColor Green
        Write-Host "⚠️ Please edit backend/.env with your configuration" -ForegroundColor Yellow
    } else {
        Write-Host "⚠️ backend/.env.example not found" -ForegroundColor Yellow
    }
} else {
    Write-Host "⚠️ backend/.env already exists" -ForegroundColor Yellow
}

# Frontend .env
if (-not (Test-Path "frontend\.env")) {
    if (Test-Path "frontend\.env.example") {
        Copy-Item "frontend\.env.example" "frontend\.env"
        Write-Host "✅ Created frontend/.env from .env.example" -ForegroundColor Green
        Write-Host "⚠️ Please edit frontend/.env with your configuration" -ForegroundColor Yellow
    } else {
        Write-Host "⚠️ frontend/.env.example not found" -ForegroundColor Yellow
    }
} else {
    Write-Host "⚠️ frontend/.env already exists" -ForegroundColor Yellow
}

Write-Host ""
Write-Host "✅ Setup complete!" -ForegroundColor Green
Write-Host ""
Write-Host "📚 Next steps:" -ForegroundColor Blue
Write-Host ""
Write-Host "1. Configure environment variables:"
Write-Host "   - Edit backend/.env"
Write-Host "   - Edit frontend/.env"
Write-Host ""
Write-Host "2. Start development servers:"
Write-Host "   Backend:  cd backend && npm run dev"
Write-Host "   Frontend: cd frontend && npm run dev"
Write-Host ""
if ($dockerAvailable) {
    Write-Host "3. Or use Docker:"
    Write-Host "   docker-compose up -d"
    Write-Host "   or"
    Write-Host "   make up"
}
Write-Host ""
Write-Host "4. Access the application:"
Write-Host "   Frontend: http://localhost:1051"
Write-Host "   Backend:  http://localhost:4005"
Write-Host ""
Write-Host "🎉 Happy coding!" -ForegroundColor Green

