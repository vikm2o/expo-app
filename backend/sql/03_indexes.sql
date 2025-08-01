-- Create database indexes for performance optimization

-- Users table indexes
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_users_username ON users(username);
CREATE INDEX IF NOT EXISTS idx_users_role ON users(role);
CREATE INDEX IF NOT EXISTS idx_users_is_active ON users(is_active);
CREATE INDEX IF NOT EXISTS idx_users_created_at ON users(created_at);

-- Child-parent associations indexes
CREATE INDEX IF NOT EXISTS idx_child_parent_child_id ON child_parent_associations(child_id);
CREATE INDEX IF NOT EXISTS idx_child_parent_parent_id ON child_parent_associations(parent_id);

-- Games table indexes
CREATE INDEX IF NOT EXISTS idx_games_game_type ON games(game_type);
CREATE INDEX IF NOT EXISTS idx_games_subject ON games(subject);
CREATE INDEX IF NOT EXISTS idx_games_is_active ON games(is_active);
CREATE INDEX IF NOT EXISTS idx_games_grade_range ON games(min_grade, max_grade);

-- Game templates indexes
CREATE INDEX IF NOT EXISTS idx_game_templates_game_id ON game_templates(game_id);
CREATE INDEX IF NOT EXISTS idx_game_templates_topic ON game_templates(topic);
CREATE INDEX IF NOT EXISTS idx_game_templates_difficulty ON game_templates(difficulty);

-- Homework submissions indexes
CREATE INDEX IF NOT EXISTS idx_homework_user_id ON homework_submissions(user_id);
CREATE INDEX IF NOT EXISTS idx_homework_teacher_id ON homework_submissions(teacher_id);
CREATE INDEX IF NOT EXISTS idx_homework_subject ON homework_submissions(subject);
CREATE INDEX IF NOT EXISTS idx_homework_status ON homework_submissions(processing_status);
CREATE INDEX IF NOT EXISTS idx_homework_created_at ON homework_submissions(created_at);
CREATE INDEX IF NOT EXISTS idx_homework_due_date ON homework_submissions(due_date);

-- Generated questions indexes
CREATE INDEX IF NOT EXISTS idx_generated_questions_homework_id ON generated_questions(homework_submission_id);
CREATE INDEX IF NOT EXISTS idx_generated_questions_type ON generated_questions(question_type);
CREATE INDEX IF NOT EXISTS idx_generated_questions_difficulty ON generated_questions(difficulty);

-- Game sessions indexes
CREATE INDEX IF NOT EXISTS idx_game_sessions_user_id ON game_sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_game_sessions_game_id ON game_sessions(game_id);
CREATE INDEX IF NOT EXISTS idx_game_sessions_homework_id ON game_sessions(homework_submission_id);
CREATE INDEX IF NOT EXISTS idx_game_sessions_started_at ON game_sessions(started_at);
CREATE INDEX IF NOT EXISTS idx_game_sessions_is_completed ON game_sessions(is_completed);
CREATE INDEX IF NOT EXISTS idx_game_sessions_points_earned ON game_sessions(points_earned);

-- User points indexes
CREATE INDEX IF NOT EXISTS idx_user_points_user_id ON user_points(user_id);
CREATE INDEX IF NOT EXISTS idx_user_points_current_balance ON user_points(current_balance);
CREATE INDEX IF NOT EXISTS idx_user_points_updated_at ON user_points(updated_at);

-- Points history indexes
CREATE INDEX IF NOT EXISTS idx_points_history_user_id ON points_history(user_id);
CREATE INDEX IF NOT EXISTS idx_points_history_transaction_type ON points_history(transaction_type);
CREATE INDEX IF NOT EXISTS idx_points_history_created_at ON points_history(created_at);
CREATE INDEX IF NOT EXISTS idx_points_history_game_session_id ON points_history(game_session_id);
CREATE INDEX IF NOT EXISTS idx_points_history_redemption_id ON points_history(redemption_id);

-- Daily streaks indexes
CREATE INDEX IF NOT EXISTS idx_daily_streaks_user_id ON daily_streaks(user_id);
CREATE INDEX IF NOT EXISTS idx_daily_streaks_current_streak ON daily_streaks(current_streak);
CREATE INDEX IF NOT EXISTS idx_daily_streaks_last_activity ON daily_streaks(last_activity_date);

-- Digital rewards indexes
CREATE INDEX IF NOT EXISTS idx_digital_rewards_category ON digital_rewards(category);
CREATE INDEX IF NOT EXISTS idx_digital_rewards_points_cost ON digital_rewards(points_cost);
CREATE INDEX IF NOT EXISTS idx_digital_rewards_is_active ON digital_rewards(is_active);
CREATE INDEX IF NOT EXISTS idx_digital_rewards_min_level ON digital_rewards(min_level);

-- Redemptions indexes
CREATE INDEX IF NOT EXISTS idx_redemptions_user_id ON redemptions(user_id);
CREATE INDEX IF NOT EXISTS idx_redemptions_parent_id ON redemptions(parent_id);
CREATE INDEX IF NOT EXISTS idx_redemptions_type ON redemptions(redemption_type);
CREATE INDEX IF NOT EXISTS idx_redemptions_status ON redemptions(status);
CREATE INDEX IF NOT EXISTS idx_redemptions_created_at ON redemptions(created_at);
CREATE INDEX IF NOT EXISTS idx_redemptions_requires_approval ON redemptions(requires_approval);

-- Achievements indexes
CREATE INDEX IF NOT EXISTS idx_achievements_category ON achievements(category);
CREATE INDEX IF NOT EXISTS idx_achievements_requirement_type ON achievements(requirement_type);
CREATE INDEX IF NOT EXISTS idx_achievements_is_active ON achievements(is_active);
CREATE INDEX IF NOT EXISTS idx_achievements_is_secret ON achievements(is_secret);

-- User achievements indexes
CREATE INDEX IF NOT EXISTS idx_user_achievements_user_id ON user_achievements(user_id);
CREATE INDEX IF NOT EXISTS idx_user_achievements_achievement_id ON user_achievements(achievement_id);
CREATE INDEX IF NOT EXISTS idx_user_achievements_earned_at ON user_achievements(earned_at);
CREATE INDEX IF NOT EXISTS idx_user_achievements_is_completed ON user_achievements(is_completed);

-- Composite indexes for common queries
CREATE INDEX IF NOT EXISTS idx_game_sessions_user_date ON game_sessions(user_id, started_at);
CREATE INDEX IF NOT EXISTS idx_points_history_user_date ON points_history(user_id, created_at);
CREATE INDEX IF NOT EXISTS idx_homework_user_subject ON homework_submissions(user_id, subject);
CREATE INDEX IF NOT EXISTS idx_redemptions_user_status ON redemptions(user_id, status);

-- Full-text search indexes (for PostgreSQL text search)
CREATE INDEX IF NOT EXISTS idx_games_name_gin ON games USING gin(to_tsvector('english', name));
CREATE INDEX IF NOT EXISTS idx_games_description_gin ON games USING gin(to_tsvector('english', description));
CREATE INDEX IF NOT EXISTS idx_homework_text_gin ON homework_submissions USING gin(to_tsvector('english', coalesce(title, '') || ' ' || coalesce(raw_text, '')));