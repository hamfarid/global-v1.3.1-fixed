# 🚀 Setup and Test Script
# Version: 1.0
# Date: 2025-11-20

Write-Host "╔══════════════════════════════════════════════════════════════╗" -ForegroundColor Magenta
Write-Host "║                                                              ║" -ForegroundColor Magenta
Write-Host "║          🚀 Ultimate Security Testing Dashboard              ║" -ForegroundColor Magenta
Write-Host "║              Setup and Test Automation                       ║" -ForegroundColor Magenta
Write-Host "║                                                              ║" -ForegroundColor Magenta
Write-Host "╚══════════════════════════════════════════════════════════════╝" -ForegroundColor Magenta

# Step 1: Install sqlite3 in backend
Write-Host "`n📦 Step 1: Installing sqlite3 in backend..." -ForegroundColor Cyan
Set-Location backend
npm install sqlite3 --save
if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ Failed to install sqlite3" -ForegroundColor Red
    exit 1
}
Write-Host "✅ sqlite3 installed successfully" -ForegroundColor Green

# Step 2: Initialize database
Write-Host "`n🗄️  Step 2: Initializing database..." -ForegroundColor Cyan
node database/init-db.js
if ($LASTEXITCODE -ne 0) {
    Write-Host "❌ Failed to initialize database" -ForegroundColor Red
    exit 1
}
Write-Host "✅ Database initialized successfully" -ForegroundColor Green

# Step 3: Check services
Write-Host "`n🔍 Step 3: Checking services..." -ForegroundColor Cyan

Write-Host "   Backend:  " -NoNewline -ForegroundColor White
try {
    $response = Invoke-WebRequest -Uri "http://localhost:4005/api/tests" -UseBasicParsing -TimeoutSec 3 -ErrorAction Stop
    Write-Host "✅ Running (Status: $($response.StatusCode))" -ForegroundColor Green
    $backendRunning = $true
} catch {
    Write-Host "❌ Not accessible" -ForegroundColor Red
    Write-Host "      Run: docker-compose up -d backend" -ForegroundColor Yellow
    $backendRunning = $false
}

Write-Host "   Frontend: " -NoNewline -ForegroundColor White
try {
    $response = Invoke-WebRequest -Uri "http://localhost:4505" -UseBasicParsing -TimeoutSec 3 -ErrorAction Stop
    Write-Host "✅ Running (Status: $($response.StatusCode))" -ForegroundColor Green
    $frontendRunning = $true
} catch {
    Write-Host "❌ Not accessible" -ForegroundColor Red
    Write-Host "      Run: docker-compose up -d frontend" -ForegroundColor Yellow
    $frontendRunning = $false
}

# Step 4: Run tests if services are running
if ($backendRunning -and $frontendRunning) {
    Write-Host "`n🧪 Step 4: Running tests..." -ForegroundColor Cyan
    Set-Location ../testing
    
    Write-Host "`n📊 Running Backend Tests..." -ForegroundColor Yellow
    node backend-tests.js
    
    Write-Host "`n📊 Running Frontend Tests..." -ForegroundColor Yellow
    node frontend-tests.js
    
    Write-Host "`n📊 Running All Tests..." -ForegroundColor Yellow
    node run-all-tests.js
    
} else {
    Write-Host "`n⚠️  Services not running. Start them first:" -ForegroundColor Yellow
    Write-Host "   cd .." -ForegroundColor White
    Write-Host "   docker-compose up -d" -ForegroundColor White
    Write-Host "`nThen run tests manually:" -ForegroundColor Yellow
    Write-Host "   cd testing" -ForegroundColor White
    Write-Host "   node run-all-tests.js" -ForegroundColor White
}

# Step 5: Show summary
Write-Host "`n╔══════════════════════════════════════════════════════════════╗" -ForegroundColor Cyan
Write-Host "║                                                              ║" -ForegroundColor Cyan
Write-Host "║                    📋 Setup Complete                         ║" -ForegroundColor Cyan
Write-Host "║                                                              ║" -ForegroundColor Cyan
Write-Host "╚══════════════════════════════════════════════════════════════╝" -ForegroundColor Cyan

Write-Host "`n✅ What was done:" -ForegroundColor Green
Write-Host "   - sqlite3 installed in backend" -ForegroundColor White
Write-Host "   - Database initialized" -ForegroundColor White
Write-Host "   - Services checked" -ForegroundColor White

Write-Host "`n📚 Documentation:" -ForegroundColor Cyan
Write-Host "   README_TESTING.md              - Quick start guide" -ForegroundColor White
Write-Host "   TESTING_GUIDE.md               - Complete testing guide" -ForegroundColor White
Write-Host "   TASK_LIST_COMPREHENSIVE.md     - Task list (20 tasks)" -ForegroundColor White
Write-Host "   IMPLEMENTATION_SUMMARY.md      - Implementation details" -ForegroundColor White

Write-Host "`n📊 Database Location:" -ForegroundColor Cyan
Write-Host "   backend/database/test_results.db" -ForegroundColor White

Write-Host "`n🔍 Query Database:" -ForegroundColor Cyan
Write-Host "   sqlite3 backend/database/test_results.db" -ForegroundColor White
Write-Host "   SELECT * FROM recent_test_runs LIMIT 10;" -ForegroundColor White

Write-Host "`n🧪 Run Tests:" -ForegroundColor Cyan
Write-Host "   cd testing" -ForegroundColor White
Write-Host "   node run-all-tests.js" -ForegroundColor White

Write-Host "`n📄 View Reports:" -ForegroundColor Cyan
Write-Host "   testing/reports/test-report-*.md" -ForegroundColor White

Write-Host "`n🎯 Next Steps:" -ForegroundColor Yellow
Write-Host "   1. Ensure Docker services are running" -ForegroundColor White
Write-Host "   2. Run tests: cd testing && node run-all-tests.js" -ForegroundColor White
Write-Host "   3. Review report in testing/reports/" -ForegroundColor White
Write-Host "   4. Check TASK_LIST_COMPREHENSIVE.md for P1 tasks" -ForegroundColor White

Write-Host "`n🎉 Ready to test!" -ForegroundColor Green

