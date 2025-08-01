#!/bin/bash

echo "🔧 Fixing frontend dependencies..."

# Stop the frontend container
docker-compose stop frontend

# Remove the frontend container and its volumes
docker-compose rm -f frontend
docker volume rm expo-app_node_modules 2>/dev/null || true

# Remove local node_modules if it exists
rm -rf node_modules

# Install dependencies locally first
echo "📦 Installing dependencies locally..."
npm install --legacy-peer-deps

# Rebuild and start the frontend
echo "🚀 Rebuilding frontend container..."
docker-compose up -d --build frontend

echo "✅ Frontend fix complete!"
echo "📱 Access the app at http://localhost:8081"