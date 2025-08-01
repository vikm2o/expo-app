#!/usr/bin/env python3
"""
Database management script for EduQuest
Provides utilities for database operations and maintenance
"""

import asyncio
import sys
from pathlib import Path
from sqlalchemy import text
from sqlalchemy.orm import Session
from app.db.session import SessionLocal, engine
from app.core.config import settings
from app.db.init_db import init_db


def run_sql_file(session: Session, file_path: Path) -> None:
    """Execute SQL commands from a file."""
    if not file_path.exists():
        print(f"❌ SQL file not found: {file_path}")
        return
    
    print(f"📄 Executing SQL file: {file_path.name}")
    try:
        with open(file_path, 'r') as f:
            sql_content = f.read()
        
        # Split by semicolon but handle multi-line statements
        statements = []
        current_statement = []
        
        for line in sql_content.split('\n'):
            line = line.strip()
            if line.startswith('--') or line.startswith('\\'):
                continue
            
            current_statement.append(line)
            
            if line.endswith(';'):
                statement = ' '.join(current_statement).strip()
                if statement and statement != ';':
                    statements.append(statement)
                current_statement = []
        
        # Execute each statement
        successful = 0
        for statement in statements:
            try:
                session.execute(text(statement))
                successful += 1
            except Exception as e:
                print(f"⚠️  Warning in statement: {str(e)[:100]}...")
                continue
        
        session.commit()
        print(f"✅ Executed {successful}/{len(statements)} statements successfully")
        
    except Exception as e:
        session.rollback()
        print(f"❌ Error executing SQL file: {e}")


def init_database():
    """Initialize the database with all tables, data, and functions."""
    print("🚀 Initializing EduQuest database...")
    
    sql_dir = Path(__file__).parent / "sql"
    sql_files = [
        "01_extensions.sql",
        "02_tables.sql", 
        "03_indexes.sql",
        "04_triggers.sql",
        "05_seed_data.sql",
        "06_views.sql",
        "07_functions.sql"
    ]
    
    with SessionLocal() as session:
        for sql_file in sql_files:
            file_path = sql_dir / sql_file
            run_sql_file(session, file_path)
        
        # Run the application's init_db function
        print("🔧 Running application initialization...")
        init_db(session)
    
    print("✅ Database initialization completed!")


def reset_database():
    """Reset the database by dropping all tables and recreating them."""
    print("⚠️  Resetting database - this will DELETE ALL DATA!")
    response = input("Are you sure? Type 'yes' to continue: ")
    
    if response.lower() != 'yes':
        print("❌ Database reset cancelled")
        return
    
    print("🗑️  Dropping all tables...")
    
    with SessionLocal() as session:
        # Drop all tables (in reverse dependency order)
        drop_tables = [
            "user_achievements",
            "achievements", 
            "redemptions",
            "digital_rewards",
            "points_history",
            "daily_streaks",
            "user_points",
            "game_sessions",
            "generated_questions",
            "homework_submissions",
            "game_templates",
            "games",
            "child_parent_associations", 
            "users"
        ]
        
        for table in drop_tables:
            try:
                session.execute(text(f"DROP TABLE IF EXISTS {table} CASCADE"))
                print(f"  ✅ Dropped table: {table}")
            except Exception as e:
                print(f"  ⚠️  Warning dropping {table}: {e}")
        
        # Drop views
        views = [
            "recent_activity_feed",
            "homework_analytics", 
            "leaderboard",
            "parent_child_overview",
            "subject_progress",
            "daily_activity",
            "game_performance",
            "user_stats"
        ]
        
        for view in views:
            try:
                session.execute(text(f"DROP VIEW IF EXISTS {view} CASCADE"))
                print(f"  ✅ Dropped view: {view}")
            except Exception as e:
                print(f"  ⚠️  Warning dropping view {view}: {e}")
        
        # Drop functions
        session.execute(text("DROP FUNCTION IF EXISTS calculate_game_points CASCADE"))
        session.execute(text("DROP FUNCTION IF EXISTS get_streak_multiplier CASCADE"))
        session.execute(text("DROP FUNCTION IF EXISTS add_user_points CASCADE"))
        session.execute(text("DROP FUNCTION IF EXISTS check_user_achievements CASCADE"))
        session.execute(text("DROP FUNCTION IF EXISTS get_user_dashboard CASCADE"))
        session.execute(text("DROP FUNCTION IF EXISTS get_leaderboard CASCADE"))
        session.execute(text("DROP FUNCTION IF EXISTS cleanup_old_data CASCADE"))
        
        # Drop custom types
        custom_types = [
            "user_role",
            "game_type", 
            "subject",
            "point_transaction_type",
            "redemption_type",
            "redemption_status",
            "homework_type",
            "processing_status"
        ]
        
        for custom_type in custom_types:
            try:
                session.execute(text(f"DROP TYPE IF EXISTS {custom_type} CASCADE"))
                print(f"  ✅ Dropped type: {custom_type}")
            except Exception as e:
                print(f"  ⚠️  Warning dropping type {custom_type}: {e}")
        
        session.commit()
    
    print("🔄 Reinitializing database...")
    init_database()


def show_stats():
    """Show database statistics."""
    print("📊 EduQuest Database Statistics")
    print("=" * 40)
    
    with SessionLocal() as session:
        stats_queries = [
            ("Users", "SELECT COUNT(*) FROM users"),
            ("Students", "SELECT COUNT(*) FROM users WHERE role = 'student'"),
            ("Parents", "SELECT COUNT(*) FROM users WHERE role = 'parent'"),
            ("Teachers", "SELECT COUNT(*) FROM users WHERE role = 'teacher'"),
            ("Games", "SELECT COUNT(*) FROM games"),
            ("Game Sessions", "SELECT COUNT(*) FROM game_sessions"),
            ("Completed Sessions", "SELECT COUNT(*) FROM game_sessions WHERE is_completed = true"),
            ("Achievements", "SELECT COUNT(*) FROM achievements"),
            ("User Achievements", "SELECT COUNT(*) FROM user_achievements WHERE is_completed = true"),
            ("Digital Rewards", "SELECT COUNT(*) FROM digital_rewards"),
            ("Redemptions", "SELECT COUNT(*) FROM redemptions"),
            ("Homework Submissions", "SELECT COUNT(*) FROM homework_submissions"),
        ]
        
        for label, query in stats_queries:
            try:
                result = session.execute(text(query)).scalar()
                print(f"{label:20}: {result:,}")
            except Exception as e:
                print(f"{label:20}: Error - {e}")
        
        print("\n🎯 Recent Activity (Last 7 days)")
        print("-" * 40)
        
        try:
            # Active users in last 7 days
            result = session.execute(text("""
                SELECT COUNT(DISTINCT user_id) 
                FROM game_sessions 
                WHERE started_at >= NOW() - INTERVAL '7 days'
            """)).scalar()
            print(f"Active Users        : {result:,}")
            
            # Games played in last 7 days
            result = session.execute(text("""
                SELECT COUNT(*) 
                FROM game_sessions 
                WHERE started_at >= NOW() - INTERVAL '7 days'
            """)).scalar()
            print(f"Games Played        : {result:,}")
            
            # Points earned in last 7 days
            result = session.execute(text("""
                SELECT COALESCE(SUM(points), 0)
                FROM points_history 
                WHERE created_at >= NOW() - INTERVAL '7 days' AND points > 0
            """)).scalar()
            print(f"Points Earned       : {result:,}")
            
        except Exception as e:
            print(f"Error getting recent activity: {e}")


def test_connection():
    """Test database connection."""
    print("🔌 Testing database connection...")
    
    try:
        with SessionLocal() as session:
            result = session.execute(text("SELECT version()")).scalar()
            print(f"✅ Connection successful!")
            print(f"📊 PostgreSQL Version: {result}")
            
            # Test a simple query
            user_count = session.execute(text("SELECT COUNT(*) FROM users")).scalar()
            print(f"👥 Total users in database: {user_count}")
            
    except Exception as e:
        print(f"❌ Connection failed: {e}")
        print(f"🔧 Connection URL: {settings.DATABASE_URL}")


def cleanup_old_data(days: int = 90):
    """Clean up old data from the database."""
    print(f"🧹 Cleaning up data older than {days} days...")
    
    with SessionLocal() as session:
        try:
            result = session.execute(
                text("SELECT cleanup_old_data(:days)"),
                {"days": days}
            ).scalar()
            session.commit()
            print(f"✅ Cleaned up {result} old records")
        except Exception as e:
            session.rollback()
            print(f"❌ Error during cleanup: {e}")


def main():
    """Main CLI interface."""
    if len(sys.argv) < 2:
        print("🎮 EduQuest Database Management Tool")
        print("\nUsage: python manage_db.py <command>")
        print("\nAvailable commands:")
        print("  init     - Initialize database with all tables and seed data")
        print("  reset    - Reset database (WARNING: deletes all data)")
        print("  stats    - Show database statistics")
        print("  test     - Test database connection")
        print("  cleanup  - Clean up old data (default: 90 days)")
        print("  help     - Show this help message")
        return
    
    command = sys.argv[1].lower()
    
    if command == "init":
        init_database()
    elif command == "reset":
        reset_database()
    elif command == "stats":
        show_stats()
    elif command == "test":
        test_connection()
    elif command == "cleanup":
        days = int(sys.argv[2]) if len(sys.argv) > 2 else 90
        cleanup_old_data(days)
    elif command == "help":
        main()
    else:
        print(f"❌ Unknown command: {command}")
        print("Run 'python manage_db.py help' for available commands")


if __name__ == "__main__":
    main()