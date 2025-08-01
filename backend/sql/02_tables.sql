-- Create all database tables
-- This file creates the main database schema

-- Users table
CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    username VARCHAR(100) UNIQUE NOT NULL,
    full_name VARCHAR(255) NOT NULL,
    hashed_password VARCHAR(255) NOT NULL,
    role user_role DEFAULT 'student' NOT NULL,
    is_active BOOLEAN DEFAULT true,
    is_superuser BOOLEAN DEFAULT false,
    avatar_url VARCHAR(500),
    date_of_birth TIMESTAMP WITH TIME ZONE,
    grade_level INTEGER CHECK (grade_level >= 1 AND grade_level <= 12),
    phone_number VARCHAR(20),
    payment_method_id VARCHAR(255),
    school_name VARCHAR(255),
    subject_specialization VARCHAR(255),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE
);

-- Child-Parent associations
CREATE TABLE IF NOT EXISTS child_parent_associations (
    id SERIAL PRIMARY KEY,
    child_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    parent_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    relationship_type VARCHAR(50) DEFAULT 'parent',
    approval_required BOOLEAN DEFAULT true,
    spending_limit DECIMAL(10,2) DEFAULT 0.0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(child_id, parent_id)
);

-- Games table
CREATE TABLE IF NOT EXISTS games (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    game_type game_type NOT NULL,
    subject subject NOT NULL,
    description TEXT NOT NULL,
    min_grade INTEGER DEFAULT 1,
    max_grade INTEGER DEFAULT 12,
    difficulty_range JSONB DEFAULT '{"min": 1, "max": 5}',
    thumbnail_url VARCHAR(500),
    is_active BOOLEAN DEFAULT true,
    is_ar_enabled BOOLEAN DEFAULT false,
    base_points INTEGER DEFAULT 10,
    time_limit_seconds INTEGER DEFAULT 300,
    config_template JSONB,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE
);

-- Game templates
CREATE TABLE IF NOT EXISTS game_templates (
    id SERIAL PRIMARY KEY,
    game_id INTEGER NOT NULL REFERENCES games(id) ON DELETE CASCADE,
    topic VARCHAR(255) NOT NULL,
    difficulty INTEGER DEFAULT 1,
    config JSONB NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Homework submissions
CREATE TABLE IF NOT EXISTS homework_submissions (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    teacher_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
    title VARCHAR(255),
    subject VARCHAR(100) NOT NULL,
    topic VARCHAR(255),
    grade_level INTEGER NOT NULL,
    homework_type homework_type NOT NULL,
    raw_text TEXT,
    image_url VARCHAR(500),
    file_url VARCHAR(500),
    processing_status processing_status DEFAULT 'pending',
    ai_analysis JSONB,
    detected_questions JSONB,
    suggested_games JSONB,
    source VARCHAR(50) DEFAULT 'manual',
    due_date TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    processed_at TIMESTAMP WITH TIME ZONE
);

-- Generated questions
CREATE TABLE IF NOT EXISTS generated_questions (
    id SERIAL PRIMARY KEY,
    homework_submission_id INTEGER NOT NULL REFERENCES homework_submissions(id) ON DELETE CASCADE,
    question_text TEXT NOT NULL,
    question_type VARCHAR(50) NOT NULL,
    correct_answer VARCHAR(500) NOT NULL,
    answer_options JSONB,
    difficulty INTEGER DEFAULT 1,
    points_value INTEGER DEFAULT 20,
    suggested_game_type VARCHAR(100) NOT NULL,
    game_config JSONB,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Game sessions
CREATE TABLE IF NOT EXISTS game_sessions (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    game_id INTEGER NOT NULL REFERENCES games(id) ON DELETE CASCADE,
    homework_submission_id INTEGER REFERENCES homework_submissions(id) ON DELETE SET NULL,
    started_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    ended_at TIMESTAMP WITH TIME ZONE,
    duration_seconds INTEGER,
    score INTEGER DEFAULT 0,
    accuracy DECIMAL(5,4) DEFAULT 0.0,
    questions_answered INTEGER DEFAULT 0,
    questions_correct INTEGER DEFAULT 0,
    difficulty_level INTEGER DEFAULT 1,
    combo_multiplier DECIMAL(5,2) DEFAULT 1.0,
    max_combo INTEGER DEFAULT 0,
    points_earned INTEGER DEFAULT 0,
    bonus_points INTEGER DEFAULT 0,
    is_completed BOOLEAN DEFAULT false,
    is_perfect BOOLEAN DEFAULT false,
    game_data JSONB,
    analytics_data JSONB
);

-- User points tracking
CREATE TABLE IF NOT EXISTS user_points (
    id SERIAL PRIMARY KEY,
    user_id INTEGER UNIQUE NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    total_earned INTEGER DEFAULT 0,
    total_spent INTEGER DEFAULT 0,
    current_balance INTEGER DEFAULT 0,
    weekly_earned INTEGER DEFAULT 0,
    monthly_earned INTEGER DEFAULT 0,
    last_earned_at TIMESTAMP WITH TIME ZONE,
    last_spent_at TIMESTAMP WITH TIME ZONE,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Points history
CREATE TABLE IF NOT EXISTS points_history (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    game_session_id INTEGER REFERENCES game_sessions(id) ON DELETE SET NULL,
    redemption_id INTEGER REFERENCES redemptions(id) ON DELETE SET NULL,
    transaction_type point_transaction_type NOT NULL,
    points INTEGER NOT NULL,
    balance_after INTEGER NOT NULL,
    description VARCHAR(500),
    extra_data TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Daily streaks
CREATE TABLE IF NOT EXISTS daily_streaks (
    id SERIAL PRIMARY KEY,
    user_id INTEGER UNIQUE NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    current_streak INTEGER DEFAULT 0,
    longest_streak INTEGER DEFAULT 0,
    last_activity_date TIMESTAMP WITH TIME ZONE,
    total_days_active INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Digital rewards
CREATE TABLE IF NOT EXISTS digital_rewards (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    description TEXT NOT NULL,
    category VARCHAR(100) NOT NULL,
    points_cost INTEGER NOT NULL,
    content_type VARCHAR(100) NOT NULL,
    content_url VARCHAR(500),
    content_data TEXT,
    is_active BOOLEAN DEFAULT true,
    min_level INTEGER DEFAULT 0,
    max_quantity INTEGER,
    times_redeemed INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Redemptions
CREATE TABLE IF NOT EXISTS redemptions (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    parent_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
    redemption_type redemption_type NOT NULL,
    points_spent INTEGER NOT NULL,
    cash_amount DECIMAL(10,2),
    payment_method VARCHAR(100),
    payment_details TEXT,
    reward_id INTEGER REFERENCES digital_rewards(id) ON DELETE SET NULL,
    status redemption_status DEFAULT 'pending_approval',
    requires_approval BOOLEAN DEFAULT true,
    approved_at TIMESTAMP WITH TIME ZONE,
    rejection_reason TEXT,
    processed_at TIMESTAMP WITH TIME ZONE,
    transaction_id VARCHAR(255),
    notes TEXT,
    extra_data TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Achievements
CREATE TABLE IF NOT EXISTS achievements (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    description TEXT NOT NULL,
    category VARCHAR(100) NOT NULL,
    requirement_type VARCHAR(100) NOT NULL,
    requirement_value INTEGER NOT NULL,
    requirement_config JSONB,
    points_reward INTEGER DEFAULT 0,
    badge_url VARCHAR(500),
    icon_name VARCHAR(100),
    color_scheme VARCHAR(50),
    rarity VARCHAR(50) DEFAULT 'common',
    is_active BOOLEAN DEFAULT true,
    is_secret BOOLEAN DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- User achievements
CREATE TABLE IF NOT EXISTS user_achievements (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    achievement_id INTEGER NOT NULL REFERENCES achievements(id) ON DELETE CASCADE,
    earned_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    progress INTEGER DEFAULT 0,
    is_completed BOOLEAN DEFAULT false,
    notification_sent BOOLEAN DEFAULT false,
    viewed_at TIMESTAMP WITH TIME ZONE,
    UNIQUE(user_id, achievement_id)
);

-- Add foreign key reference that was missing
ALTER TABLE points_history 
ADD CONSTRAINT fk_points_history_redemption 
FOREIGN KEY (redemption_id) REFERENCES redemptions(id) ON DELETE SET NULL;