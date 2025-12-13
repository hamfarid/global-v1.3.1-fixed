#!/bin/bash

################################################################################
# ULTIMATE Security & Performance Scanner - Linux Edition
# Comprehensive testing suite with destructive tests and advanced security
# Version: 3.0.0
################################################################################

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
MAGENTA='\033[0;35m'
CYAN='\033[0;36m'
NC='\033[0m' # No Color
BOLD='\033[1m'

# Script directory
SCRIPT_DIR="$( cd "$( dirname "${BASH_SOURCE[0]}" )" && pwd )"
REPORTS_DIR="${SCRIPT_DIR}/reports/comprehensive-scan"
TIMESTAMP=$(date +%Y%m%d_%H%M%S)
SCAN_ID="scan_${TIMESTAMP}"

# Create reports directory
mkdir -p "${REPORTS_DIR}"

################################################################################
# Helper Functions
################################################################################

print_header() {
    echo -e "\n${CYAN}${BOLD}================================${NC}"
    echo -e "${CYAN}${BOLD}$1${NC}"
    echo -e "${CYAN}${BOLD}================================${NC}\n"
}

print_info() {
    echo -e "${BLUE}ℹ️  $1${NC}"
}

print_success() {
    echo -e "${GREEN}✅ $1${NC}"
}

print_warning() {
    echo -e "${YELLOW}⚠️  $1${NC}"
}

print_error() {
    echo -e "${RED}❌ $1${NC}"
}

print_step() {
    echo -e "\n${MAGENTA}${BOLD}▶ $1${NC}\n"
}

################################################################################
# Welcome Banner
################################################################################

clear
cat << "EOF"
╔══════════════════════════════════════════════════════════════╗
║                                                              ║
║   🚀 ULTIMATE Security & Performance Scanner 🚀             ║
║                                                              ║
║   Complete Testing Suite with AI-Powered Analysis           ║
║   Version: 3.0.0 - Linux Edition                           ║
║                                                              ║
║   Features:                                                  ║
║   • E2E & Performance Testing                               ║
║   • Security & Penetration Testing                          ║
║   • SSL/TLS Certificate Analysis                            ║
║   • DNS Security Testing                                    ║
║   • Email Security (SPF/DKIM/DMARC)                         ║
║   • Load & Stress Testing                                   ║
║   • 🔥 DESTRUCTIVE TESTS 🔥                                 ║
║                                                              ║
╚══════════════════════════════════════════════════════════════╝
EOF

echo ""
print_info "This script will run comprehensive tests on your application"
print_info "Including: Security, Performance, Advanced Tests, and Destructive Tests"
echo ""

################################################################################
# Step 1: Target Configuration
################################################################################

print_header "Step 1: Target Configuration"

# Ask if external or internal
echo -e "${BOLD}Is this an external or internal website?${NC}"
echo "1) External (public website)"
echo "2) Internal (localhost/private network)"
read -p "Enter choice [1-2]: " site_type

if [ "$site_type" == "2" ]; then
    # Internal site
    IS_INTERNAL=true
    
    read -p "Enter IP address [default: 127.0.0.1]: " ip_address
    ip_address=${ip_address:-127.0.0.1}
    
    read -p "Enter frontend port [default: 5502]: " frontend_port
    frontend_port=${frontend_port:-5502}
    
    read -p "Enter backend port [default: 5002]: " backend_port
    backend_port=${backend_port:-5002}
    
    FRONTEND_URL="http://${ip_address}:${frontend_port}"
    BACKEND_URL="http://${ip_address}:${backend_port}"
else
    # External site
    IS_INTERNAL=false
    
    read -p "Enter frontend URL (e.g., https://example.com): " FRONTEND_URL
    read -p "Enter backend API URL (e.g., https://api.example.com): " BACKEND_URL
fi

print_success "Target configured:"
print_info "Frontend: ${FRONTEND_URL}"
print_info "Backend: ${BACKEND_URL}"

################################################################################
# Step 2: Authentication (Optional)
################################################################################

print_header "Step 2: Authentication (Optional)"

read -p "Does the site require authentication? [y/N]: " needs_auth

if [[ "$needs_auth" =~ ^[Yy]$ ]]; then
    read -p "Enter username: " auth_username
    read -sp "Enter password: " auth_password
    echo ""
    
    HAS_AUTH=true
    print_success "Authentication configured"
else
    HAS_AUTH=false
    print_info "Skipping authentication"
fi

################################################################################
# Step 3: Test Selection
################################################################################

print_header "Step 3: Test Selection"

echo -e "${BOLD}Select test suite:${NC}"
echo "1) Quick Scan (Essential tests only - ~5 min)"
echo "2) Standard Scan (Recommended tests - ~15 min)"
echo "3) Full Scan (All tests including penetration - ~30 min)"
echo "4) Ultimate Scan (Everything + Destructive tests - ~45 min)"
echo "5) Advanced Tests Only (SSL, DNS, Email - ~10 min)"
echo "6) Destructive Tests Only (⚠️  DANGEROUS - ~20 min)"
echo "7) Custom (Select individual tests)"
read -p "Enter choice [1-7]: " scan_type

case "$scan_type" in
    1)
        RUN_E2E=true
        RUN_PERFORMANCE=true
        RUN_SECURITY_BASIC=true
        RUN_SECURITY_ADVANCED=false
        RUN_LOAD=false
        RUN_AI=false
        RUN_DESTRUCTIVE=false
        RUN_ADVANCED=false
        ;;
    2)
        RUN_E2E=true
        RUN_PERFORMANCE=true
        RUN_SECURITY_BASIC=true
        RUN_SECURITY_ADVANCED=true
        RUN_LOAD=true
        RUN_AI=false
        RUN_DESTRUCTIVE=false
        RUN_ADVANCED=true
        ;;
    3)
        RUN_E2E=true
        RUN_PERFORMANCE=true
        RUN_SECURITY_BASIC=true
        RUN_SECURITY_ADVANCED=true
        RUN_LOAD=true
        RUN_AI=true
        RUN_DESTRUCTIVE=false
        RUN_ADVANCED=true
        ;;
    4)
        RUN_E2E=true
        RUN_PERFORMANCE=true
        RUN_SECURITY_BASIC=true
        RUN_SECURITY_ADVANCED=true
        RUN_LOAD=true
        RUN_AI=true
        RUN_DESTRUCTIVE=true
        RUN_ADVANCED=true
        
        # Show destructive test warning
        echo ""
        echo -e "${RED}${BOLD}╔══════════════════════════════════════════════════════════════╗${NC}"
        echo -e "${RED}${BOLD}║                                                              ║${NC}"
        echo -e "${RED}${BOLD}║                    ⚠️  DANGER WARNING ⚠️                     ║${NC}"
        echo -e "${RED}${BOLD}║                                                              ║${NC}"
        echo -e "${RED}${BOLD}╚══════════════════════════════════════════════════════════════╝${NC}"
        echo ""
        echo -e "${YELLOW}Ultimate Scan includes DESTRUCTIVE TESTS${NC}"
        echo ""
        echo -e "${CYAN}Recommended: Create a backup before proceeding${NC}"
        echo ""
        read -p "Do you want to create an automatic backup? [Y/n]: " backup_choice
        if [[ ! "$backup_choice" =~ ^[Nn]$ ]]; then
            BACKUP_BEFORE_DESTRUCTIVE=true
        else
            BACKUP_BEFORE_DESTRUCTIVE=false
        fi
        echo ""
        echo -e "${RED}${BOLD}Type 'YES' to proceed with Ultimate Scan:${NC}"
        read -p "> " confirm
        if [ "$confirm" != "YES" ]; then
            echo -e "${RED}Confirmation failed. Exiting.${NC}"
            exit 1
        fi
        echo -e "${GREEN}Confirmation accepted. Proceeding...${NC}"
        ;;
    5)
        RUN_E2E=false
        RUN_PERFORMANCE=false
        RUN_SECURITY_BASIC=false
        RUN_SECURITY_ADVANCED=false
        RUN_LOAD=false
        RUN_AI=false
        RUN_DESTRUCTIVE=false
        RUN_ADVANCED=true
        ;;
    6)
        RUN_E2E=false
        RUN_PERFORMANCE=false
        RUN_SECURITY_BASIC=false
        RUN_SECURITY_ADVANCED=false
        RUN_LOAD=false
        RUN_AI=false
        RUN_DESTRUCTIVE=true
        RUN_ADVANCED=false
        
        # Show destructive test warning
        echo ""
        echo -e "${RED}${BOLD}╔══════════════════════════════════════════════════════════════╗${NC}"
        echo -e "${RED}${BOLD}║                                                              ║${NC}"
        echo -e "${RED}${BOLD}║                    ⚠️  DANGER WARNING ⚠️                     ║${NC}"
        echo -e "${RED}${BOLD}║                                                              ║${NC}"
        echo -e "${RED}${BOLD}╚══════════════════════════════════════════════════════════════╝${NC}"
        echo ""
        echo -e "${RED}You are about to run DESTRUCTIVE TESTS!${NC}"
        echo ""
        echo -e "${YELLOW}These tests will:${NC}"
        echo -e "${YELLOW}  • Attempt to exhaust system resources${NC}"
        echo -e "${YELLOW}  • Simulate memory leaks${NC}"
        echo -e "${YELLOW}  • Flood connections${NC}"
        echo -e "${YELLOW}  • Send massive payloads${NC}"
        echo -e "${YELLOW}  • May crash your application${NC}"
        echo -e "${YELLOW}  • May cause data loss${NC}"
        echo ""
        echo -e "${RED}${BOLD}⚠️  DO NOT RUN ON PRODUCTION SERVERS! ⚠️${NC}"
        echo ""
        echo -e "${CYAN}Recommended: Create a backup before proceeding${NC}"
        echo ""
        read -p "Do you want to create an automatic backup? [Y/n]: " backup_choice
        if [[ ! "$backup_choice" =~ ^[Nn]$ ]]; then
            BACKUP_BEFORE_DESTRUCTIVE=true
        else
            BACKUP_BEFORE_DESTRUCTIVE=false
        fi
        echo ""
        echo -e "${RED}${BOLD}Type 'I UNDERSTAND THE RISKS' to continue:${NC}"
        read -p "> " confirm1
        if [ "$confirm1" != "I UNDERSTAND THE RISKS" ]; then
            echo -e "${RED}Confirmation failed. Exiting.${NC}"
            exit 1
        fi
        echo ""
        echo -e "${RED}${BOLD}Type 'YES' to proceed with destructive tests:${NC}"
        read -p "> " confirm2
        if [ "$confirm2" != "YES" ]; then
            echo -e "${RED}Confirmation failed. Exiting.${NC}"
            exit 1
        fi
        echo ""
        echo -e "${GREEN}Confirmations accepted. Proceeding...${NC}"
        ;;
    7)
        read -p "Run E2E tests? [Y/n]: " choice
        RUN_E2E=$([[ ! "$choice" =~ ^[Nn]$ ]] && echo true || echo false)
        
        read -p "Run Performance tests? [Y/n]: " choice
        RUN_PERFORMANCE=$([[ ! "$choice" =~ ^[Nn]$ ]] && echo true || echo false)
        
        read -p "Run Basic Security scan? [Y/n]: " choice
        RUN_SECURITY_BASIC=$([[ ! "$choice" =~ ^[Nn]$ ]] && echo true || echo false)
        
        read -p "Run Advanced Security scan (Penetration)? [y/N]: " choice
        RUN_SECURITY_ADVANCED=$([[ "$choice" =~ ^[Yy]$ ]] && echo true || echo false)
        
        read -p "Run Load tests? [y/N]: " choice
        RUN_LOAD=$([[ "$choice" =~ ^[Yy]$ ]] && echo true || echo false)
        
        read -p "Run AI-powered tests? [y/N]: " choice
        RUN_AI=$([[ "$choice" =~ ^[Yy]$ ]] && echo true || echo false)
        
        read -p "Run Advanced tests (SSL, DNS, Email)? [Y/n]: " choice
        RUN_ADVANCED=$([[ ! "$choice" =~ ^[Nn]$ ]] && echo true || echo false)
        
        read -p "Run Destructive tests? [y/N]: " choice
        RUN_DESTRUCTIVE=$([[ "$choice" =~ ^[Yy]$ ]] && echo true || echo false)
        
        if [ "$RUN_DESTRUCTIVE" = "true" ]; then
            echo ""
            echo -e "${RED}${BOLD}⚠️  DESTRUCTIVE TESTS SELECTED ⚠️${NC}"
            echo ""
            read -p "Create automatic backup? [Y/n]: " backup_choice
            if [[ ! "$backup_choice" =~ ^[Nn]$ ]]; then
                BACKUP_BEFORE_DESTRUCTIVE=true
            else
                BACKUP_BEFORE_DESTRUCTIVE=false
            fi
            echo ""
            echo -e "${RED}Type 'YES' to confirm:${NC}"
            read -p "> " confirm
            if [ "$confirm" != "YES" ]; then
                echo -e "${RED}Destructive tests cancelled.${NC}"
                RUN_DESTRUCTIVE=false
            fi
        fi
        ;;
esac

print_success "Test selection complete"

################################################################################
# Step 4: Destructive Tests Warning
################################################################################

if [ "$RUN_DESTRUCTIVE" = true ]; then
    # Check if backup was already requested during test selection
    if [ -z "${BACKUP_BEFORE_DESTRUCTIVE+x}" ]; then
        echo ""
        cat << "EOF"
╔══════════════════════════════════════════════════════════════╗
║                    ⚠️  WARNING ⚠️                            ║
║                                                              ║
║  DESTRUCTIVE TESTS SELECTED                                 ║
║                                                              ║
║  These tests may:                                           ║
║  • Overload the server                                      ║
║  • Fill up disk space                                       ║
║  • Corrupt data                                             ║
║  • Crash the application                                    ║
║  • Affect production users                                  ║
║                                                              ║
║  ⚠️  ONLY RUN ON TEST/STAGING ENVIRONMENTS ⚠️               ║
║                                                              ║
╚══════════════════════════════════════════════════════════════╝
EOF
        echo ""
        
        print_warning "Destructive tests include:"
        echo "  • Extreme stress testing (5000+ concurrent users)"
        echo "  • Spike testing (sudden traffic surge)"
        echo "  • Resource exhaustion tests"
        echo "  • Disk space filling tests"
        echo "  • Memory leak tests"
        echo "  • Database connection pool exhaustion"
        echo "  • File descriptor exhaustion"
        echo "  • Large payload bombardment (10MB+)"
        echo ""
        
        print_warning "Prerequisites:"
        echo "  ✅ Running on test/staging environment"
        echo "  ✅ No production users affected"
        echo "  ✅ Backup available"
        echo "  ✅ Monitoring in place"
        echo "  ✅ Rollback plan ready"
        echo ""
        
        read -p "Type 'I UNDERSTAND THE RISKS' to continue: " confirm1
        if [ "$confirm1" != "I UNDERSTAND THE RISKS" ]; then
            print_warning "Destructive tests cancelled"
            RUN_DESTRUCTIVE=false
        else
            read -p "Type 'YES' to confirm: " confirm2
            if [ "$confirm2" != "YES" ]; then
                print_warning "Destructive tests cancelled"
                RUN_DESTRUCTIVE=false
            else
                print_error "Destructive tests ENABLED"
                
                # Ask about backup
                echo ""
                print_info "It is highly recommended to create a backup before proceeding"
                read -p "Create automatic backup now? [Y/n]: " backup_choice
                if [[ ! "$backup_choice" =~ ^[Nn]$ ]]; then
                    BACKUP_BEFORE_DESTRUCTIVE=true
                else
                    BACKUP_BEFORE_DESTRUCTIVE=false
                fi
            fi
        fi
    fi
    
    # Create backup if requested
    if [ "$RUN_DESTRUCTIVE" = true ] && [ "$BACKUP_BEFORE_DESTRUCTIVE" = true ]; then
        print_header "Creating Automatic Backup"
        
        # Determine project root (go up one level from test directory)
        PROJECT_ROOT="$(dirname "${SCRIPT_DIR}")"
        BACKUP_SCRIPT="${SCRIPT_DIR}/scripts/auto-backup.sh"
        
        if [ -f "${BACKUP_SCRIPT}" ]; then
            print_info "Running backup script..."
            echo ""
            
            # Run backup script
            BACKUP_FILE=$("${BACKUP_SCRIPT}" "${PROJECT_ROOT}" "${PROJECT_ROOT}/backups")
            BACKUP_STATUS=$?
            
            if [ $BACKUP_STATUS -eq 0 ]; then
                echo ""
                print_success "Backup created successfully!"
                print_info "Backup location: ${BACKUP_FILE}"
                echo ""
                print_info "You can restore this backup anytime using:"
                echo "  tar -xzf ${BACKUP_FILE} -C /path/to/restore/"
                echo ""
                read -p "Press Enter to continue with destructive tests..."
            else
                print_error "Backup failed!"
                read -p "Continue without backup? [y/N]: " continue_choice
                if [[ ! "$continue_choice" =~ ^[Yy]$ ]]; then
                    print_warning "Tests cancelled"
                    exit 1
                fi
            fi
        else
            print_warning "Backup script not found at: ${BACKUP_SCRIPT}"
            print_warning "Skipping automatic backup"
            read -p "Continue without backup? [y/N]: " continue_choice
            if [[ ! "$continue_choice" =~ ^[Yy]$ ]]; then
                print_warning "Tests cancelled"
                exit 1
            fi
        fi
    elif [ "$RUN_DESTRUCTIVE" = true ]; then
        print_error "Destructive tests ENABLED
            sleep 3
        fi
    fi
fi

################################################################################
# Step 5: Confirmation
################################################################################

print_header "Step 5: Confirmation"

echo -e "${BOLD}Scan Configuration:${NC}"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "Target:"
echo "  Frontend: ${FRONTEND_URL}"
echo "  Backend:  ${BACKEND_URL}"
echo ""
echo "Tests:"
echo "  E2E Tests:              $( [ "$RUN_E2E" = true ] && echo "✅" || echo "❌" )"
echo "  Performance Tests:      $( [ "$RUN_PERFORMANCE" = true ] && echo "✅" || echo "❌" )"
echo "  Basic Security:         $( [ "$RUN_SECURITY_BASIC" = true ] && echo "✅" || echo "❌" )"
echo "  Advanced Security:      $( [ "$RUN_SECURITY_ADVANCED" = true ] && echo "✅" || echo "❌" )"
echo "  Load Tests:             $( [ "$RUN_LOAD" = true ] && echo "✅" || echo "❌" )"
echo "  AI Tests:               $( [ "$RUN_AI" = true ] && echo "✅" || echo "❌" )"
echo "  Advanced Tests:         $( [ "$RUN_ADVANCED" = true ] && echo "✅" || echo "❌" )"
if [ "$RUN_DESTRUCTIVE" = true ]; then
    echo -e "  Destructive Tests:      ${RED}${BOLD}⚠️  ENABLED${NC}"
else
    echo "  Destructive Tests:      ❌"
fi
echo ""
echo "Authentication:           $( [ "$HAS_AUTH" = true ] && echo "✅ Enabled" || echo "❌ Disabled" )"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""

read -p "Proceed with scan? [Y/n]: " confirm
if [[ "$confirm" =~ ^[Nn]$ ]]; then
    print_warning "Scan cancelled by user"
    exit 0
fi

################################################################################
# Step 6: Environment Setup
################################################################################

print_header "Step 6: Environment Setup"

# Create .env file
cat > "${SCRIPT_DIR}/.env" << EOF
FRONTEND_URL=${FRONTEND_URL}
BACKEND_URL=${BACKEND_URL}
SCAN_ID=${SCAN_ID}
TIMESTAMP=${TIMESTAMP}
EOF

if [ "$HAS_AUTH" = true ]; then
    cat >> "${SCRIPT_DIR}/.env" << EOF
AUTH_USERNAME=${auth_username}
AUTH_PASSWORD=${auth_password}
EOF
fi

print_success "Environment configured"

# Check dependencies
print_step "Checking dependencies..."

check_dependency() {
    if command -v "$1" &> /dev/null; then
        print_success "$1 is installed"
        return 0
    else
        print_warning "$1 is not installed"
        return 1
    fi
}

MISSING_DEPS=false

check_dependency "node" || MISSING_DEPS=true
check_dependency "npm" || MISSING_DEPS=true

if [ "$RUN_SECURITY_ADVANCED" = true ]; then
    check_dependency "nuclei" || print_warning "Nuclei not found (optional)"
    check_dependency "sqlmap" || print_warning "SQLMap not found (optional)"
fi

if [ "$RUN_LOAD" = true ]; then
    check_dependency "k6" || print_warning "k6 not found (optional)"
fi

if [ "$MISSING_DEPS" = true ]; then
    print_error "Some required dependencies are missing"
    read -p "Continue anyway? [y/N]: " continue_anyway
    if [[ ! "$continue_anyway" =~ ^[Yy]$ ]]; then
        exit 1
    fi
fi

################################################################################
# Step 7: Run Tests
################################################################################

print_header "Step 7: Running Tests"

TOTAL_TESTS=0
PASSED_TESTS=0
FAILED_TESTS=0

run_test() {
    local test_name="$1"
    local test_command="$2"
    
    print_step "Running: ${test_name}"
    ((TOTAL_TESTS++))
    
    if eval "$test_command" 2>&1 | tee "${REPORTS_DIR}/${test_name// /-}-${SCAN_ID}.log"; then
        print_success "${test_name} completed successfully"
        ((PASSED_TESTS++))
        return 0
    else
        print_error "${test_name} failed"
        ((FAILED_TESTS++))
        return 1
    fi
}

# E2E Tests
if [ "$RUN_E2E" = true ]; then
    run_test "E2E Tests (Playwright)" "cd ${SCRIPT_DIR} && npm run test:playwright"
fi

# Performance Tests
if [ "$RUN_PERFORMANCE" = true ]; then
    run_test "Performance Tests (Lighthouse)" "cd ${SCRIPT_DIR} && npm run test:lighthouse"
fi

# Basic Security
if [ "$RUN_SECURITY_BASIC" = true ]; then
    run_test "Basic Security Scan (ZAP Baseline)" "cd ${SCRIPT_DIR} && python3 zap/scripts/baseline-scan.py"
fi

# Advanced Security
if [ "$RUN_SECURITY_ADVANCED" = true ]; then
    print_step "Running Advanced Security Tests..."
    
    # Username Enumeration Test
    run_test "Username Enumeration Test" "cd ${SCRIPT_DIR} && node security-tests/username-enumeration-test.js ${FRONTEND_URL}"
    
    # Password Brute Force Test
    run_test "Password Brute Force Test" "cd ${SCRIPT_DIR} && node security-tests/password-brute-force-test.js ${FRONTEND_URL}"
    
    # Database Penetration Test
    run_test "Database Penetration Test" "cd ${SCRIPT_DIR} && node security-tests/database-penetration-test.js ${FRONTEND_URL}"
    
    # External tools (if available)
    if command -v nuclei &> /dev/null; then
        run_test "Vulnerability Scan (Nuclei)" "cd ${SCRIPT_DIR} && python3 pentest/scripts/nuclei-scan.py ${FRONTEND_URL}"
    fi
    
    if command -v sqlmap &> /dev/null; then
        run_test "SQL Injection Scan (SQLMap)" "cd ${SCRIPT_DIR} && python3 pentest/scripts/sqlmap-scan.py ${FRONTEND_URL}"
    fi
fi

# Load Tests
if [ "$RUN_LOAD" = true ]; then
    run_test "Load Tests (k6)" "cd ${SCRIPT_DIR} && k6 run k6/scenarios/load-test.js"
fi

# AI Tests
if [ "$RUN_AI" = true ]; then
    run_test "AI-Powered Tests" "cd ${SCRIPT_DIR} && node ai-testing/ai-test-runner.js"
fi

# Advanced Tests
if [ "$RUN_ADVANCED" = true ]; then
    print_step "Running Advanced Security Tests..."
    
    # SSL/TLS Test
    if [[ "$FRONTEND_URL" == https://* ]]; then
        run_test "SSL/TLS Certificate Test" "cd ${SCRIPT_DIR} && node advanced-tests/ssl-test.js ${FRONTEND_URL}"
    else
        print_warning "Skipping SSL test (not HTTPS)"
    fi
    
    # DNS Test
    run_test "DNS Security Test" "cd ${SCRIPT_DIR} && node advanced-tests/dns-test.js ${FRONTEND_URL}"
    
    # Email Security Test
    run_test "Email Security Test" "cd ${SCRIPT_DIR} && node advanced-tests/email-security-test.js ${FRONTEND_URL}"
fi

# Destructive Tests
if [ "$RUN_DESTRUCTIVE" = true ]; then
    echo ""
    cat << "EOF"
╔══════════════════════════════════════════════════════════════╗
║  ⚠️  STARTING DESTRUCTIVE TESTS ⚠️                          ║
╚══════════════════════════════════════════════════════════════╝
EOF
    echo ""
    sleep 3
    
    # Resource Exhaustion
    run_test "Resource Exhaustion Test" "cd ${SCRIPT_DIR} && node destructive-tests/resource-exhaustion.js ${FRONTEND_URL}"
    
    # Extreme Stress Test
    if command -v k6 &> /dev/null; then
        run_test "Extreme Stress Test" "cd ${SCRIPT_DIR} && k6 run k6/scenarios/destructive-test.js"
    fi
fi

################################################################################
# Step 8: Generate Comprehensive Report
################################################################################

print_header "Step 8: Generating Comprehensive Report"

print_step "Analyzing results and generating report..."

if [ -f "${SCRIPT_DIR}/reporting/generate-comprehensive-report.js" ]; then
    run_test "Report Generation" "cd ${SCRIPT_DIR} && node reporting/generate-comprehensive-report.js"
else
    print_warning "Report generation script not found"
fi

################################################################################
# Step 9: AI Analysis
################################################################################

print_header "Step 9: AI Analysis"

AI_PROMPT_PATH="${REPORTS_DIR}/ai-analysis-prompt-${SCAN_ID}.md"
if [ -f "${SCRIPT_DIR}/ai-prompts/comprehensive-scan-ai-prompt.md" ]; then
    cp "${SCRIPT_DIR}/ai-prompts/comprehensive-scan-ai-prompt.md" "${AI_PROMPT_PATH}"
    print_info "AI analysis prompt created: ${AI_PROMPT_PATH}"
    print_info "Use this prompt with your AI assistant to get detailed analysis"
else
    print_warning "AI prompt template not found"
fi

################################################################################
# Step 10: Summary
################################################################################

print_header "Step 10: Scan Summary"

echo ""
cat << "EOF"
╔══════════════════════════════════════════════════════════════╗
║                    SCAN COMPLETE                             ║
╚══════════════════════════════════════════════════════════════╝
EOF
echo ""

echo -e "${BOLD}Results:${NC}"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "  Total Tests:    ${TOTAL_TESTS}"
echo -e "  Passed:         ${GREEN}${PASSED_TESTS}${NC}"
echo -e "  Failed:         ${RED}${FAILED_TESTS}${NC}"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""

if [ "$FAILED_TESTS" -eq 0 ]; then
    print_success "All tests passed!"
else
    print_warning "Some tests failed. Review the logs for details."
fi

echo ""
echo -e "${BOLD}Reports Location:${NC}"
echo "  ${REPORTS_DIR}"
echo ""

echo -e "${BOLD}Key Files:${NC}"
REPORT_HTML="${REPORTS_DIR}/report-${TIMESTAMP}.html"
REPORT_JSON="${REPORTS_DIR}/report-${TIMESTAMP}.json"
SUMMARY_MD="${REPORTS_DIR}/summary-${TIMESTAMP}.md"

echo "  📊 Comprehensive Report: ${REPORT_HTML}"
echo "  📄 JSON Data:            ${REPORT_JSON}"
echo "  📝 Summary:              ${SUMMARY_MD}"
echo "  🤖 AI Prompt:            ${AI_PROMPT_PATH}"
echo ""

# Open report in browser (optional)
read -p "Open HTML report in browser? [Y/n]: " open_report
if [[ ! "$open_report" =~ ^[Nn]$ ]]; then
    if [ -f "${REPORT_HTML}" ]; then
        if command -v xdg-open &> /dev/null; then
            xdg-open "${REPORT_HTML}"
        elif command -v open &> /dev/null; then
            open "${REPORT_HTML}"
        else
            print_warning "Could not open browser automatically"
        fi
    fi
fi

################################################################################
# Step 11: Next Steps
################################################################################

print_header "Step 11: Next Steps"

echo -e "${BOLD}Recommended Actions:${NC}"
echo ""
echo "1. 📊 Review the comprehensive report"
echo "   ${REPORT_HTML}"
echo ""
echo "2. 🤖 Run AI analysis"
echo "   Copy the AI prompt and paste it to your AI assistant:"
echo "   ${AI_PROMPT_PATH}"
echo ""
echo "3. 🔧 Fix critical issues first"
echo "   Focus on security vulnerabilities and performance bottlenecks"
echo ""
echo "4. ✅ Re-run tests after fixes"
echo "   ./run-ultimate-scan.sh"
echo ""
echo "5. 📈 Track improvements over time"
echo "   Compare reports from different scan runs"
echo ""

print_success "Scan complete! Thank you for using the Ultimate Scanner."
echo ""

exit 0

