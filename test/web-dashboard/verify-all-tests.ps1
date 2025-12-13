Write-Host "🔍 التحقق من جميع الاختبارات في Test Name.txt..." -ForegroundColor Cyan

$testNames = @(
    "CSRF Protection Test",
    "XSS Detection Test",
    "CORS Configuration Test",
    "Session Management Test",
    "API Rate Limiting Test",
    "SSL/TLS Security Test",
    "DNS Security Test",
    "Email Security Test",
    "Security Headers Best Practices Test",
    "Authorization / RBAC Test",
    "JWT Security Best Practices Test",
    "Basic Security Test",
    "Username Enumeration Test",
    "Password Brute Force Test",
    "Database Penetration Test",
    "SQLMap SQL Injection",
    "Basic Performance Test",
    "Memory Profiling Test",
    "Database Performance Test",
    "CDN Performance Test",
    "Sublist3r Subdomain Enumeration",
    "Nmap Port Scan",
    "Nikto Web Server Scan",
    "RustScan Fast Port Scan",
    "Nuclei Template Scan",
    "OWASP Amass Subdomain Enumeration",
    "theHarvester OSINT",
    "WhatWeb Fingerprinting",
    "Wafw00f WAF Detection",
    "Retire.js JS Vulnerabilities",
    "Dirb Directory Scan",
    "Gobuster Brute Force",
    "FFuf Fast Fuzzing",
    "WPScan WordPress Security",
    "Playwright: Home Page Test",
    "Playwright: API Test",
    "Playwright: Console Errors Test",
    "Playwright: Dashboard Flow Test",
    "Playwright: Accessibility Test",
    "k6: Smoke Test",
    "k6: Load Test",
    "k6: Backend API",
    "k6: Soak Test",
    "k6: Stress Test",
    "k6: Spike Test",
    "Nuclei: Basic Vulnerability Scan",
    "Nuclei: Advanced Vulnerability Scan",
    "Nuclei: Custom Templates Scan",
    "OWASP ZAP: Basic Security Scan",
    "Nmap: Network",
    "SQLMap: SQL Injection Scan",
    "Kismet: Wireless Network Scan"
)

Write-Host "`n📊 عدد الاختبارات في Test Name.txt: $($testNames.Count)" -ForegroundColor Yellow

try {
    $response = Invoke-RestMethod -Uri "http://localhost:4005/api/tests" -Method Get
    
    Write-Host "`n✅ تم تحميل $($response.tests.Count) اختبار من Backend" -ForegroundColor Green
    
    $found = 0
    $missing = 0
    $missingTests = @()
    
    foreach ($testName in $testNames) {
        $test = $response.tests | Where-Object { $_.name -like "*$testName*" }
        
        if ($test) {
            $found++
            Write-Host "  ✅ $testName" -ForegroundColor Green
        } else {
            $missing++
            $missingTests += $testName
            Write-Host "  ❌ $testName" -ForegroundColor Red
        }
    }
    
    Write-Host "`n╔══════════════════════════════════════════════════════════════╗" -ForegroundColor Cyan
    Write-Host "║                    📊 النتيجة النهائية                      ║" -ForegroundColor Yellow
    Write-Host "╚══════════════════════════════════════════════════════════════╝" -ForegroundColor Cyan
    
    Write-Host "`n  ✅ موجودة: $found" -ForegroundColor Green
    Write-Host "  ❌ مفقودة: $missing" -ForegroundColor Red
    Write-Host "  📊 المجموع: $($testNames.Count)" -ForegroundColor White
    
    if ($missing -gt 0) {
        Write-Host "`n❌ الاختبارات المفقودة:" -ForegroundColor Red
        foreach ($test in $missingTests) {
            Write-Host "  - $test" -ForegroundColor Yellow
        }
    } else {
        Write-Host "`n╔══════════════════════════════════════════════════════════════╗" -ForegroundColor Green
        Write-Host "║                                                              ║" -ForegroundColor Green
        Write-Host "║          ✅ جميع الاختبارات موجودة! ✅                      ║" -ForegroundColor Yellow
        Write-Host "║                                                              ║" -ForegroundColor Green
        Write-Host "╚══════════════════════════════════════════════════════════════╝" -ForegroundColor Green
    }
    
} catch {
    Write-Host "`n❌ خطأ: $($_.Exception.Message)" -ForegroundColor Red
}

