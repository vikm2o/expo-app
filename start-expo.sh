#!/bin/sh

echo "🔍 Checking for react-hook-form..."
if ! npm list react-hook-form >/dev/null 2>&1; then
    echo "📦 Installing react-hook-form..."
    npm install react-hook-form --legacy-peer-deps
fi

echo "🔍 Checking for @hookform/resolvers..."
if ! npm list @hookform/resolvers >/dev/null 2>&1; then
    echo "📦 Installing @hookform/resolvers..."
    npm install @hookform/resolvers --legacy-peer-deps
fi

echo "🔍 Checking for yup..."
if ! npm list yup >/dev/null 2>&1; then
    echo "📦 Installing yup..."
    npm install yup --legacy-peer-deps
fi

echo "🧹 Clearing Metro cache..."
rm -rf node_modules/.cache
rm -rf .expo/web/cache

echo "🚀 Starting Expo..."
npx expo start --web --port 8081 --host localhost --clear