#!/bin/bash

################################################################################
# Automatic Restore Script
# Restores project and database from backup
# Usage: ./auto-restore.sh <backup-file>
################################################################################

set -e

RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

BACKUP_FILE="$1"

if [ -z "$BACKUP_FILE" ]; then
    echo -e "${RED}Usage: $0 <backup-file>${NC}"
    echo -e "${YELLOW}Example: $0 /path/to/backup_20251118_140857.tar.gz${NC}"
    exit 1
fi

if [ ! -f "$BACKUP_FILE" ]; then
    echo -e "${RED}❌ Backup file not found: $BACKUP_FILE${NC}"
    exit 1
fi

echo -e "\n${BLUE}╔══════════════════════════════════════════════════════════════╗${NC}"
echo -e "${BLUE}║                                                              ║${NC}"
echo -e "${BLUE}║            🔄 AUTOMATIC RESTORE - STARTING 🔄               ║${NC}"
echo -e "${BLUE}║                                                              ║${NC}"
echo -e "${BLUE}╚══════════════════════════════════════════════════════════════╝${NC}\n"

echo -e "${GREEN}Backup File:${NC} $BACKUP_FILE\n"

# Warning
echo -e "${RED}${BOLD}⚠️  WARNING ⚠️${NC}"
echo -e "${YELLOW}This will restore the backup and may overwrite existing files!${NC}"
echo -e "${YELLOW}Make sure you have a recent backup of current state.${NC}\n"

read -p "Type 'YES' to continue: " confirm
if [ "$confirm" != "YES" ]; then
    echo -e "${RED}Restore cancelled${NC}"
    exit 1
fi

# Extract backup
echo -e "\n${YELLOW}📦 Extracting backup...${NC}"
RESTORE_DIR="$(dirname "$BACKUP_FILE")/restore_$(date +%Y%m%d_%H%M%S)"
mkdir -p "$RESTORE_DIR"
tar -xzf "$BACKUP_FILE" -C "$RESTORE_DIR"
echo -e "${GREEN}✅ Backup extracted to: $RESTORE_DIR${NC}"

# Find project directory
PROJECT_DIR=$(find "$RESTORE_DIR" -maxdepth 1 -type d | tail -n 1)

if [ -z "$PROJECT_DIR" ]; then
    echo -e "${RED}❌ Could not find project directory in backup${NC}"
    exit 1
fi

echo -e "\n${YELLOW}📂 Project directory: $PROJECT_DIR${NC}"

# Ask for restore location
echo -e "\n${BLUE}Where do you want to restore the project?${NC}"
read -p "Enter path (or press Enter for current directory): " RESTORE_TARGET

if [ -z "$RESTORE_TARGET" ]; then
    RESTORE_TARGET="$(pwd)/restored_project"
fi

# Copy files
echo -e "\n${YELLOW}📋 Copying files to: $RESTORE_TARGET${NC}"
cp -r "$PROJECT_DIR" "$RESTORE_TARGET"
echo -e "${GREEN}✅ Files copied${NC}"

# Install dependencies
if [ -f "$RESTORE_TARGET/package.json" ]; then
    echo -e "\n${YELLOW}📦 Installing dependencies...${NC}"
    cd "$RESTORE_TARGET"
    npm install --silent
    echo -e "${GREEN}✅ Dependencies installed${NC}"
fi

# Check for database backup
DB_BACKUP=$(find "$RESTORE_DIR" -name "*_mysql_*.sql.gz" -o -name "*_postgresql_*.sql.gz" -o -name "*_mongodb_*.tar.gz" | head -n 1)

if [ -n "$DB_BACKUP" ]; then
    echo -e "\n${YELLOW}💾 Database backup found: $(basename "$DB_BACKUP")${NC}"
    read -p "Do you want to restore the database? [y/N]: " restore_db
    
    if [[ "$restore_db" =~ ^[Yy]$ ]]; then
        echo -e "${YELLOW}📊 Restoring database...${NC}"
        
        if [[ "$DB_BACKUP" == *"mysql"* ]]; then
            read -p "Enter MySQL database name: " db_name
            gunzip -c "$DB_BACKUP" | mysql "$db_name"
            echo -e "${GREEN}✅ MySQL database restored${NC}"
        elif [[ "$DB_BACKUP" == *"postgresql"* ]]; then
            read -p "Enter PostgreSQL database name: " db_name
            gunzip -c "$DB_BACKUP" | psql "$db_name"
            echo -e "${GREEN}✅ PostgreSQL database restored${NC}"
        elif [[ "$DB_BACKUP" == *"mongodb"* ]]; then
            read -p "Enter MongoDB database name: " db_name
            MONGO_DIR="${DB_BACKUP%.tar.gz}"
            tar -xzf "$DB_BACKUP" -C "$(dirname "$DB_BACKUP")"
            mongorestore --db "$db_name" "$MONGO_DIR"
            echo -e "${GREEN}✅ MongoDB database restored${NC}"
        fi
    fi
fi

# Cleanup
echo -e "\n${YELLOW}🧹 Cleaning up temporary files...${NC}"
rm -rf "$RESTORE_DIR"
echo -e "${GREEN}✅ Cleanup complete${NC}"

echo -e "\n${BLUE}╔══════════════════════════════════════════════════════════════╗${NC}"
echo -e "${BLUE}║                   RESTORE SUMMARY                            ║${NC}"
echo -e "${BLUE}╚══════════════════════════════════════════════════════════════╝${NC}\n"
echo -e "${GREEN}📁 Restored to:${NC} $RESTORE_TARGET"
echo -e "${GREEN}📦 Dependencies:${NC} Installed"
if [ -n "$DB_BACKUP" ] && [[ "$restore_db" =~ ^[Yy]$ ]]; then
    echo -e "${GREEN}💾 Database:${NC} Restored"
fi

echo -e "\n${BLUE}╔══════════════════════════════════════════════════════════════╗${NC}"
echo -e "${BLUE}║                                                              ║${NC}"
echo -e "${BLUE}║         ✅ RESTORE COMPLETED SUCCESSFULLY ✅                 ║${NC}"
echo -e "${BLUE}║                                                              ║${NC}"
echo -e "${BLUE}╚══════════════════════════════════════════════════════════════╝${NC}\n"

echo -e "${YELLOW}Next steps:${NC}"
echo -e "  1. cd $RESTORE_TARGET"
echo -e "  2. Configure .env file"
echo -e "  3. Start your application\n"

