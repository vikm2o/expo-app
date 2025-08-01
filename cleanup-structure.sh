#!/bin/bash

# EduQuest Project Structure Cleanup Script
# This script organizes the project structure correctly

echo "🧹 EduQuest Project Structure Cleanup"
echo "===================================="

# Check if we're in the right directory
if [ ! -d "backend" ] || [ ! -f "docker-compose.yml" ]; then
    echo "❌ Please run this script from the project root directory"
    exit 1
fi

echo "📁 Current structure detected:"
echo "  - Backend directory: ✅"
echo "  - Docker files: ✅"

# Check for duplicate frontend files
if [ -d "frontend" ] && [ -d "src" ]; then
    echo "⚠️  Duplicate frontend structure detected"
    echo "  - frontend/ directory exists"
    echo "  - src/ directory in root also exists"
    
    # Copy essential files from frontend to root if missing
    if [ ! -f "package.json" ] && [ -f "frontend/package.json" ]; then
        echo "📦 Copying package files to root..."
        cp frontend/package*.json .
        cp frontend/tsconfig.json . 2>/dev/null || true
        cp frontend/app.json . 2>/dev/null || true
        cp -r frontend/assets . 2>/dev/null || true
        echo "✅ Package files copied"
    fi
fi

# Ensure all required files exist
echo ""
echo "🔍 Checking required files..."

required_files=(
    "package.json"
    "package-lock.json"
    "App.tsx"
    "tsconfig.json"
    "app.json"
    "index.ts"
)

missing_files=()
for file in "${required_files[@]}"; do
    if [ -f "$file" ]; then
        echo "  ✅ $file"
    else
        echo "  ❌ $file (missing)"
        missing_files+=("$file")
    fi
done

# Fix missing files
if [ ${#missing_files[@]} -gt 0 ]; then
    echo ""
    echo "🔧 Attempting to fix missing files..."
    
    # Try to copy from frontend directory
    for file in "${missing_files[@]}"; do
        if [ -f "frontend/$file" ]; then
            cp "frontend/$file" .
            echo "  ✅ Copied $file from frontend/"
        fi
    done
    
    # Generate package-lock.json if still missing
    if [ ! -f "package-lock.json" ] && [ -f "package.json" ]; then
        echo "  📦 Generating package-lock.json..."
        npm install --package-lock-only
    fi
fi

# Check directory structure
echo ""
echo "📁 Checking directory structure..."

required_dirs=(
    "src"
    "assets"
    "backend"
    "nginx"
)

for dir in "${required_dirs[@]}"; do
    if [ -d "$dir" ]; then
        echo "  ✅ $dir/"
    else
        echo "  ❌ $dir/ (missing)"
    fi
done

# Summary
echo ""
echo "📊 Summary:"
echo "=========="

if [ -f "package.json" ] && [ -f "App.tsx" ] && [ -d "src" ] && [ -d "backend" ]; then
    echo "✅ Project structure looks good!"
    echo ""
    echo "🚀 Next steps:"
    echo "  1. Run 'make fix' or './docker-fix.sh' to start services"
    echo "  2. Access frontend at http://localhost:8081"
    echo "  3. Access backend at http://localhost:8000"
else
    echo "⚠️  Some issues remain. Please check the missing files above."
    echo ""
    echo "🔧 Try running:"
    echo "  1. './docker-fix.sh' to attempt automated fixes"
    echo "  2. 'make reset' to completely rebuild everything"
fi

echo ""
echo "💡 Tip: The 'frontend/' directory can be removed after verification"
echo "   that all files are properly copied to the root directory."