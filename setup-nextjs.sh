#!/bin/bash

echo "🚀 Setting up EduQuest Next.js frontend..."

cd eduquest-nextjs

# Install dependencies
echo "📦 Installing dependencies..."
npm install

echo "✅ Next.js setup complete!"
echo ""
echo "To start development:"
echo "  cd eduquest-nextjs"
echo "  npm run dev"
echo ""
echo "To build and run with Docker:"
echo "  docker-compose up -d --build frontend"
echo ""
echo "🌐 The app will be available at:"
echo "  - Development: http://localhost:3000"
echo "  - Production: http://localhost:3000"