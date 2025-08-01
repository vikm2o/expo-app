# 🐳 Docker Setup Guide for EduQuest

This guide will help you set up the complete EduQuest application using Docker Compose with PostgreSQL, Redis, FastAPI backend, and Expo frontend.

## 📋 Prerequisites

- **Docker** (v20.10+) and **Docker Compose** (v2.0+)
- **Git** for cloning the repository
- **Make** (optional, for convenience commands)

### Install Docker

#### Ubuntu/Debian
```bash
# Update package index
sudo apt-get update

# Install Docker
curl -fsSL https://get.docker.com -o get-docker.sh
sudo sh get-docker.sh

# Install Docker Compose
sudo apt-get install docker-compose-plugin

# Add user to docker group
sudo usermod -aG docker $USER
newgrp docker
```

#### macOS
```bash
# Install Docker Desktop from https://docker.com/products/docker-desktop
# Or using Homebrew
brew install --cask docker
```

#### Windows
Download and install Docker Desktop from https://docker.com/products/docker-desktop

## 🚀 Quick Start

### 1. Clone and Setup Environment
```bash
# Clone the repository (if not already done)
git clone <repository-url>
cd expo-app

# Copy environment file
cp .env.docker .env

# Optional: Edit .env with your API keys
nano .env
```

### 2. Start All Services
```bash
# Using Make (recommended)
make dev

# Or using Docker Compose directly
docker-compose up
```

### 3. Access the Application
- **Frontend (Expo Web)**: http://localhost:8081
- **Backend API**: http://localhost:8000
- **API Documentation**: http://localhost:8000/docs
- **Database Admin**: http://localhost:5050 (when using tools profile)

## 🛠️ Available Commands

### Using Make (Recommended)
```bash
# Start development environment
make dev

# Start in background
make up

# Stop all services
make down

# View logs
make logs

# Reset everything (clean + rebuild)
make reset

# Start with database admin tools
make tools

# Production mode with Nginx
make prod
```

### Using Docker Compose Directly
```bash
# Development mode
docker-compose up

# Background mode
docker-compose up -d

# Stop services
docker-compose down

# View logs
docker-compose logs -f

# Rebuild containers
docker-compose build

# Start specific service
docker-compose up backend
```

## 🏗️ Service Architecture

### Services Overview
| Service | Port | Purpose |
|---------|------|---------|
| **PostgreSQL** | 5432 | Main database |
| **Redis** | 6379 | Cache & sessions |
| **Backend** | 8000 | FastAPI application |
| **Frontend** | 8081 | Expo web interface |
| **Nginx** | 80 | Reverse proxy (prod) |
| **pgAdmin** | 5050 | Database admin (tools) |

### Container Details

#### PostgreSQL
- **Image**: `postgres:15-alpine`
- **Database**: `eduquest`
- **User**: `eduquest_user`
- **Password**: `eduquest_password`
- **Volume**: `postgres_data`

#### Redis
- **Image**: `redis:7-alpine`
- **Password**: `eduquest_redis_password`
- **Volume**: `redis_data`

#### Backend (FastAPI)
- **Build**: `./backend/Dockerfile`
- **Environment**: Development with auto-reload
- **Volumes**: Source code mounted for hot reload
- **Dependencies**: All Python packages from requirements.txt

#### Frontend (Expo)
- **Build**: `./Dockerfile.frontend`
- **Environment**: Development mode with hot reload
- **Ports**: Multiple ports for Expo dev server
- **Volumes**: Source code mounted for hot reload

## 🔧 Environment Configuration

### Required Environment Variables

Copy `.env.docker` to `.env` and configure:

```bash
# API Keys (Optional for basic functionality)
OPENAI_API_KEY=your-openai-api-key-here
ANTHROPIC_API_KEY=your-anthropic-api-key-here

# Payment Processing (Optional)
STRIPE_SECRET_KEY=your-stripe-secret-key-here
STRIPE_WEBHOOK_SECRET=your-stripe-webhook-secret-here

# AWS (Optional - for file storage)
AWS_ACCESS_KEY_ID=your-aws-access-key-here
AWS_SECRET_ACCESS_KEY=your-aws-secret-key-here
S3_BUCKET_NAME=eduquest-assets
```

### Database Configuration
Database settings are pre-configured in `docker-compose.yml`:
- **Host**: `postgres`
- **Port**: `5432`
- **Database**: `eduquest`
- **User**: `eduquest_user`
- **Password**: `eduquest_password`

## 📊 Database Setup

The database is automatically initialized when the PostgreSQL container starts for the first time. This includes:

- ✅ **Extensions**: UUID, crypto, and text search extensions
- ✅ **Custom Types**: Enums for user roles, game types, etc.
- ✅ **Tables**: Complete schema with foreign keys and constraints
- ✅ **Indexes**: Performance indexes for common queries
- ✅ **Triggers**: Automated operations (streaks, points, timestamps)
- ✅ **Views**: Convenient views for analytics and reporting
- ✅ **Functions**: Utility functions for game logic and calculations
- ✅ **Seed Data**: Sample games, achievements, rewards, and test users

### Database Commands
```bash
# Check database status
make db-test

# View database statistics
make db-stats

# Reinitialize database (if needed)
make db-init

# Reset database (WARNING: deletes all data)
make db-reset

# Clean up old data (90+ days)
make db-cleanup
```

### Test Users
The database comes pre-populated with test users (password: `admin123`):

| Role | Username | Email | Purpose |
|------|----------|-------|---------|
| Admin | admin | admin@eduquest.com | System administration |
| Student | student1 | student1@test.com | Alice Johnson (Grade 5) |
| Student | student2 | student2@test.com | Bob Smith (Grade 7) |
| Student | student3 | student3@test.com | Carol Davis (Grade 3) |
| Parent | parent1 | parent1@test.com | Mary Johnson |
| Parent | parent2 | parent2@test.com | John Smith |
| Teacher | teacher1 | teacher1@test.com | Dr. Sarah Wilson |

### Manual Database Operations
```bash
# Access database shell
make shell-db

# View database logs
make logs-db

# Access pgAdmin (start with tools profile)
make tools
# Then visit http://localhost:5050
# Email: admin@eduquest.com
# Password: admin123
```

## 🧪 Testing the Setup

### Health Checks
```bash
# Check all services
make health

# Or manually test endpoints
curl http://localhost:8000/health     # Backend
curl http://localhost:8081            # Frontend
```

### Test User Registration
1. Visit http://localhost:8081
2. Click "I'm a Student"
3. Fill registration form
4. Login with created credentials

### Test API Directly
```bash
# Register a user
curl -X POST "http://localhost:8000/api/v1/auth/register" \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "username": "testuser",
    "full_name": "Test User",
    "password": "password123",
    "role": "student",
    "grade_level": 5
  }'

# Login
curl -X POST "http://localhost:8000/api/v1/auth/login" \
  -H "Content-Type: application/x-www-form-urlencoded" \
  -d "username=testuser&password=password123"
```

## 🐛 Troubleshooting

### Common Issues

#### Port Already in Use
```bash
# Check what's using the port
sudo lsof -i :8000  # or :8081, :5432

# Stop conflicting services
sudo service postgresql stop  # if PostgreSQL is running locally
```

#### Container Build Failures
```bash
# Clean Docker cache
docker system prune -a

# Rebuild without cache
docker-compose build --no-cache
```

#### Database Connection Issues
```bash
# Check PostgreSQL container logs
make logs-db

# Restart database
docker-compose restart postgres

# Reset database volume
docker-compose down -v
docker-compose up postgres
```

#### Frontend Not Loading
```bash
# Check frontend logs
make logs-frontend

# Clear npm cache in container
docker-compose exec frontend npm cache clean --force

# Rebuild frontend
docker-compose build frontend
```

### Service-Specific Debugging

#### Backend Issues
```bash
# Access backend container
make shell-backend

# Check Python environment
python --version
pip list

# Test database connection
python -c "from app.db.session import engine; print(engine.execute('SELECT 1').scalar())"
```

#### Frontend Issues
```bash
# Access frontend container
make shell-frontend

# Check Node environment
node --version
npm --version

# Test Expo CLI
npx expo --version
```

## 🚀 Production Deployment

### Using Production Profile
```bash
# Start production environment
make prod

# Or with Docker Compose
docker-compose -f docker-compose.yml -f docker-compose.prod.yml up -d
```

### Production Differences
- Nginx reverse proxy on port 80
- Optimized builds
- Production environment variables
- No source code mounting
- Gunicorn instead of Uvicorn for backend

## 📝 Development Workflow

### Hot Reload Development
1. Start services: `make dev`
2. Edit backend code → Changes reflected immediately
3. Edit frontend code → Expo reloads automatically
4. Database changes → Create migration and run `make db-migrate`

### Adding New Dependencies

#### Backend (Python)
```bash
# Add to requirements.txt
echo "new-package==1.0.0" >> backend/requirements.txt

# Rebuild backend container
docker-compose build backend
```

#### Frontend (Node.js)
```bash
# Add package to package.json
npm install new-package

# Rebuild frontend container
docker-compose build frontend
```

## 📊 Monitoring & Logs

### View Logs
```bash
# All services
make logs

# Specific service
make logs-backend
make logs-frontend
make logs-db
```

### Service Status
```bash
# Docker Compose status
docker-compose ps

# Individual container status
docker ps
```

## 🔒 Security Notes

### Development Security
- Default passwords are used (change for production)
- CORS is permissive for development
- Debug mode is enabled

### Production Security
- Change all default passwords
- Configure proper CORS origins
- Use HTTPS with SSL certificates
- Enable firewall rules
- Use Docker secrets for sensitive data

## 📈 Performance Optimization

### Development
- Source code is mounted for hot reload
- Debug mode enabled
- No optimization

### Production
- Code is built into containers
- Multi-stage builds for smaller images
- Production-optimized configurations
- Nginx for static file serving

## 🆘 Getting Help

### Debug Information
```bash
# System information
docker version
docker-compose version

# Service health
make health

# Container resource usage
docker stats
```

### Log Collection
```bash
# Export all logs
docker-compose logs > eduquest-logs.txt

# Export specific service logs
docker-compose logs backend > backend-logs.txt
```

For additional help, check the main README.md or create an issue in the repository.