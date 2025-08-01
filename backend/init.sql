-- Initialize database for EduQuest
-- This script runs when the PostgreSQL container starts for the first time

\echo 'Starting EduQuest database initialization...'

-- Run all SQL setup files in order
\i /docker-entrypoint-initdb.d/sql/01_extensions.sql
\i /docker-entrypoint-initdb.d/sql/02_tables.sql
\i /docker-entrypoint-initdb.d/sql/03_indexes.sql
\i /docker-entrypoint-initdb.d/sql/04_triggers.sql
\i /docker-entrypoint-initdb.d/sql/05_seed_data.sql
\i /docker-entrypoint-initdb.d/sql/06_views.sql
\i /docker-entrypoint-initdb.d/sql/07_functions.sql

\echo 'EduQuest database initialization completed successfully!'

-- Display some basic statistics
\echo 'Database Statistics:'
SELECT 'Users' as table_name, COUNT(*) as record_count FROM users
UNION ALL
SELECT 'Games', COUNT(*) FROM games
UNION ALL
SELECT 'Achievements', COUNT(*) FROM achievements
UNION ALL
SELECT 'Digital Rewards', COUNT(*) FROM digital_rewards
UNION ALL
SELECT 'Game Templates', COUNT(*) FROM game_templates;