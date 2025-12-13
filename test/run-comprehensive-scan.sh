#!/bin/bash

################################################################################
# Comprehensive Security & Performance Scanner
# Interactive script to run all testing tools with AI guidance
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
║   🔍 Comprehensive Security & Performance Scanner 🔍        ║
║                                                              ║
║   AI-Powered Testing Suite                                  ║
║   Version: 2.0.0                                            ║
║                                                              ║
╚══════════════════════════════════════════════════════════════╝
EOF

echo ""
print_info "This script will run comprehensive tests on your application"
print_info "Including: Security, Performance, Accessibility, and more"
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
    
    # Default IP
    read -p "Enter IP address [default: 127.0.0.1]: " ip_address
    ip_address=${ip_address:-127.0.0.1}
    
    # Frontend port
    read -p "Enter frontend port [default: 5502]: " frontend_port
    frontend_port=${frontend_port:-5502}
    
    # Backend port
    read -p "Enter backend port [default: 5002]: " backend_port
    backend_port=${backend_port:-5002}
    
    # Construct URLs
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
needs_auth=${needs_auth:-n}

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

echo -e "${BOLD}Select tests to run:${NC}"
echo "1) Quick Scan (Essential tests only - ~5 min)"
echo "2) Standard Scan (Recommended tests - ~15 min)"
echo "3) Full Scan (All tests including penetration - ~30 min)"
echo "4) Custom (Select individual tests)"
read -p "Enter choice [1-4]: " scan_type

case $scan_type in
    1)
        RUN_E2E=true
        RUN_PERFORMANCE=true
        RUN_SECURITY_BASIC=true
        RUN_SECURITY_ADVANCED=false
        RUN_LOAD=false
        RUN_AI=false
        ;;
    2)
        RUN_E2E=true
        RUN_PERFORMANCE=true
        RUN_SECURITY_BASIC=true
        RUN_SECURITY_ADVANCED=true
        RUN_LOAD=true
        RUN_AI=false
        ;;
    3)
        RUN_E2E=true
        RUN_PERFORMANCE=true
        RUN_SECURITY_BASIC=true
        RUN_SECURITY_ADVANCED=true
        RUN_LOAD=true
        RUN_AI=true
        ;;
    4)
        read -p "Run E2E tests? [Y/n]: " run_e2e
        RUN_E2E=$([[ "$run_e2e" =~ ^[Nn]$ ]] && echo false || echo true)
        
        read -p "Run Performance tests? [Y/n]: " run_perf
        RUN_PERFORMANCE=$([[ "$run_perf" =~ ^[Nn]$ ]] && echo false || echo true)
        
        read -p "Run Basic Security scan? [Y/n]: " run_sec_basic
        RUN_SECURITY_BASIC=$([[ "$run_sec_basic" =~ ^[Nn]$ ]] && echo false || echo true)
        
        read -p "Run Advanced Security scan (Penetration)? [y/N]: " run_sec_adv
        RUN_SECURITY_ADVANCED=$([[ "$run_sec_adv" =~ ^[Yy]$ ]] && echo true || echo false)
        
        read -p "Run Load tests? [y/N]: " run_load
        RUN_LOAD=$([[ "$run_load" =~ ^[Yy]$ ]] && echo true || echo false)
        
        read -p "Run AI-powered tests? [y/N]: " run_ai
        RUN_AI=$([[ "$run_ai" =~ ^[Yy]$ ]] && echo true || echo false)
        ;;
esac

print_success "Test selection complete"

################################################################################
# Step 4: Confirmation
################################################################################

print_header "Step 4: Confirmation"

echo -e "${BOLD}Scan Configuration:${NC}"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "Target:"
echo "  Frontend: ${FRONTEND_URL}"
echo "  Backend:  ${BACKEND_URL}"
echo ""
echo "Tests:"
echo "  E2E Tests:              $([ "$RUN_E2E" = true ] && echo '✅' || echo '❌')"
echo "  Performance Tests:      $([ "$RUN_PERFORMANCE" = true ] && echo '✅' || echo '❌')"
echo "  Basic Security:         $([ "$RUN_SECURITY_BASIC" = true ] && echo '✅' || echo '❌')"
echo "  Advanced Security:      $([ "$RUN_SECURITY_ADVANCED" = true ] && echo '✅' || echo '❌')"
echo "  Load Tests:             $([ "$RUN_LOAD" = true ] && echo '✅' || echo '❌')"
echo "  AI Tests:               $([ "$RUN_AI" = true ] && echo '✅' || echo '❌')"
echo ""
echo "Authentication:           $([ "$HAS_AUTH" = true ] && echo '✅ Enabled' || echo '❌ Disabled')"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""

read -p "Proceed with scan? [Y/n]: " confirm
confirm=${confirm:-y}

if [[ ! "$confirm" =~ ^[Yy]$ ]]; then
    print_warning "Scan cancelled by user"
    exit 0
fi

################################################################################
# Step 5: Environment Setup
################################################################################

print_header "Step 5: Environment Setup"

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
    if command -v $1 &> /dev/null; then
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

if [ "$MISSING_DEPS" = true ]; then
    print_error "Some required dependencies are missing"
    read -p "Continue anyway? [y/N]: " continue_anyway
    if [[ ! "$continue_anyway" =~ ^[Yy]$ ]]; then
        exit 1
    fi
fi

################################################################################
# Step 6: Run Tests
################################################################################

print_header "Step 6: Running Tests"

TOTAL_TESTS=0
PASSED_TESTS=0
FAILED_TESTS=0

# Function to run test
run_test() {
    local test_name=$1
    local test_command=$2
    
    print_step "Running: ${test_name}"
    TOTAL_TESTS=$((TOTAL_TESTS + 1))
    
    if eval "$test_command"; then
        print_success "${test_name} completed successfully"
        PASSED_TESTS=$((PASSED_TESTS + 1))
        return 0
    else
        print_error "${test_name} failed"
        FAILED_TESTS=$((FAILED_TESTS + 1))
        return 1
    fi
}

# E2E Tests
if [ "$RUN_E2E" = true ]; then
    run_test "E2E Tests (Playwright)" \
        "cd ${SCRIPT_DIR} && npm run test:playwright 2>&1 | tee ${REPORTS_DIR}/e2e-${SCAN_ID}.log"
fi

# Performance Tests
if [ "$RUN_PERFORMANCE" = true ]; then
    run_test "Performance Tests (Lighthouse)" \
        "cd ${SCRIPT_DIR} && npm run test:lighthouse 2>&1 | tee ${REPORTS_DIR}/performance-${SCAN_ID}.log"
fi

# Basic Security
if [ "$RUN_SECURITY_BASIC" = true ]; then
    run_test "Basic Security Scan (ZAP Baseline)" \
        "cd ${SCRIPT_DIR} && python3 zap/scripts/baseline-scan.py 2>&1 | tee ${REPORTS_DIR}/security-basic-${SCAN_ID}.log"
fi

# Advanced Security
if [ "$RUN_SECURITY_ADVANCED" = true ]; then
    if command -v nuclei &> /dev/null; then
        run_test "Vulnerability Scan (Nuclei)" \
            "cd ${SCRIPT_DIR} && python3 pentest/scripts/nuclei-scan.py ${FRONTEND_URL} 2>&1 | tee ${REPORTS_DIR}/nuclei-${SCAN_ID}.log"
    fi
    
    if command -v sqlmap &> /dev/null; then
        run_test "SQL Injection Scan (SQLMap)" \
            "cd ${SCRIPT_DIR} && python3 pentest/scripts/sqlmap-scan.py ${FRONTEND_URL} 2>&1 | tee ${REPORTS_DIR}/sqlmap-${SCAN_ID}.log"
    fi
fi

# Load Tests
if [ "$RUN_LOAD" = true ]; then
    run_test "Load Tests (k6)" \
        "cd ${SCRIPT_DIR} && k6 run k6/scenarios/load-test.js 2>&1 | tee ${REPORTS_DIR}/load-${SCAN_ID}.log"
fi

# AI Tests
if [ "$RUN_AI" = true ]; then
    run_test "AI-Powered Tests" \
        "cd ${SCRIPT_DIR} && node ai-testing/ai-test-runner.js 2>&1 | tee ${REPORTS_DIR}/ai-${SCAN_ID}.log"
fi

################################################################################
# Step 7: Generate Comprehensive Report
################################################################################

print_header "Step 7: Generating Comprehensive Report"

print_step "Analyzing results and generating report..."

node "${SCRIPT_DIR}/reporting/generate-comprehensive-report.js" 2>&1 | tee "${REPORTS_DIR}/report-generation-${SCAN_ID}.log"

print_success "Report generated"

################################################################################
# Step 8: AI Analysis (with embedded prompt)
################################################################################

print_header "Step 8: AI Analysis"

# Create AI prompt file
cat > "${REPORTS_DIR}/ai-analysis-prompt-${SCAN_ID}.md" << 'EOFPROMPT'
# AI Testing Analysis Prompt

## Your Role
You are an expert security and performance analyst. Analyze the comprehensive test results and provide actionable insights.

## Analysis Tasks

### 1. Security Analysis
- Review all security scan results
- Identify critical vulnerabilities
- Prioritize fixes by severity and impact
- Provide specific remediation steps

### 2. Performance Analysis
- Analyze performance metrics
- Identify bottlenecks
- Suggest optimization strategies
- Provide performance budget recommendations

### 3. Code Quality Analysis
- Review test coverage
- Identify code smells
- Suggest refactoring opportunities
- Recommend best practices

### 4. Risk Assessment
- Calculate overall risk score
- Identify high-risk areas
- Provide risk mitigation strategies
- Create action plan

## Output Format

### Executive Summary
- Overall health score (0-100)
- Critical issues count
- High priority recommendations (top 5)

### Detailed Findings
For each issue:
- **Severity:** Critical/High/Medium/Low
- **Category:** Security/Performance/Accessibility/Quality
- **Description:** What is the issue?
- **Impact:** What's the business/technical impact?
- **Remediation:** Step-by-step fix
- **Timeline:** Recommended fix timeline

### Action Plan
Prioritized list of actions with:
- Priority (P0/P1/P2/P3)
- Estimated effort (hours/days)
- Dependencies
- Success criteria

### Recommendations
- Quick wins (< 1 day)
- Short-term improvements (1-7 days)
- Long-term enhancements (> 7 days)

## Analysis Guidelines

1. **Be Specific:** Provide exact file names, line numbers, and code snippets
2. **Be Actionable:** Every finding must have clear remediation steps
3. **Be Prioritized:** Focus on high-impact, low-effort fixes first
4. **Be Realistic:** Consider resource constraints and business priorities
5. **Be Comprehensive:** Cover all aspects (security, performance, quality)

## Data Sources
- E2E test results
- Performance metrics (Lighthouse)
- Security scan results (ZAP, Nuclei, SQLMap)
- Load test results (k6)
- Code coverage reports
- Accessibility audit results

## Success Criteria
- All critical vulnerabilities addressed
- Performance score > 90
- Security score > 85
- Accessibility score > 95
- Zero high-severity issues

EOFPROMPT

print_info "AI analysis prompt created: ${REPORTS_DIR}/ai-analysis-prompt-${SCAN_ID}.md"
print_info "Use this prompt with your AI assistant to get detailed analysis"

################################################################################
# Step 9: Summary
################################################################################

print_header "Step 9: Scan Summary"

echo ""
echo -e "${BOLD}╔══════════════════════════════════════════════════════════════╗${NC}"
echo -e "${BOLD}║                    SCAN COMPLETE                             ║${NC}"
echo -e "${BOLD}╔══════════════════════════════════════════════════════════════╗${NC}"
echo ""
echo -e "${BOLD}Results:${NC}"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "  Total Tests:    ${TOTAL_TESTS}"
echo "  Passed:         ${GREEN}${PASSED_TESTS}${NC}"
echo "  Failed:         ${RED}${FAILED_TESTS}${NC}"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""

if [ $FAILED_TESTS -eq 0 ]; then
    echo -e "${GREEN}${BOLD}✅ All tests passed!${NC}"
else
    echo -e "${YELLOW}${BOLD}⚠️  Some tests failed. Review the logs for details.${NC}"
fi

echo ""
echo -e "${BOLD}Reports Location:${NC}"
echo "  ${REPORTS_DIR}"
echo ""
echo -e "${BOLD}Key Files:${NC}"
echo "  📊 Comprehensive Report: ${REPORTS_DIR}/report-${TIMESTAMP}.html"
echo "  📄 JSON Data:            ${REPORTS_DIR}/report-${TIMESTAMP}.json"
echo "  📝 Summary:              ${REPORTS_DIR}/summary-${TIMESTAMP}.md"
echo "  🤖 AI Prompt:            ${REPORTS_DIR}/ai-analysis-prompt-${SCAN_ID}.md"
echo ""

# Open report in browser (optional)
if command -v xdg-open &> /dev/null; then
    read -p "Open HTML report in browser? [Y/n]: " open_report
    open_report=${open_report:-y}
    if [[ "$open_report" =~ ^[Yy]$ ]]; then
        xdg-open "${REPORTS_DIR}/report-${TIMESTAMP}.html" 2>/dev/null &
    fi
elif command -v open &> /dev/null; then
    read -p "Open HTML report in browser? [Y/n]: " open_report
    open_report=${open_report:-y}
    if [[ "$open_report" =~ ^[Yy]$ ]]; then
        open "${REPORTS_DIR}/report-${TIMESTAMP}.html" 2>/dev/null &
    fi
fi

################################################################################
# Step 10: Next Steps
################################################################################

print_header "Step 10: Next Steps"

echo -e "${BOLD}Recommended Actions:${NC}"
echo ""
echo "1. 📊 Review the comprehensive report"
echo "   ${REPORTS_DIR}/report-${TIMESTAMP}.html"
echo ""
echo "2. 🤖 Run AI analysis"
echo "   Copy the AI prompt and paste it to your AI assistant:"
echo "   ${REPORTS_DIR}/ai-analysis-prompt-${SCAN_ID}.md"
echo ""
echo "3. 🔧 Fix critical issues first"
echo "   Focus on security vulnerabilities and performance bottlenecks"
echo ""
echo "4. ✅ Re-run tests after fixes"
echo "   ./run-comprehensive-scan.sh"
echo ""
echo "5. 📈 Track improvements over time"
echo "   Compare reports from different scan runs"
echo ""

print_success "Scan complete! Thank you for using the Comprehensive Scanner."
echo ""

exit 0

