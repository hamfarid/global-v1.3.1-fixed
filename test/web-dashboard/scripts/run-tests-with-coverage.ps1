# PowerShell script to run all tests with coverage verification
# Ensures coverage >= 80%

$ErrorActionPreference = "Stop"

Write-Host "🧪 Running tests with coverage verification..." -ForegroundColor Cyan
Write-Host "==============================================" -ForegroundColor Cyan

$COVERAGE_THRESHOLD = 80

function Check-Coverage {
    param(
        [string]$Dir,
        [string]$Name
    )
    
    Write-Host ""
    Write-Host "📊 Checking $Name coverage..." -ForegroundColor Yellow
    
    $coverageFile = Join-Path $Dir "tests\coverage\coverage-summary.json"
    
    if (-not (Test-Path $coverageFile)) {
        Write-Host "❌ Coverage file not found for $Name" -ForegroundColor Red
        return $false
    }
    
    # Extract coverage percentage
    $coverageData = Get-Content $coverageFile | ConvertFrom-Json
    $coverage = $coverageData.total.lines.pct
    
    Write-Host "   Coverage: $coverage%" -ForegroundColor White
    
    if ($coverage -lt $COVERAGE_THRESHOLD) {
        Write-Host "❌ Coverage $coverage% is below ${COVERAGE_THRESHOLD}% threshold" -ForegroundColor Red
        return $false
    } else {
        Write-Host "✅ Coverage $coverage% meets ${COVERAGE_THRESHOLD}% threshold" -ForegroundColor Green
        return $true
    }
}

# Backend tests
Write-Host ""
Write-Host "🔧 Running backend tests..." -ForegroundColor Yellow
Set-Location backend
try {
    npm run test:coverage
    if ($LASTEXITCODE -ne 0) {
        Write-Host "❌ Backend tests failed" -ForegroundColor Red
        exit 1
    }
} finally {
    Set-Location ..
}

if (-not (Check-Coverage "backend" "Backend")) {
    exit 1
}

# Frontend tests
Write-Host ""
Write-Host "🎨 Running frontend tests..." -ForegroundColor Yellow
Set-Location frontend
try {
    npm run test:coverage
    if ($LASTEXITCODE -ne 0) {
        Write-Host "❌ Frontend tests failed" -ForegroundColor Red
        exit 1
    }
} finally {
    Set-Location ..
}

if (-not (Check-Coverage "frontend" "Frontend")) {
    exit 1
}

# Summary
Write-Host ""
Write-Host "==============================================" -ForegroundColor Cyan
Write-Host "✅ All tests passed with coverage >= ${COVERAGE_THRESHOLD}%" -ForegroundColor Green
Write-Host "==============================================" -ForegroundColor Cyan

