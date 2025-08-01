-- Extensions and basic database setup
-- This file runs first during database initialization

-- Enable required extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";
CREATE EXTENSION IF NOT EXISTS "citext";

-- Set timezone
SET timezone = 'UTC';

-- Create custom types
DO $$ BEGIN
    -- User roles enum
    CREATE TYPE user_role AS ENUM ('student', 'parent', 'teacher', 'admin');
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    -- Game types enum
    CREATE TYPE game_type AS ENUM (
        'number_ninja',
        'math_tower_defense', 
        'word_wizard',
        'grammar_guardian',
        'lab_explorer',
        'ecosystem_manager',
        'physics_playground',
        'history_quest'
    );
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    -- Subject enum
    CREATE TYPE subject AS ENUM (
        'math',
        'language_arts',
        'science',
        'social_studies',
        'foreign_language'
    );
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    -- Point transaction types
    CREATE TYPE point_transaction_type AS ENUM (
        'earned_game',
        'earned_streak',
        'earned_achievement',
        'earned_challenge',
        'redeemed_cash',
        'redeemed_digital',
        'redeemed_charity',
        'bonus',
        'penalty',
        'expired'
    );
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    -- Redemption types
    CREATE TYPE redemption_type AS ENUM (
        'cash',
        'digital_reward',
        'educational_content',
        'charity',
        'custom'
    );
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    -- Redemption status
    CREATE TYPE redemption_status AS ENUM (
        'pending_approval',
        'approved',
        'rejected',
        'processing',
        'completed',
        'failed',
        'cancelled'
    );
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    -- Homework types
    CREATE TYPE homework_type AS ENUM (
        'text',
        'image',
        'pdf',
        'worksheet'
    );
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;

DO $$ BEGIN
    -- Processing status
    CREATE TYPE processing_status AS ENUM (
        'pending',
        'processing',
        'completed',
        'failed'
    );
EXCEPTION
    WHEN duplicate_object THEN null;
END $$;