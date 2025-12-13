# Comprehensive Security & Performance Scanner - Windows PowerShell Version
# Version: 2.0.0
# Platform: Windows 10/11, Windows Server 2016+

#Requires -Version 5.1

<#
.SYNOPSIS
    Comprehensive Security & Performance Scanner for Windows
    
.DESCRIPTION
    Interactive PowerShell script to run all testing tools with AI guidance.
    Supports internal/external sites, authentication, and multiple scan types.
    
.PARAMETER NonInteractive
    Run in non-interactive mode with default settings
    
.EXAMPLE
    .\run-comprehensive-scan.ps1
    
.EXAMPLE
    .\run-comprehensive-scan.ps1 -NonInteractive
    
.NOTES
    Author: Global Testing Team
    Date: 2025-11-18
#>

[CmdletBinding()]
param(
    [switch]$NonInteractive
)

# Set error action preference
$ErrorActionPreference = "Continue"
$ProgressPreference = "SilentlyContinue"

# Script variables
$ScriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$ReportsDir = Join-Path $ScriptDir "reports\comprehensive-scan"
$Timestamp = Get-Date -Format "yyyyMMdd_HHmmss"
$ScanId = "scan_$Timestamp"

# Create reports directory
if (-not (Test-Path $ReportsDir)) {
    New-Item -ItemType Directory -Path $ReportsDir -Force | Out-Null
}

################################################################################
# Helper Functions
################################################################################

function Write-Header {
    param([string]$Text)
    Write-Host ""
    Write-Host "================================" -ForegroundColor Cyan
    Write-Host $Text -ForegroundColor Cyan
    Write-Host "================================" -ForegroundColor Cyan
    Write-Host ""
}

function Write-Info {
    param([string]$Text)
    Write-Host "ℹ️  $Text" -ForegroundColor Blue
}

function Write-Success {
    param([string]$Text)
    Write-Host "✅ $Text" -ForegroundColor Green
}

function Write-Warning {
    param([string]$Text)
    Write-Host "⚠️  $Text" -ForegroundColor Yellow
}

function Write-Error {
    param([string]$Text)
    Write-Host "❌ $Text" -ForegroundColor Red
}

function Write-Step {
    param([string]$Text)
    Write-Host ""
    Write-Host "▶ $Text" -ForegroundColor Magenta
    Write-Host ""
}

################################################################################
# Welcome Banner
################################################################################

Clear-Host

Write-Host @"
╔══════════════════════════════════════════════════════════════╗
║                                                              ║
║   🔍 Comprehensive Security & Performance Scanner 🔍        ║
║                                                              ║
║   AI-Powered Testing Suite - Windows Edition                ║
║   Version: 2.0.0                                            ║
║                                                              ║
╚══════════════════════════════════════════════════════════════╝
"@ -ForegroundColor Cyan

Write-Host ""
Write-Info "This script will run comprehensive tests on your application"
Write-Info "Including: Security, Performance, Accessibility, and more"
Write-Host ""

################################################################################
# Step 1: Target Configuration
################################################################################

Write-Header "Step 1: Target Configuration"

if (-not $NonInteractive) {
    # Ask if external or internal
    Write-Host "Is this an external or internal website?" -ForegroundColor White
    Write-Host "1) External (public website)"
    Write-Host "2) Internal (localhost/private network)"
    $siteType = Read-Host "Enter choice [1-2]"
} else {
    $siteType = "2"
}

if ($siteType -eq "2") {
    # Internal site
    $IsInternal = $true
    
    if (-not $NonInteractive) {
        $ipAddress = Read-Host "Enter IP address [default: 127.0.0.1]"
        if ([string]::IsNullOrWhiteSpace($ipAddress)) { $ipAddress = "127.0.0.1" }
        
        $frontendPort = Read-Host "Enter frontend port [default: 5502]"
        if ([string]::IsNullOrWhiteSpace($frontendPort)) { $frontendPort = "5502" }
        
        $backendPort = Read-Host "Enter backend port [default: 5002]"
        if ([string]::IsNullOrWhiteSpace($backendPort)) { $backendPort = "5002" }
    } else {
        $ipAddress = "127.0.0.1"
        $frontendPort = "5502"
        $backendPort = "5002"
    }
    
    $FrontendUrl = "http://${ipAddress}:${frontendPort}"
    $BackendUrl = "http://${ipAddress}:${backendPort}"
} else {
    # External site
    $IsInternal = $false
    
    if (-not $NonInteractive) {
        $FrontendUrl = Read-Host "Enter frontend URL (e.g., https://example.com)"
        $BackendUrl = Read-Host "Enter backend API URL (e.g., https://api.example.com)"
    } else {
        Write-Error "External site requires interactive mode"
        exit 1
    }
}

Write-Success "Target configured:"
Write-Info "Frontend: $FrontendUrl"
Write-Info "Backend: $BackendUrl"

################################################################################
# Step 2: Authentication (Optional)
################################################################################

Write-Header "Step 2: Authentication (Optional)"

if (-not $NonInteractive) {
    $needsAuth = Read-Host "Does the site require authentication? [y/N]"
} else {
    $needsAuth = "n"
}

if ($needsAuth -match "^[Yy]$") {
    $authUsername = Read-Host "Enter username"
    $authPasswordSecure = Read-Host "Enter password" -AsSecureString
    $authPassword = [Runtime.InteropServices.Marshal]::PtrToStringAuto(
        [Runtime.InteropServices.Marshal]::SecureStringToBSTR($authPasswordSecure)
    )
    
    $HasAuth = $true
    Write-Success "Authentication configured"
} else {
    $HasAuth = $false
    Write-Info "Skipping authentication"
}

################################################################################
# Step 3: Test Selection
################################################################################

Write-Header "Step 3: Test Selection"

if (-not $NonInteractive) {
    Write-Host "Select tests to run:" -ForegroundColor White
    Write-Host "1) Quick Scan (Essential tests only - ~5 min)"
    Write-Host "2) Standard Scan (Recommended tests - ~15 min)"
    Write-Host "3) Full Scan (All tests including penetration - ~30 min)"
    Write-Host "4) Ultimate Scan (Everything + Destructive tests - ~45 min)" -ForegroundColor Yellow
    Write-Host "5) Custom (Select individual tests)"
    $scanType = Read-Host "Enter choice [1-5]"
} else {
    $scanType = "2"
}

switch ($scanType) {
    "1" {
        $RunE2E = $true
        $RunPerformance = $true
        $RunSecurityBasic = $true
        $RunSecurityAdvanced = $false
        $RunLoad = $false
        $RunAI = $false
        $RunDestructive = $false
        $RunAdvancedTests = $false
    }
    "2" {
        $RunE2E = $true
        $RunPerformance = $true
        $RunSecurityBasic = $true
        $RunSecurityAdvanced = $true
        $RunLoad = $true
        $RunAI = $false
        $RunDestructive = $false
        $RunAdvancedTests = $true
    }
    "3" {
        $RunE2E = $true
        $RunPerformance = $true
        $RunSecurityBasic = $true
        $RunSecurityAdvanced = $true
        $RunLoad = $true
        $RunAI = $true
        $RunDestructive = $false
        $RunAdvancedTests = $true
    }
    "4" {
        $RunE2E = $true
        $RunPerformance = $true
        $RunSecurityBasic = $true
        $RunSecurityAdvanced = $true
        $RunLoad = $true
        $RunAI = $true
        $RunDestructive = $true
        $RunAdvancedTests = $true
    }
    "5" {
        $RunE2E = (Read-Host "Run E2E tests? [Y/n]") -notmatch "^[Nn]$"
        $RunPerformance = (Read-Host "Run Performance tests? [Y/n]") -notmatch "^[Nn]$"
        $RunSecurityBasic = (Read-Host "Run Basic Security scan? [Y/n]") -notmatch "^[Nn]$"
        $RunSecurityAdvanced = (Read-Host "Run Advanced Security scan (Penetration)? [y/N]") -match "^[Yy]$"
        $RunLoad = (Read-Host "Run Load tests? [y/N]") -match "^[Yy]$"
        $RunAI = (Read-Host "Run AI-powered tests? [y/N]") -match "^[Yy]$"
        $RunDestructive = (Read-Host "Run Destructive tests? [y/N]") -match "^[Yy]$"
        $RunAdvancedTests = (Read-Host "Run Advanced tests (SSL, DNS, Email)? [Y/n]") -notmatch "^[Nn]$"
    }
}

Write-Success "Test selection complete"

################################################################################
# Step 4: Destructive Tests Warning
################################################################################

if ($RunDestructive) {
    Write-Host ""
    Write-Host "╔══════════════════════════════════════════════════════════════╗" -ForegroundColor Red
    Write-Host "║                    ⚠️  WARNING ⚠️                            ║" -ForegroundColor Red
    Write-Host "║                                                              ║" -ForegroundColor Red
    Write-Host "║  DESTRUCTIVE TESTS SELECTED                                 ║" -ForegroundColor Red
    Write-Host "║                                                              ║" -ForegroundColor Red
    Write-Host "║  These tests may:                                           ║" -ForegroundColor Red
    Write-Host "║  • Overload the server                                      ║" -ForegroundColor Red
    Write-Host "║  • Fill up disk space                                       ║" -ForegroundColor Red
    Write-Host "║  • Corrupt data                                             ║" -ForegroundColor Red
    Write-Host "║  • Crash the application                                    ║" -ForegroundColor Red
    Write-Host "║  • Affect production users                                  ║" -ForegroundColor Red
    Write-Host "║                                                              ║" -ForegroundColor Red
    Write-Host "║  ⚠️  ONLY RUN ON TEST/STAGING ENVIRONMENTS ⚠️               ║" -ForegroundColor Red
    Write-Host "║                                                              ║" -ForegroundColor Red
    Write-Host "╚══════════════════════════════════════════════════════════════╝" -ForegroundColor Red
    Write-Host ""
    
    Write-Host "Destructive tests include:" -ForegroundColor Yellow
    Write-Host "  • Stress testing (extreme load)"
    Write-Host "  • Spike testing (sudden traffic surge)"
    Write-Host "  • Resource exhaustion tests"
    Write-Host "  • Disk space filling tests"
    Write-Host "  • Memory leak tests"
    Write-Host "  • Database connection pool exhaustion"
    Write-Host "  • File descriptor exhaustion"
    Write-Host ""
    
    Write-Host "Prerequisites:" -ForegroundColor Yellow
    Write-Host "  ✅ Running on test/staging environment"
    Write-Host "  ✅ No production users affected"
    Write-Host "  ✅ Backup available"
    Write-Host "  ✅ Monitoring in place"
    Write-Host "  ✅ Rollback plan ready"
    Write-Host ""
    
    $confirm1 = Read-Host "Type 'I UNDERSTAND THE RISKS' to continue"
    if ($confirm1 -ne "I UNDERSTAND THE RISKS") {
        Write-Warning "Destructive tests cancelled"
        $RunDestructive = $false
    } else {
        $confirm2 = Read-Host "Type 'YES' to confirm"
        if ($confirm2 -ne "YES") {
            Write-Warning "Destructive tests cancelled"
            $RunDestructive = $false
        } else {
            Write-Warning "Destructive tests ENABLED"
            Start-Sleep -Seconds 3
        }
    }
}

################################################################################
# Step 5: Confirmation
################################################################################

Write-Header "Step 5: Confirmation"

Write-Host "Scan Configuration:" -ForegroundColor White
Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
Write-Host "Target:"
Write-Host "  Frontend: $FrontendUrl"
Write-Host "  Backend:  $BackendUrl"
Write-Host ""
Write-Host "Tests:"
Write-Host "  E2E Tests:              $(if($RunE2E){'✅'}else{'❌'})"
Write-Host "  Performance Tests:      $(if($RunPerformance){'✅'}else{'❌'})"
Write-Host "  Basic Security:         $(if($RunSecurityBasic){'✅'}else{'❌'})"
Write-Host "  Advanced Security:      $(if($RunSecurityAdvanced){'✅'}else{'❌'})"
Write-Host "  Load Tests:             $(if($RunLoad){'✅'}else{'❌'})"
Write-Host "  AI Tests:               $(if($RunAI){'✅'}else{'❌'})"
Write-Host "  Advanced Tests:         $(if($RunAdvancedTests){'✅'}else{'❌'})"
Write-Host "  Destructive Tests:      $(if($RunDestructive){'⚠️  ENABLED'}else{'❌'})" -ForegroundColor $(if($RunDestructive){'Red'}else{'White'})
Write-Host ""
Write-Host "Authentication:           $(if($HasAuth){'✅ Enabled'}else{'❌ Disabled'})"
Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
Write-Host ""

if (-not $NonInteractive) {
    $confirm = Read-Host "Proceed with scan? [Y/n]"
    if ($confirm -match "^[Nn]$") {
        Write-Warning "Scan cancelled by user"
        exit 0
    }
}

################################################################################
# Step 6: Environment Setup
################################################################################

Write-Header "Step 6: Environment Setup"

# Create .env file
$envContent = @"
FRONTEND_URL=$FrontendUrl
BACKEND_URL=$BackendUrl
SCAN_ID=$ScanId
TIMESTAMP=$Timestamp
"@

if ($HasAuth) {
    $envContent += @"

AUTH_USERNAME=$authUsername
AUTH_PASSWORD=$authPassword
"@
}

$envContent | Out-File -FilePath (Join-Path $ScriptDir ".env") -Encoding UTF8

Write-Success "Environment configured"

# Check dependencies
Write-Step "Checking dependencies..."

function Test-Dependency {
    param([string]$Command)
    
    if (Get-Command $Command -ErrorAction SilentlyContinue) {
        Write-Success "$Command is installed"
        return $true
    } else {
        Write-Warning "$Command is not installed"
        return $false
    }
}

$MissingDeps = $false

Test-Dependency "node" | Out-Null
if (-not (Test-Dependency "node")) { $MissingDeps = $true }

Test-Dependency "npm" | Out-Null
if (-not (Test-Dependency "npm")) { $MissingDeps = $true }

if ($RunSecurityAdvanced) {
    if (-not (Test-Dependency "nuclei")) { Write-Warning "Nuclei not found (optional)" }
    if (-not (Test-Dependency "sqlmap")) { Write-Warning "SQLMap not found (optional)" }
}

if ($MissingDeps) {
    Write-Error "Some required dependencies are missing"
    if (-not $NonInteractive) {
        $continueAnyway = Read-Host "Continue anyway? [y/N]"
        if ($continueAnyway -notmatch "^[Yy]$") {
            exit 1
        }
    }
}

################################################################################
# Step 7: Run Tests
################################################################################

Write-Header "Step 7: Running Tests"

$TotalTests = 0
$PassedTests = 0
$FailedTests = 0

function Invoke-Test {
    param(
        [string]$TestName,
        [scriptblock]$TestCommand
    )
    
    Write-Step "Running: $TestName"
    $script:TotalTests++
    
    try {
        & $TestCommand
        Write-Success "$TestName completed successfully"
        $script:PassedTests++
        return $true
    } catch {
        Write-Error "$TestName failed: $_"
        $script:FailedTests++
        return $false
    }
}

# E2E Tests
if ($RunE2E) {
    Invoke-Test "E2E Tests (Playwright)" {
        Set-Location $ScriptDir
        npm run test:playwright 2>&1 | Tee-Object -FilePath "$ReportsDir\e2e-$ScanId.log"
    }
}

# Performance Tests
if ($RunPerformance) {
    Invoke-Test "Performance Tests (Lighthouse)" {
        Set-Location $ScriptDir
        npm run test:lighthouse 2>&1 | Tee-Object -FilePath "$ReportsDir\performance-$ScanId.log"
    }
}

# Basic Security
if ($RunSecurityBasic) {
    Invoke-Test "Basic Security Scan (ZAP Baseline)" {
        Set-Location $ScriptDir
        python zap\scripts\baseline-scan.py 2>&1 | Tee-Object -FilePath "$ReportsDir\security-basic-$ScanId.log"
    }
}

# Advanced Security
if ($RunSecurityAdvanced) {
    if (Get-Command nuclei -ErrorAction SilentlyContinue) {
        Invoke-Test "Vulnerability Scan (Nuclei)" {
            Set-Location $ScriptDir
            python pentest\scripts\nuclei-scan.py $FrontendUrl 2>&1 | Tee-Object -FilePath "$ReportsDir\nuclei-$ScanId.log"
        }
    }
    
    if (Get-Command sqlmap -ErrorAction SilentlyContinue) {
        Invoke-Test "SQL Injection Scan (SQLMap)" {
            Set-Location $ScriptDir
            python pentest\scripts\sqlmap-scan.py $FrontendUrl 2>&1 | Tee-Object -FilePath "$ReportsDir\sqlmap-$ScanId.log"
        }
    }
}

# Load Tests
if ($RunLoad) {
    Invoke-Test "Load Tests (k6)" {
        Set-Location $ScriptDir
        k6 run k6\scenarios\load-test.js 2>&1 | Tee-Object -FilePath "$ReportsDir\load-$ScanId.log"
    }
}

# AI Tests
if ($RunAI) {
    Invoke-Test "AI-Powered Tests" {
        Set-Location $ScriptDir
        node ai-testing\ai-test-runner.js 2>&1 | Tee-Object -FilePath "$ReportsDir\ai-$ScanId.log"
    }
}

# Advanced Tests
if ($RunAdvancedTests) {
    Invoke-Test "SSL/TLS Certificate Test" {
        Set-Location $ScriptDir
        node advanced-tests\ssl-test.js $FrontendUrl 2>&1 | Tee-Object -FilePath "$ReportsDir\ssl-$ScanId.log"
    }
    
    Invoke-Test "DNS Security Test" {
        Set-Location $ScriptDir
        node advanced-tests\dns-test.js $FrontendUrl 2>&1 | Tee-Object -FilePath "$ReportsDir\dns-$ScanId.log"
    }
    
    Invoke-Test "Email Security Test" {
        Set-Location $ScriptDir
        node advanced-tests\email-security-test.js $FrontendUrl 2>&1 | Tee-Object -FilePath "$ReportsDir\email-$ScanId.log"
    }
}

# Destructive Tests
if ($RunDestructive) {
    Write-Host ""
    Write-Host "╔══════════════════════════════════════════════════════════════╗" -ForegroundColor Red
    Write-Host "║  ⚠️  STARTING DESTRUCTIVE TESTS ⚠️                          ║" -ForegroundColor Red
    Write-Host "╚══════════════════════════════════════════════════════════════╝" -ForegroundColor Red
    Write-Host ""
    Start-Sleep -Seconds 3
    
    Invoke-Test "Extreme Stress Test" {
        Set-Location $ScriptDir
        k6 run k6\scenarios\stress-test.js 2>&1 | Tee-Object -FilePath "$ReportsDir\stress-$ScanId.log"
    }
    
    Invoke-Test "Spike Test" {
        Set-Location $ScriptDir
        k6 run k6\scenarios\spike-test.js 2>&1 | Tee-Object -FilePath "$ReportsDir\spike-$ScanId.log"
    }
    
    Invoke-Test "Resource Exhaustion Test" {
        Set-Location $ScriptDir
        node destructive-tests\resource-exhaustion.js $FrontendUrl 2>&1 | Tee-Object -FilePath "$ReportsDir\resource-exhaustion-$ScanId.log"
    }
}

################################################################################
# Step 8: Generate Comprehensive Report
################################################################################

Write-Header "Step 8: Generating Comprehensive Report"

Write-Step "Analyzing results and generating report..."

try {
    Set-Location $ScriptDir
    node reporting\generate-comprehensive-report.js 2>&1 | Tee-Object -FilePath "$ReportsDir\report-generation-$ScanId.log"
    Write-Success "Report generated"
} catch {
    Write-Error "Failed to generate report: $_"
}

################################################################################
# Step 9: AI Analysis
################################################################################

Write-Header "Step 9: AI Analysis"

$aiPromptPath = Join-Path $ReportsDir "ai-analysis-prompt-$ScanId.md"
Copy-Item -Path (Join-Path $ScriptDir "ai-prompts\comprehensive-scan-ai-prompt.md") -Destination $aiPromptPath

Write-Info "AI analysis prompt created: $aiPromptPath"
Write-Info "Use this prompt with your AI assistant to get detailed analysis"

################################################################################
# Step 10: Summary
################################################################################

Write-Header "Step 10: Scan Summary"

Write-Host ""
Write-Host "╔══════════════════════════════════════════════════════════════╗" -ForegroundColor White
Write-Host "║                    SCAN COMPLETE                             ║" -ForegroundColor White
Write-Host "╚══════════════════════════════════════════════════════════════╝" -ForegroundColor White
Write-Host ""

Write-Host "Results:" -ForegroundColor White
Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
Write-Host "  Total Tests:    $TotalTests"
Write-Host "  Passed:         " -NoNewline
Write-Host $PassedTests -ForegroundColor Green
Write-Host "  Failed:         " -NoNewline
Write-Host $FailedTests -ForegroundColor Red
Write-Host "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
Write-Host ""

if ($FailedTests -eq 0) {
    Write-Host "✅ All tests passed!" -ForegroundColor Green
} else {
    Write-Host "⚠️  Some tests failed. Review the logs for details." -ForegroundColor Yellow
}

Write-Host ""
Write-Host "Reports Location:" -ForegroundColor White
Write-Host "  $ReportsDir"
Write-Host ""

Write-Host "Key Files:" -ForegroundColor White
$reportHtml = Join-Path $ReportsDir "report-$Timestamp.html"
$reportJson = Join-Path $ReportsDir "report-$Timestamp.json"
$summaryMd = Join-Path $ReportsDir "summary-$Timestamp.md"

Write-Host "  📊 Comprehensive Report: $reportHtml"
Write-Host "  📄 JSON Data:            $reportJson"
Write-Host "  📝 Summary:              $summaryMd"
Write-Host "  🤖 AI Prompt:            $aiPromptPath"
Write-Host ""

# Open report in browser (optional)
if (-not $NonInteractive) {
    $openReport = Read-Host "Open HTML report in browser? [Y/n]"
    if ($openReport -notmatch "^[Nn]$") {
        if (Test-Path $reportHtml) {
            Start-Process $reportHtml
        }
    }
}

################################################################################
# Step 11: Next Steps
################################################################################

Write-Header "Step 11: Next Steps"

Write-Host "Recommended Actions:" -ForegroundColor White
Write-Host ""
Write-Host "1. 📊 Review the comprehensive report"
Write-Host "   $reportHtml"
Write-Host ""
Write-Host "2. 🤖 Run AI analysis"
Write-Host "   Copy the AI prompt and paste it to your AI assistant:"
Write-Host "   $aiPromptPath"
Write-Host ""
Write-Host "3. 🔧 Fix critical issues first"
Write-Host "   Focus on security vulnerabilities and performance bottlenecks"
Write-Host ""
Write-Host "4. ✅ Re-run tests after fixes"
Write-Host "   .\run-comprehensive-scan.ps1"
Write-Host ""
Write-Host "5. 📈 Track improvements over time"
Write-Host "   Compare reports from different scan runs"
Write-Host ""

Write-Success "Scan complete! Thank you for using the Comprehensive Scanner."
Write-Host ""

exit 0

