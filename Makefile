# EduQuest Docker Management

.PHONY: help build up down restart logs clean dev prod tools reset

# Default target
help:
	@echo "EduQuest Docker Commands:"
	@echo "  make build     - Build all containers"
	@echo "  make up        - Start all services"
	@echo "  make down      - Stop all services"
	@echo "  make restart   - Restart all services"
	@echo "  make logs      - Show logs for all services"
	@echo "  make clean     - Clean up containers, networks, and volumes"
	@echo "  make dev       - Start development environment"
	@echo "  make prod      - Start production environment with nginx"
	@echo "  make tools     - Start with database admin tools"
	@echo "  make reset     - Reset everything (clean + build + up)"
	@echo ""
	@echo "Individual service commands:"
	@echo "  make logs-backend   - Show backend logs"
	@echo "  make logs-frontend  - Show frontend logs"
	@echo "  make logs-db        - Show database logs"
	@echo "  make shell-backend  - Access backend container shell"
	@echo "  make shell-db       - Access database container shell"
	@echo ""
	@echo "Database commands:"
	@echo "  make db-init        - Initialize database with schema and seed data"
	@echo "  make db-reset       - Reset database (WARNING: deletes all data)"
	@echo "  make db-stats       - Show database statistics"
	@echo "  make db-test        - Test database connection"
	@echo "  make db-cleanup     - Clean up old data"
	@echo ""
	@echo "Troubleshooting:"
	@echo "  make fix            - Run automated fix script"
	@echo "  make troubleshoot   - Show system status and common solutions"

# Build all containers
build:
	docker-compose build

# Start development environment
up:
	docker-compose up -d

# Start development with logs
dev:
	docker-compose up

# Start production environment with nginx
prod:
	docker-compose --profile production up -d

# Start with database admin tools
tools:
	docker-compose --profile tools up -d

# Stop all services
down:
	docker-compose down

# Restart all services
restart:
	docker-compose restart

# Show logs for all services
logs:
	docker-compose logs -f

# Show logs for specific services
logs-backend:
	docker-compose logs -f backend

logs-frontend:
	docker-compose logs -f frontend

logs-db:
	docker-compose logs -f postgres

logs-redis:
	docker-compose logs -f redis

# Access container shells
shell-backend:
	docker-compose exec backend bash

shell-frontend:
	docker-compose exec frontend sh

shell-db:
	docker-compose exec postgres psql -U eduquest_user -d eduquest

shell-redis:
	docker-compose exec redis redis-cli

# Clean up everything
clean:
	docker-compose down -v --remove-orphans
	docker system prune -f
	docker volume prune -f

# Reset everything
reset: clean build up

# Backend testing
test-config:
	docker-compose exec backend python test_config.py

# Database operations
db-migrate:
	docker-compose exec backend alembic upgrade head

db-seed:
	docker-compose exec backend python -c "from app.db.init_db import init_db; from app.db.session import SessionLocal; db = SessionLocal(); init_db(db)"

db-init:
	docker-compose exec backend python manage_db.py init

db-reset:
	docker-compose exec backend python manage_db.py reset

db-stats:
	docker-compose exec backend python manage_db.py stats

db-test:
	docker-compose exec backend python manage_db.py test

db-cleanup:
	docker-compose exec backend python manage_db.py cleanup

# Health checks
health:
	@echo "Checking service health..."
	@docker-compose ps
	@echo ""
	@echo "Backend health:"
	@curl -f http://localhost:8000/health 2>/dev/null && echo "✅ Backend OK" || echo "❌ Backend Failed"
	@echo "Frontend health:"
	@curl -f http://localhost:8081 2>/dev/null && echo "✅ Frontend OK" || echo "❌ Frontend Failed"
	@echo "Database health:"
	@docker-compose exec postgres pg_isready -U eduquest_user 2>/dev/null && echo "✅ Database OK" || echo "❌ Database Failed"

# Install dependencies
install:
	npm install
	cd backend && pip install -r requirements.txt

# Fix Docker issues
fix:
	./docker-fix.sh

# Clean up project structure
cleanup-structure:
	./cleanup-structure.sh

# Quick troubleshooting
troubleshoot:
	@echo "🔍 EduQuest Troubleshooting"
	@echo "=========================="
	@echo "Docker Status:"
	@docker --version 2>/dev/null || echo "❌ Docker not installed"
	@docker-compose --version 2>/dev/null || echo "❌ Docker Compose not installed"
	@docker info >/dev/null 2>&1 && echo "✅ Docker is running" || echo "❌ Docker is not running"
	@echo ""
	@echo "Services Status:"
	@docker-compose ps 2>/dev/null || echo "❌ No services running"
	@echo ""
	@echo "Common Solutions:"
	@echo "  make fix       - Run automated fix script"
	@echo "  make reset     - Reset everything"
	@echo "  make clean     - Clean up containers and volumes"