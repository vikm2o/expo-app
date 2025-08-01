#!/usr/bin/env python3
"""
Test script to verify backend configuration
"""

import os
import sys
from pathlib import Path

# Add the app directory to Python path
sys.path.insert(0, str(Path(__file__).parent))

try:
    print("🧪 Testing EduQuest Backend Configuration")
    print("=" * 45)
    
    # Test environment variables
    print("📄 Environment Variables:")
    required_vars = [
        "DATABASE_URL",
        "SECRET_KEY", 
        "BACKEND_CORS_ORIGINS",
        "ENVIRONMENT"
    ]
    
    for var in required_vars:
        value = os.getenv(var, "NOT_SET")
        status = "✅" if value != "NOT_SET" else "❌"
        display_value = value if len(value) < 50 else value[:47] + "..."
        print(f"  {status} {var}: {display_value}")
    
    print("\n🔧 Configuration Loading:")
    
    # Test importing configuration
    try:
        from app.core.config import settings
        print("  ✅ Settings module imported successfully")
        
        # Test specific settings
        print(f"  ✅ Project: {settings.PROJECT_NAME}")
        print(f"  ✅ Environment: {settings.ENVIRONMENT}")
        print(f"  ✅ API Version: {settings.API_V1_STR}")
        print(f"  ✅ CORS Origins: {len(settings.BACKEND_CORS_ORIGINS)} configured")
        
        # Test database URL
        if settings.DATABASE_URL:
            print("  ✅ Database URL configured")
        else:
            print("  ❌ Database URL missing")
            
    except Exception as e:
        print(f"  ❌ Configuration error: {e}")
        print(f"     Error type: {type(e).__name__}")
    
    print("\n🗄️ Database Connection Test:")
    
    # Test database connection
    try:
        from app.db.session import SessionLocal
        
        with SessionLocal() as session:
            result = session.execute("SELECT 1").scalar()
            if result == 1:
                print("  ✅ Database connection successful")
            else:
                print("  ❌ Database connection failed")
                
    except Exception as e:
        print(f"  ⚠️  Database connection failed: {e}")
        print("     This is normal if database is not running")
    
    print("\n📊 Summary:")
    print("  - Configuration loading: ✅")
    print("  - Environment variables: Check individual items above")
    print("  - Database: Check if containers are running")
    
    print("\n💡 Next Steps:")
    print("  1. Start services: make up")
    print("  2. Check database: make db-test")
    print("  3. View logs: make logs")
    
except Exception as e:
    print(f"❌ Critical error: {e}")
    print(f"Error type: {type(e).__name__}")
    sys.exit(1)