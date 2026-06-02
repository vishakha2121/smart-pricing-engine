#!/bin/bash

# Smart Pricing Engine - Setup Script
# This script sets up the entire project environment

set -e

echo "========================================="
echo "Smart Pricing Engine Setup"
echo "========================================="

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Check Python version
echo -e "${YELLOW}Checking Python version...${NC}"
python_version=$(python3 --version 2>&1 | awk '{print $2}')
if [[ $(echo "$python_version" | cut -d. -f1,2) < "3.9" ]]; then
    echo -e "${RED}Python 3.9+ required. Found $python_version${NC}"
    exit 1
fi
echo -e "${GREEN}Python $python_version found${NC}"

# Check Node.js
echo -e "${YELLOW}Checking Node.js version...${NC}"
if command -v node &> /dev/null; then
    node_version=$(node --version)
    echo -e "${GREEN}Node.js $node_version found${NC}"
else
    echo -e "${RED}Node.js not found. Please install Node.js 16+${NC}"
    exit 1
fi

# Create virtual environment
echo -e "${YELLOW}Creating Python virtual environment...${NC}"
cd backend
python3 -m venv venv
source venv/bin/activate

# Install backend dependencies
echo -e "${YELLOW}Installing backend dependencies...${NC}"
pip install --upgrade pip
pip install -r requirements.txt

# Initialize database
echo -e "${YELLOW}Initializing database...${NC}"
python -c "from app.database.connection import Base, engine; Base.metadata.create_all(bind=engine)"
python -c "from app.database.seed_data import seed_database; from app.database.connection import SessionLocal; seed_database(SessionLocal())"

# Train models
echo -e "${YELLOW}Training ML models...${NC}"
python app/ml/train_elasticity.py
python app/ml/train_demand.py
python app/ml/rl_agent.py

deactivate
cd ..

# Install frontend dependencies
echo -e "${YELLOW}Installing frontend dependencies...${NC}"
cd frontend
npm install
cd ..

echo -e "${GREEN}========================================="
echo -e "Setup Complete!"
echo -e "=========================================${NC}"
echo ""
echo "To start the application:"
echo "  Backend:  cd backend && python run.py"
echo "  Frontend: cd frontend && npm start"
echo ""
echo "Or use the start scripts:"
echo "  ./scripts/start_backend.sh"
echo "  ./scripts/start_frontend.sh"