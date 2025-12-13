#!/bin/bash

echo "========================================="
echo "Installing Advanced Testing Tools"
echo "========================================="

# Colors
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Check OS
if [[ "$OSTYPE" == "linux-gnu"* ]]; then
    OS="linux"
elif [[ "$OSTYPE" == "darwin"* ]]; then
    OS="mac"
else
    echo -e "${RED}Unsupported OS${NC}"
    exit 1
fi

# Install Nuclei
echo -e "\n${YELLOW}Installing Nuclei...${NC}"
if command -v nuclei &> /dev/null; then
    echo -e "${GREEN}✓ Nuclei already installed${NC}"
else
    if [ "$OS" == "mac" ]; then
        brew install nuclei
    else
        GO111MODULE=on go install -v github.com/projectdiscovery/nuclei/v3/cmd/nuclei@latest
    fi
    echo -e "${GREEN}✓ Nuclei installed${NC}"
fi

# Update Nuclei templates
echo -e "\n${YELLOW}Updating Nuclei templates...${NC}"
nuclei -update-templates
echo -e "${GREEN}✓ Nuclei templates updated${NC}"

# Install SQLMap
echo -e "\n${YELLOW}Installing SQLMap...${NC}"
if command -v sqlmap &> /dev/null; then
    echo -e "${GREEN}✓ SQLMap already installed${NC}"
else
    if [ "$OS" == "mac" ]; then
        brew install sqlmap
    else
        sudo apt-get update
        sudo apt-get install -y sqlmap
    fi
    echo -e "${GREEN}✓ SQLMap installed${NC}"
fi

# Install Nikto
echo -e "\n${YELLOW}Installing Nikto...${NC}"
if command -v nikto &> /dev/null; then
    echo -e "${GREEN}✓ Nikto already installed${NC}"
else
    if [ "$OS" == "mac" ]; then
        brew install nikto
    else
        sudo apt-get install -y nikto
    fi
    echo -e "${GREEN}✓ Nikto installed${NC}"
fi

# Install WPScan (if testing WordPress)
echo -e "\n${YELLOW}Installing WPScan...${NC}"
if command -v wpscan &> /dev/null; then
    echo -e "${GREEN}✓ WPScan already installed${NC}"
else
    if [ "$OS" == "mac" ]; then
        brew install wpscan
    else
        sudo gem install wpscan
    fi
    echo -e "${GREEN}✓ WPScan installed${NC}"
fi

# Install Subfinder
echo -e "\n${YELLOW}Installing Subfinder...${NC}"
if command -v subfinder &> /dev/null; then
    echo -e "${GREEN}✓ Subfinder already installed${NC}"
else
    GO111MODULE=on go install -v github.com/projectdiscovery/subfinder/v2/cmd/subfinder@latest
    echo -e "${GREEN}✓ Subfinder installed${NC}"
fi

# Install httpx
echo -e "\n${YELLOW}Installing httpx...${NC}"
if command -v httpx &> /dev/null; then
    echo -e "${GREEN}✓ httpx already installed${NC}"
else
    GO111MODULE=on go install -v github.com/projectdiscovery/httpx/cmd/httpx@latest
    echo -e "${GREEN}✓ httpx installed${NC}"
fi

# Install nmap
echo -e "\n${YELLOW}Installing nmap...${NC}"
if command -v nmap &> /dev/null; then
    echo -e "${GREEN}✓ nmap already installed${NC}"
else
    if [ "$OS" == "mac" ]; then
        brew install nmap
    else
        sudo apt-get install -y nmap
    fi
    echo -e "${GREEN}✓ nmap installed${NC}"
fi

# Install masscan
echo -e "\n${YELLOW}Installing masscan...${NC}"
if command -v masscan &> /dev/null; then
    echo -e "${GREEN}✓ masscan already installed${NC}"
else
    if [ "$OS" == "mac" ]; then
        brew install masscan
    else
        sudo apt-get install -y masscan
    fi
    echo -e "${GREEN}✓ masscan installed${NC}"
fi

# Install Redis CLI (for cache testing)
echo -e "\n${YELLOW}Installing Redis CLI...${NC}"
if command -v redis-cli &> /dev/null; then
    echo -e "${GREEN}✓ Redis CLI already installed${NC}"
else
    if [ "$OS" == "mac" ]; then
        brew install redis
    else
        sudo apt-get install -y redis-tools
    fi
    echo -e "${GREEN}✓ Redis CLI installed${NC}"
fi

# Install PostgreSQL client (for database testing)
echo -e "\n${YELLOW}Installing PostgreSQL client...${NC}"
if command -v psql &> /dev/null; then
    echo -e "${GREEN}✓ PostgreSQL client already installed${NC}"
else
    if [ "$OS" == "mac" ]; then
        brew install postgresql
    else
        sudo apt-get install -y postgresql-client
    fi
    echo -e "${GREEN}✓ PostgreSQL client installed${NC}"
fi

# Install MySQL client (for database testing)
echo -e "\n${YELLOW}Installing MySQL client...${NC}"
if command -v mysql &> /dev/null; then
    echo -e "${GREEN}✓ MySQL client already installed${NC}"
else
    if [ "$OS" == "mac" ]; then
        brew install mysql-client
    else
        sudo apt-get install -y mysql-client
    fi
    echo -e "${GREEN}✓ MySQL client installed${NC}"
fi

echo -e "\n${GREEN}=========================================${NC}"
echo -e "${GREEN}All tools installed successfully!${NC}"
echo -e "${GREEN}=========================================${NC}"

# Verify installations
echo -e "\n${YELLOW}Verifying installations...${NC}"
echo "Nuclei: $(nuclei -version 2>&1 | head -n 1)"
echo "SQLMap: $(sqlmap --version 2>&1 | head -n 1)"
echo "Nikto: $(nikto -Version 2>&1 | head -n 1)"
echo "nmap: $(nmap --version 2>&1 | head -n 1)"
echo "Redis CLI: $(redis-cli --version 2>&1)"

echo -e "\n${GREEN}✓ Setup complete!${NC}"

