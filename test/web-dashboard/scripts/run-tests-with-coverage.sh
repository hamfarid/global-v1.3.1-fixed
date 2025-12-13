#!/bin/bash

# Script to run all tests with coverage verification
# Ensures coverage >= 80%

set -e

echo "🧪 Running tests with coverage verification..."
echo "=============================================="

# Colors
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

COVERAGE_THRESHOLD=80

# Function to check coverage
check_coverage() {
    local dir=$1
    local name=$2
    
    echo ""
    echo "📊 Checking $name coverage..."
    
    if [ ! -f "$dir/tests/coverage/coverage-summary.json" ]; then
        echo -e "${RED}❌ Coverage file not found for $name${NC}"
        return 1
    fi
    
    # Extract coverage percentage
    COVERAGE=$(node -e "const fs=require('fs'); const data=JSON.parse(fs.readFileSync('$dir/tests/coverage/coverage-summary.json')); console.log(data.total.lines.pct)")
    
    echo "   Coverage: ${COVERAGE}%"
    
    # Compare with threshold
    if (( $(echo "$COVERAGE < $COVERAGE_THRESHOLD" | bc -l) )); then
        echo -e "${RED}❌ Coverage ${COVERAGE}% is below ${COVERAGE_THRESHOLD}% threshold${NC}"
        return 1
    else
        echo -e "${GREEN}✅ Coverage ${COVERAGE}% meets ${COVERAGE_THRESHOLD}% threshold${NC}"
        return 0
    fi
}

# Backend tests
echo ""
echo "🔧 Running backend tests..."
cd backend
npm run test:coverage || {
    echo -e "${RED}❌ Backend tests failed${NC}"
    exit 1
}
cd ..

check_coverage "backend" "Backend" || exit 1

# Frontend tests
echo ""
echo "🎨 Running frontend tests..."
cd frontend
npm run test:coverage || {
    echo -e "${RED}❌ Frontend tests failed${NC}"
    exit 1
}
cd ..

check_coverage "frontend" "Frontend" || exit 1

# Summary
echo ""
echo "=============================================="
echo -e "${GREEN}✅ All tests passed with coverage >= ${COVERAGE_THRESHOLD}%${NC}"
echo "=============================================="

