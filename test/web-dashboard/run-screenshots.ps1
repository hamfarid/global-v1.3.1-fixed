# Script to check servers and run Playwright screenshots

Write-Host "🔍 Checking if servers are running..." -ForegroundColor Cyan

# Check if ports are in use
$port1005 = Get-NetTCPConnection -LocalPort 1005 -ErrorAction SilentlyContinue
$port1505 = Get-NetTCPConnection -LocalPort 1505 -ErrorAction SilentlyContinue

if ($port1005) {
    Write-Host "✅ Backend server is running on port 1005" -ForegroundColor Green
} else {
    Write-Host "❌ Backend server is NOT running on port 1005" -ForegroundColor Red
    Write-Host "   Starting backend server..." -ForegroundColor Yellow
    Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd 'D:\APPS_AI\Test Site\global - V1.3\test\web-dashboard\backend'; node server.js" -WindowStyle Minimized
    Start-Sleep -Seconds 5
}

if ($port1505) {
    Write-Host "✅ Frontend server is running on port 1505" -ForegroundColor Green
} else {
    Write-Host "❌ Frontend server is NOT running on port 1505" -ForegroundColor Red
    Write-Host "   Starting frontend server..." -ForegroundColor Yellow
    Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd 'D:\APPS_AI\Test Site\global - V1.3\test\web-dashboard\frontend'; npx vite --port 1505 --host" -WindowStyle Minimized
    Start-Sleep -Seconds 8
}

Write-Host "`n⏳ Waiting for servers to be ready..." -ForegroundColor Yellow
Start-Sleep -Seconds 5

Write-Host "📸 Running Playwright screenshot script..." -ForegroundColor Cyan
Set-Location "D:\APPS_AI\Test Site\global - V1.3\test\web-dashboard"
node screenshot-tests.js

Write-Host "`n✅ Done!" -ForegroundColor Green

