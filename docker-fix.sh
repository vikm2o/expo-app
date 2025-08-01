#!/bin/bash

# EduQuest Docker Fix Script
# This script fixes common Docker issues

echo "🔧 EduQuest Docker Fix Script"
echo "================================"

# Check if Docker is running
if ! docker info > /dev/null 2>&1; then
    echo "❌ Docker is not running. Please start Docker first."
    exit 1
fi

echo "✅ Docker is running"

# Check if .env file exists
if [ ! -f .env ]; then
    echo "📄 Creating .env file from template..."
    cp .env.docker .env 2>/dev/null || echo "# Environment variables
EXPO_PUBLIC_API_URL=http://localhost:8000/api/v1
DATABASE_URL=postgresql://eduquest_user:eduquest_password@localhost:5432/eduquest
BACKEND_CORS_ORIGINS=http://localhost:8081,http://localhost:19006
SECRET_KEY=your-super-secret-key-change-in-production
ENVIRONMENT=development" > .env
    echo "✅ .env file created"
else
    echo "✅ .env file exists"
fi

# Check if package.json exists in root
if [ ! -f package.json ]; then
    echo "❌ package.json not found in root directory"
    echo "📦 Checking for frontend directory..."
    
    if [ -f frontend/package.json ]; then
        echo "📦 Found package files in frontend/ directory, copying to root..."
        cp frontend/package*.json .
        cp frontend/tsconfig.json . 2>/dev/null || true
        cp frontend/app.json . 2>/dev/null || true
        cp -r frontend/assets . 2>/dev/null || true
        echo "✅ Files copied to root directory"
    else
        echo "❌ No package.json found. Please ensure the project is set up correctly."
        exit 1
    fi
fi

# Check if package-lock.json exists
if [ ! -f package-lock.json ]; then
    echo "📦 Generating package-lock.json..."
    npm install --package-lock-only
    echo "✅ package-lock.json created"
else
    echo "✅ package-lock.json exists"
fi

# Clean up any existing containers and volumes
echo "🧹 Cleaning up existing containers..."
docker-compose down -v --remove-orphans 2>/dev/null || true

# Remove any dangling images
echo "🗑️ Removing dangling images..."
docker image prune -f

# Rebuild containers without cache
echo "🏗️ Rebuilding containers..."
docker-compose build --no-cache

# Start services
echo "🚀 Starting services..."
docker-compose up -d

# Wait for services to be ready
echo "⏳ Waiting for services to start..."
sleep 10

# Check service health
echo "🏥 Checking service health..."

# Check PostgreSQL
if docker-compose exec -T postgres pg_isready -U eduquest_user > /dev/null 2>&1; then
    echo "✅ PostgreSQL is ready"
else
    echo "❌ PostgreSQL is not ready"
fi

# Check Redis
if docker-compose exec -T redis redis-cli ping | grep -q PONG; then
    echo "✅ Redis is ready"
else
    echo "❌ Redis is not ready"
fi

# Check backend
if curl -f http://localhost:8000/health > /dev/null 2>&1; then
    echo "✅ Backend is ready"
else
    echo "⏳ Backend is starting up..."
fi

# Check frontend
if curl -f http://localhost:8081 > /dev/null 2>&1; then
    echo "✅ Frontend is ready"
else
    echo "⏳ Frontend is starting up..."
fi

echo ""
echo "🎉 Setup complete!"
echo ""
echo "🌐 Access your application:"
echo "   Frontend: http://localhost:8081"
echo "   Backend:  http://localhost:8000"
echo "   API Docs: http://localhost:8000/docs"
echo ""
echo "📊 Database commands:"
echo "   make db-test   - Test database connection"
echo "   make db-stats  - View database statistics"
echo ""
echo "📋 Useful commands:"
echo "   make logs      - View all logs"
echo "   make down      - Stop all services"
echo "   make reset     - Reset everything"