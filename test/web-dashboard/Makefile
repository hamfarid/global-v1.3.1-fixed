# Makefile for Ultimate Security Testing Dashboard
# Simplifies common Docker and development tasks

.PHONY: help build up down logs restart clean dev test migrate

help: ## Show this help message
	@echo "Ultimate Security Testing Dashboard - Makefile Commands"
	@echo ""
	@grep -E '^[a-zA-Z_-]+:.*?## .*$$' $(MAKEFILE_LIST) | awk 'BEGIN {FS = ":.*?## "}; {printf "\033[36m%-20s\033[0m %s\n", $$1, $$2}'

build: ## Build Docker images
	docker-compose build

up: ## Start all services
	docker-compose up -d

down: ## Stop all services
	docker-compose down

logs: ## View logs (use: make logs SERVICE=backend)
	docker-compose logs -f $(SERVICE)

restart: ## Restart services (use: make restart SERVICE=backend)
	docker-compose restart $(SERVICE)

ps: ## Show container status
	docker-compose ps

dev: ## Start development environment
	docker-compose -f docker-compose.dev.yml up

dev-down: ## Stop development environment
	docker-compose -f docker-compose.dev.yml down

clean: ## Clean up Docker resources
	docker-compose down -v
	docker system prune -f

test: ## Run tests
	cd backend && npm test

test-frontend: ## Run frontend tests
	cd frontend && npm test

migrate: ## Run database migrations
	cd backend && npm run db:migrate

init-db: ## Initialize database
	cd backend && npm run db:init

health: ## Check service health
	@curl -f http://localhost:4005/api/health || echo "Backend not responding"

install: ## Install all dependencies
	cd frontend && npm install
	cd backend && npm install

build-prod: ## Build for production
	cd frontend && npm run build
	cd backend && npm run build

.DEFAULT_GOAL := help

