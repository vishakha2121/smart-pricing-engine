# Smart Pricing Engine Makefile

.PHONY: help setup backend frontend db seed train run stop clean test

help:
	@echo "Available commands:"
	@echo "  make setup      - Full project setup"
	@echo "  make backend    - Setup backend only"
	@echo "  make frontend   - Setup frontend only"
	@echo "  make db         - Initialize database"
	@echo "  make seed       - Seed database with sample data"
	@echo "  make train      - Train all ML models"
	@echo "  make run        - Run both backend and frontend"
	@echo "  make stop       - Stop all services"
	@echo "  make clean      - Clean all generated files"
	@echo "  make test       - Run all tests"

setup:
	@echo "Setting up project..."
	@chmod +x scripts/setup.sh
	@./scripts/setup.sh

backend:
	@echo "Setting up backend..."
	@cd backend && python -m venv venv
	@cd backend && source venv/bin/activate && pip install -r requirements.txt

frontend:
	@echo "Setting up frontend..."
	@cd frontend && npm install

db:
	@echo "Initializing database..."
	@cd backend && python -c "from app.database.connection import Base, engine; Base.metadata.create_all(bind=engine)"

seed:
	@echo "Seeding database..."
	@cd backend && python -c "from app.database.seed_data import seed_database; from app.database.connection import SessionLocal; seed_database(SessionLocal())"

train:
	@echo "Training models..."
	@cd backend && python app/ml/train_elasticity.py
	@cd backend && python app/ml/train_demand.py
	@cd backend && python app/ml/rl_agent.py

run:
	@echo "Starting services..."
	@make -j2 run-backend run-frontend

run-backend:
	@cd backend && python run.py

run-frontend:
	@cd frontend && npm start

stop:
	@echo "Stopping services..."
	@-pkill -f "python run.py" 2>/dev/null || true
	@-lsof -ti:3000 | xargs kill 2>/dev/null || true
	@-lsof -ti:8000 | xargs kill 2>/dev/null || true

clean:
	@echo "Cleaning generated files..."
	@find . -type d -name "__pycache__" -exec rm -rf {} + 2>/dev/null || true
	@find . -type f -name "*.pyc" -delete 2>/dev/null || true
	@rm -rf backend/venv backend/*.db backend/app/ml/model_artifacts/*.pkl
	@rm -rf frontend/node_modules frontend/build
	@echo "Clean complete!"

test:
	@echo "Running tests..."
	@cd backend && pytest tests/ -v
	@cd frontend && npm test -- --watchAll=false

docker-up:
	@cd docker && docker-compose up -d

docker-down:
	@cd docker && docker-compose down

docker-build:
	@cd docker && docker-compose build