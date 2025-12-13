# Ultimate Security Testing Dashboard - Complete Initialization Script
# This script initializes database, starts backend, and frontend

Write-Host "`n╔═══════════════════════════════════════════════════════════╗" -ForegroundColor Cyan
Write-Host "║                                                               ║" -ForegroundColor Cyan
Write-Host "║   Ultimate Security Testing Dashboard v2.0                   ║" -ForegroundColor Cyan
Write-Host "║   Complete Initialization Script                             ║" -ForegroundColor Cyan
Write-Host "║                                                               ║" -ForegroundColor Cyan
Write-Host "╚═══════════════════════════════════════════════════════════╝`n" -ForegroundColor Cyan

$ErrorActionPreference = "Stop"

# Colors
function Write-Step { param($msg) Write-Host "`n▶ $msg" -ForegroundColor Yellow }
function Write-Success { param($msg) Write-Host "✅ $msg" -ForegroundColor Green }
function Write-Error { param($msg) Write-Host "❌ $msg" -ForegroundColor Red }
function Write-Info { param($msg) Write-Host "ℹ️  $msg" -ForegroundColor Cyan }

# Check Node.js
Write-Step "Checking Node.js installation..."
try {
    $nodeVersion = node --version
    Write-Success "Node.js $nodeVersion found"
} catch {
    Write-Error "Node.js is not installed. Please install Node.js 18+ first."
    exit 1
}

# Check npm
Write-Step "Checking npm installation..."
try {
    $npmVersion = npm --version
    Write-Success "npm $npmVersion found"
} catch {
    Write-Error "npm is not installed."
    exit 1
}

# Get project root
$projectRoot = Split-Path -Parent $PSScriptRoot
$backendDir = Join-Path $projectRoot "backend"
$frontendDir = Join-Path $projectRoot "frontend"

# ============================================================================
# STEP 1: Initialize Database
# ============================================================================
Write-Step "Step 1: Initializing Database..."

Set-Location $backendDir

# Check if node_modules exists
if (-not (Test-Path "node_modules")) {
    Write-Info "Installing backend dependencies..."
    npm install
    if ($LASTEXITCODE -ne 0) {
        Write-Error "Failed to install backend dependencies"
        exit 1
    }
    Write-Success "Backend dependencies installed"
}

# Initialize database
Write-Info "Running database initialization..."
npm run db:init
if ($LASTEXITCODE -ne 0) {
    Write-Error "Database initialization failed"
    exit 1
}
Write-Success "Database initialized successfully"

# Create admin user (optional, skip if interactive)
Write-Info "Admin user creation skipped (run 'npm run db:create-admin' manually if needed)"
Write-Success "Database setup completed"

# ============================================================================
# STEP 2: Install Frontend Dependencies
# ============================================================================
Write-Step "Step 2: Installing Frontend Dependencies..."

Set-Location $frontendDir

# Check if node_modules exists
if (-not (Test-Path "node_modules")) {
    Write-Info "Installing frontend dependencies..."
    npm install
    if ($LASTEXITCODE -ne 0) {
        Write-Error "Failed to install frontend dependencies"
        exit 1
    }
    Write-Success "Frontend dependencies installed"
} else {
    Write-Success "Frontend dependencies already installed"
}

# ============================================================================
# STEP 3: Start Backend Server
# ============================================================================
Write-Step "Step 3: Starting Backend Server..."

Set-Location $backendDir

# Check if backend is already running
$backendRunning = $false
try {
    $response = Invoke-WebRequest -Uri "http://localhost:6001/api/health" -TimeoutSec 2 -ErrorAction SilentlyContinue
    if ($response.StatusCode -eq 200) {
        $backendRunning = $true
        Write-Info "Backend server is already running on port 6001"
    }
} catch {
    # Backend is not running, which is fine
}

if (-not $backendRunning) {
    Write-Info "Starting backend server in background..."
    Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$backendDir'; npm run dev" -WindowStyle Minimized
    Write-Success "Backend server starting on http://localhost:6001"
    
    # Wait for backend to be ready
    Write-Info "Waiting for backend to be ready..."
    $maxAttempts = 30
    $attempt = 0
    $ready = $false
    
    while ($attempt -lt $maxAttempts -and -not $ready) {
        Start-Sleep -Seconds 2
        try {
            $response = Invoke-WebRequest -Uri "http://localhost:6001/api/health" -TimeoutSec 2 -ErrorAction SilentlyContinue
            if ($response.StatusCode -eq 200) {
                $ready = $true
                Write-Success "Backend server is ready!"
            }
        } catch {
            $attempt++
            Write-Host "." -NoNewline -ForegroundColor Gray
        }
    }
    
    if (-not $ready) {
        Write-Error "Backend server did not start in time. Please check manually."
    }
} else {
    Write-Success "Backend server is already running"
}

# ============================================================================
# STEP 4: Start Frontend Server
# ============================================================================
Write-Step "Step 4: Starting Frontend Server..."

Set-Location $frontendDir

# Check if frontend is already running
$frontendRunning = $false
try {
    $response = Invoke-WebRequest -Uri "http://localhost:6501" -TimeoutSec 2 -ErrorAction SilentlyContinue
    if ($response.StatusCode -eq 200) {
        $frontendRunning = $true
        Write-Info "Frontend server is already running on port 6501"
    }
} catch {
    # Frontend is not running, which is fine
}

if (-not $frontendRunning) {
    Write-Info "Starting frontend server in background..."
    Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$frontendDir'; npm run dev" -WindowStyle Minimized
    Write-Success "Frontend server starting on http://localhost:6501"
    
    # Wait for frontend to be ready
    Write-Info "Waiting for frontend to be ready..."
    $maxAttempts = 30
    $attempt = 0
    $ready = $false
    
    while ($attempt -lt $maxAttempts -and -not $ready) {
        Start-Sleep -Seconds 2
        try {
            $response = Invoke-WebRequest -Uri "http://localhost:6501" -TimeoutSec 2 -ErrorAction SilentlyContinue
            if ($response.StatusCode -eq 200) {
                $ready = $true
                Write-Success "Frontend server is ready!"
            }
        } catch {
            $attempt++
            Write-Host "." -NoNewline -ForegroundColor Gray
        }
    }
    
    if (-not $ready) {
        Write-Error "Frontend server did not start in time. Please check manually."
    }
} else {
    Write-Success "Frontend server is already running"
}

# ============================================================================
# SUMMARY
# ============================================================================
Write-Host "`n╔═══════════════════════════════════════════════════════════╗" -ForegroundColor Green
Write-Host "║                                                               ║" -ForegroundColor Green
Write-Host "║   ✅ Initialization Complete!                                 ║" -ForegroundColor Green
Write-Host "║                                                               ║" -ForegroundColor Green
Write-Host "╚═══════════════════════════════════════════════════════════╝`n" -ForegroundColor Green

Write-Host "📊 Services Status:" -ForegroundColor Yellow
Write-Host "   Backend:  http://localhost:6001" -ForegroundColor Cyan
Write-Host "   Frontend: http://localhost:6501" -ForegroundColor Cyan
Write-Host "   API Docs: http://localhost:6001/api/health" -ForegroundColor Cyan

Write-Host "`n🎯 Next Steps:" -ForegroundColor Yellow
Write-Host "   1. Open http://localhost:6501 in your browser" -ForegroundColor White
Write-Host "   2. Login with admin credentials (if created)" -ForegroundColor White
Write-Host "   3. Start testing security features!" -ForegroundColor White

Write-Host "`n💡 Tips:" -ForegroundColor Yellow
Write-Host "   - Backend and Frontend are running in separate windows" -ForegroundColor Gray
Write-Host "   - Close those windows to stop the servers" -ForegroundColor Gray
Write-Host "   - Check logs in the PowerShell windows for debugging" -ForegroundColor Gray

Write-Host "`n"

