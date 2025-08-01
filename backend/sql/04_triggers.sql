-- Create database triggers for automated operations

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Apply updated_at trigger to relevant tables
CREATE TRIGGER update_users_updated_at 
    BEFORE UPDATE ON users 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_games_updated_at 
    BEFORE UPDATE ON games 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_user_points_updated_at 
    BEFORE UPDATE ON user_points 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_daily_streaks_updated_at 
    BEFORE UPDATE ON daily_streaks 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_digital_rewards_updated_at 
    BEFORE UPDATE ON digital_rewards 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_redemptions_updated_at 
    BEFORE UPDATE ON redemptions 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Function to automatically create user_points record when user is created
CREATE OR REPLACE FUNCTION create_user_points()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO user_points (user_id, total_earned, total_spent, current_balance)
    VALUES (NEW.id, 0, 0, 0);
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Trigger to create user_points when user is created
CREATE TRIGGER create_user_points_trigger
    AFTER INSERT ON users
    FOR EACH ROW EXECUTE FUNCTION create_user_points();

-- Function to automatically create daily_streaks record when user is created
CREATE OR REPLACE FUNCTION create_daily_streaks()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO daily_streaks (user_id, current_streak, longest_streak, total_days_active)
    VALUES (NEW.id, 0, 0, 0);
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Trigger to create daily_streaks when user is created
CREATE TRIGGER create_daily_streaks_trigger
    AFTER INSERT ON users
    FOR EACH ROW EXECUTE FUNCTION create_daily_streaks();

-- Function to update user points when points_history is added
CREATE OR REPLACE FUNCTION update_user_points_on_transaction()
RETURNS TRIGGER AS $$
BEGIN
    -- Update user_points table
    UPDATE user_points 
    SET 
        current_balance = NEW.balance_after,
        total_earned = CASE 
            WHEN NEW.points > 0 THEN total_earned + NEW.points 
            ELSE total_earned 
        END,
        total_spent = CASE 
            WHEN NEW.points < 0 THEN total_spent + ABS(NEW.points) 
            ELSE total_spent 
        END,
        last_earned_at = CASE 
            WHEN NEW.points > 0 THEN NEW.created_at 
            ELSE last_earned_at 
        END,
        last_spent_at = CASE 
            WHEN NEW.points < 0 THEN NEW.created_at 
            ELSE last_spent_at 
        END,
        updated_at = NOW()
    WHERE user_id = NEW.user_id;
    
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Trigger to update user_points when points_history is added
CREATE TRIGGER update_user_points_on_transaction_trigger
    AFTER INSERT ON points_history
    FOR EACH ROW EXECUTE FUNCTION update_user_points_on_transaction();

-- Function to update daily streak when game session is completed
CREATE OR REPLACE FUNCTION update_daily_streak()
RETURNS TRIGGER AS $$
DECLARE
    last_activity DATE;
    current_date DATE := CURRENT_DATE;
    streak_record RECORD;
BEGIN
    -- Only process if game session is being marked as completed
    IF NEW.is_completed = true AND (OLD.is_completed IS NULL OR OLD.is_completed = false) THEN
        
        -- Get current streak information
        SELECT current_streak, longest_streak, last_activity_date::DATE, total_days_active
        INTO streak_record
        FROM daily_streaks 
        WHERE user_id = NEW.user_id;
        
        last_activity := streak_record.last_activity_date;
        
        -- If this is the first activity ever, or first activity today
        IF last_activity IS NULL OR last_activity < current_date THEN
            
            -- Calculate new streak
            DECLARE
                new_streak INTEGER;
            BEGIN
                IF last_activity IS NULL THEN
                    -- First ever activity
                    new_streak := 1;
                ELSIF last_activity = current_date - 1 THEN
                    -- Consecutive day
                    new_streak := streak_record.current_streak + 1;
                ELSE
                    -- Streak broken
                    new_streak := 1;
                END IF;
                
                -- Update daily_streaks
                UPDATE daily_streaks 
                SET 
                    current_streak = new_streak,
                    longest_streak = GREATEST(streak_record.longest_streak, new_streak),
                    last_activity_date = NOW(),
                    total_days_active = CASE 
                        WHEN last_activity < current_date THEN total_days_active + 1
                        ELSE total_days_active
                    END,
                    updated_at = NOW()
                WHERE user_id = NEW.user_id;
            END;
        END IF;
    END IF;
    
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Trigger to update daily streak when game session is completed
CREATE TRIGGER update_daily_streak_trigger
    AFTER UPDATE ON game_sessions
    FOR EACH ROW EXECUTE FUNCTION update_daily_streak();

-- Function to calculate game session duration when ended
CREATE OR REPLACE FUNCTION calculate_game_duration()
RETURNS TRIGGER AS $$
BEGIN
    -- Calculate duration when game session is ended
    IF NEW.ended_at IS NOT NULL AND OLD.ended_at IS NULL THEN
        NEW.duration_seconds := EXTRACT(EPOCH FROM (NEW.ended_at - NEW.started_at))::INTEGER;
    END IF;
    
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Trigger to calculate game session duration
CREATE TRIGGER calculate_game_duration_trigger
    BEFORE UPDATE ON game_sessions
    FOR EACH ROW EXECUTE FUNCTION calculate_game_duration();

-- Function to validate grade level constraints
CREATE OR REPLACE FUNCTION validate_grade_level()
RETURNS TRIGGER AS $$
BEGIN
    -- Only validate grade level for students
    IF NEW.role = 'student' AND NEW.grade_level IS NOT NULL THEN
        IF NEW.grade_level < 1 OR NEW.grade_level > 12 THEN
            RAISE EXCEPTION 'Grade level must be between 1 and 12 for students';
        END IF;
    END IF;
    
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Trigger to validate grade level
CREATE TRIGGER validate_grade_level_trigger
    BEFORE INSERT OR UPDATE ON users
    FOR EACH ROW EXECUTE FUNCTION validate_grade_level();

-- Function to prevent self-parenting
CREATE OR REPLACE FUNCTION prevent_self_parenting()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.child_id = NEW.parent_id THEN
        RAISE EXCEPTION 'A user cannot be their own parent';
    END IF;
    
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Trigger to prevent self-parenting
CREATE TRIGGER prevent_self_parenting_trigger
    BEFORE INSERT OR UPDATE ON child_parent_associations
    FOR EACH ROW EXECUTE FUNCTION prevent_self_parenting();