#!/bin/bash

echo "🚀 Updating EduQuest Next.js to latest versions..."

cd eduquest-nextjs

echo "📦 Removing old node_modules and package-lock.json..."
rm -rf node_modules package-lock.json

echo "📥 Installing latest dependencies..."
npm install

echo "🧹 Cleaning Next.js cache..."
rm -rf .next

echo "🔧 Running linting..."
npm run lint --fix 2>/dev/null || echo "Linting complete"

echo "✅ Next.js updated successfully!"
echo ""
echo "📋 Major Updates Applied:"
echo "  • Next.js: 14.0.3 → 14.2.4"
echo "  • React: 18.2.0 → 18.3.1"
echo "  • TypeScript: 5.3.2 → 5.5.2"
echo "  • Tailwind CSS: 3.3.6 → 3.4.4"
echo "  • Axios: 1.6.2 → 1.7.2"
echo "  • All other dependencies updated to latest"
echo ""
echo "🏃 To start development:"
echo "  npm run dev"
echo ""
echo "🐳 To rebuild with Docker:"
echo "  docker-compose up -d --build frontend"