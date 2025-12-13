#!/bin/bash

###############################################################################
#                                                                             #
#                     AUTOMATIC BACKUP SCRIPT                                 #
#                                                                             #
#  Creates a complete backup of the project before running destructive tests  #
#  Excludes: node_modules, .env, .git, logs, temp files                      #
#                                                                             #
###############################################################################

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
PURPLE='\033[0;35m'
CYAN='\033[0;36m'
NC='\033[0m' # No Color

# Configuration
TIMESTAMP=$(date +"%Y%m%d_%H%M%S")
PROJECT_DIR="${1:-$(pwd)}"
BACKUP_DIR="${2:-$(pwd)/backups}"
BACKUP_NAME="backup_${TIMESTAMP}"
BACKUP_PATH="${BACKUP_DIR}/${BACKUP_NAME}"

# Ensure backup directory exists
mkdir -p "${BACKUP_DIR}"

echo ""
echo "╔══════════════════════════════════════════════════════════════╗"
echo "║                                                              ║"
echo "║              🔄 AUTOMATIC BACKUP - STARTING 🔄              ║"
echo "║                                                              ║"
echo "╚══════════════════════════════════════════════════════════════╝"
echo ""

echo -e "${CYAN}Project Directory:${NC} ${PROJECT_DIR}"
echo -e "${CYAN}Backup Directory:${NC} ${BACKUP_DIR}"
echo -e "${CYAN}Backup Name:${NC} ${BACKUP_NAME}"
echo ""

# Function to format bytes
format_bytes() {
    local bytes=$1
    if [ $bytes -lt 1024 ]; then
        echo "${bytes}B"
    elif [ $bytes -lt 1048576 ]; then
        echo "$((bytes / 1024))KB"
    elif [ $bytes -lt 1073741824 ]; then
        echo "$((bytes / 1048576))MB"
    else
        echo "$((bytes / 1073741824))GB"
    fi
}

# Calculate project size (excluding node_modules)
echo -e "${YELLOW}📊 Calculating project size...${NC}"
PROJECT_SIZE=$(du -sb "${PROJECT_DIR}" --exclude=node_modules --exclude=.git --exclude=backups 2>/dev/null | cut -f1)
PROJECT_SIZE_FORMATTED=$(format_bytes $PROJECT_SIZE)
echo -e "${GREEN}   Project size: ${PROJECT_SIZE_FORMATTED}${NC}"
echo ""

# Check available disk space
AVAILABLE_SPACE=$(df "${BACKUP_DIR}" | tail -1 | awk '{print $4}')
AVAILABLE_SPACE_BYTES=$((AVAILABLE_SPACE * 1024))
AVAILABLE_SPACE_FORMATTED=$(format_bytes $AVAILABLE_SPACE_BYTES)

echo -e "${YELLOW}💾 Available disk space: ${AVAILABLE_SPACE_FORMATTED}${NC}"

if [ $PROJECT_SIZE -gt $AVAILABLE_SPACE_BYTES ]; then
    echo -e "${RED}❌ ERROR: Not enough disk space for backup!${NC}"
    echo -e "${RED}   Required: ${PROJECT_SIZE_FORMATTED}${NC}"
    echo -e "${RED}   Available: ${AVAILABLE_SPACE_FORMATTED}${NC}"
    exit 1
fi

echo -e "${GREEN}✅ Sufficient disk space available${NC}"
echo ""

# Create backup
echo -e "${YELLOW}📦 Creating backup...${NC}"
echo ""

# Create temporary exclusion file
EXCLUDE_FILE=$(mktemp)
cat > "${EXCLUDE_FILE}" << 'EOF'
node_modules
.env
.env.local
.env.production
.env.development
.git
.gitignore
backups
*.log
logs
temp
tmp
.DS_Store
*.tmp
*.swp
*.swo
*~
.cache
dist
build
coverage
.nyc_output
EOF

# Count files to backup
echo -e "${CYAN}Scanning files...${NC}"
TOTAL_FILES=$(find "${PROJECT_DIR}" -type f 2>/dev/null | wc -l)
echo -e "${CYAN}   Total files in project: ${TOTAL_FILES}${NC}"

# Create tar archive with progress
echo ""
echo -e "${YELLOW}Creating compressed archive...${NC}"

# Use tar with compression
tar --exclude-from="${EXCLUDE_FILE}" \
    -czf "${BACKUP_PATH}.tar.gz" \
    -C "$(dirname "${PROJECT_DIR}")" \
    "$(basename "${PROJECT_DIR}")" \
    2>/dev/null

BACKUP_STATUS=$?

# Remove temporary exclusion file
rm -f "${EXCLUDE_FILE}"

if [ $BACKUP_STATUS -eq 0 ]; then
    # Get backup file size
    BACKUP_SIZE=$(stat -f%z "${BACKUP_PATH}.tar.gz" 2>/dev/null || stat -c%s "${BACKUP_PATH}.tar.gz" 2>/dev/null)
    BACKUP_SIZE_FORMATTED=$(format_bytes $BACKUP_SIZE)
    
    # Calculate compression ratio
    COMPRESSION_RATIO=$((100 - (BACKUP_SIZE * 100 / PROJECT_SIZE)))
    
    echo ""
    echo -e "${GREEN}✅ Backup created successfully!${NC}"
    echo ""
    echo "╔══════════════════════════════════════════════════════════════╗"
    echo "║                     BACKUP SUMMARY                           ║"
    echo "╚══════════════════════════════════════════════════════════════╝"
    echo ""
    echo -e "${CYAN}📁 Backup Location:${NC}"
    echo -e "   ${BACKUP_PATH}.tar.gz"
    echo ""
    echo -e "${CYAN}📊 Statistics:${NC}"
    echo -e "   Original Size:     ${PROJECT_SIZE_FORMATTED}"
    echo -e "   Backup Size:       ${BACKUP_SIZE_FORMATTED}"
    echo -e "   Compression:       ${COMPRESSION_RATIO}%"
    echo -e "   Timestamp:         ${TIMESTAMP}"
    echo ""
    
    # Create backup manifest
    MANIFEST_FILE="${BACKUP_PATH}_manifest.txt"
    cat > "${MANIFEST_FILE}" << MANIFEST_EOF
╔══════════════════════════════════════════════════════════════╗
║                     BACKUP MANIFEST                          ║
╚══════════════════════════════════════════════════════════════╝

Backup Name:        ${BACKUP_NAME}
Creation Date:      $(date)
Project Directory:  ${PROJECT_DIR}
Backup File:        ${BACKUP_PATH}.tar.gz

Statistics:
  Original Size:    ${PROJECT_SIZE_FORMATTED}
  Backup Size:      ${BACKUP_SIZE_FORMATTED}
  Compression:      ${COMPRESSION_RATIO}%
  Total Files:      ${TOTAL_FILES}

Excluded Items:
  - node_modules/
  - .env files
  - .git/
  - logs/
  - temp files
  - build artifacts

Restoration Command:
  tar -xzf ${BACKUP_PATH}.tar.gz -C /path/to/restore/

Verification:
  MD5: $(md5sum "${BACKUP_PATH}.tar.gz" 2>/dev/null | cut -d' ' -f1 || md5 -q "${BACKUP_PATH}.tar.gz" 2>/dev/null)

Notes:
  - This backup was created automatically before destructive tests
  - Restore this backup if tests cause issues
  - Remember to run 'npm install' after restoration

╔══════════════════════════════════════════════════════════════╗
║                  RESTORATION INSTRUCTIONS                    ║
╚══════════════════════════════════════════════════════════════╝

1. Extract the backup:
   tar -xzf ${BACKUP_PATH}.tar.gz -C /path/to/restore/

2. Navigate to the restored directory:
   cd /path/to/restore/$(basename "${PROJECT_DIR}")

3. Install dependencies:
   npm install

4. Restore environment files:
   - Copy your .env files manually (they were excluded from backup)

5. Verify the restoration:
   npm test

MANIFEST_EOF
    
    echo -e "${CYAN}📄 Manifest created:${NC}"
    echo -e "   ${MANIFEST_FILE}"
    echo ""
    
    # List recent backups
    echo -e "${CYAN}📚 Recent Backups:${NC}"
    ls -lh "${BACKUP_DIR}"/*.tar.gz 2>/dev/null | tail -5 | awk '{printf "   %s  %s  %s\n", $9, $5, $6" "$7}'
    echo ""
    
    # Cleanup old backups (keep last 5)
    BACKUP_COUNT=$(ls -1 "${BACKUP_DIR}"/backup_*.tar.gz 2>/dev/null | wc -l)
    if [ $BACKUP_COUNT -gt 5 ]; then
        echo -e "${YELLOW}🧹 Cleaning up old backups (keeping last 5)...${NC}"
        ls -t "${BACKUP_DIR}"/backup_*.tar.gz | tail -n +6 | xargs rm -f
        ls -t "${BACKUP_DIR}"/backup_*_manifest.txt | tail -n +6 | xargs rm -f
        echo -e "${GREEN}✅ Cleanup complete${NC}"
        echo ""
    fi
    
    echo -e "${GREEN}╔══════════════════════════════════════════════════════════════╗${NC}"
    echo -e "${GREEN}║                                                              ║${NC}"
    echo -e "${GREEN}║              ✅ BACKUP COMPLETED SUCCESSFULLY ✅             ║${NC}"
    echo -e "${GREEN}║                                                              ║${NC}"
    echo -e "${GREEN}╚══════════════════════════════════════════════════════════════╝${NC}"
    echo ""
    
    # Export backup path for parent script
    echo "${BACKUP_PATH}.tar.gz"
    exit 0
    
else
    echo ""
    echo -e "${RED}❌ ERROR: Backup failed!${NC}"
    echo -e "${RED}   Please check disk space and permissions${NC}"
    echo ""
    exit 1
fi

