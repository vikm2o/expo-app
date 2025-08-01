-- Utility functions for common operations

-- Function to calculate points for a game session
CREATE OR REPLACE FUNCTION calculate_game_points(
    base_points INTEGER,
    accuracy DECIMAL,
    duration_seconds INTEGER,
    time_limit_seconds INTEGER,
    streak_multiplier DECIMAL DEFAULT 1.0,
    is_perfect BOOLEAN DEFAULT false
) RETURNS INTEGER AS $$
DECLARE
    points INTEGER;
    accuracy_bonus INTEGER;
    speed_bonus INTEGER;
    perfect_bonus INTEGER;
BEGIN
    -- Base points
    points := base_points;
    
    -- Accuracy bonus (up to 100% of base points)
    accuracy_bonus := ROUND(base_points * accuracy);
    points := points + accuracy_bonus;
    
    -- Speed bonus (if completed in less than 75% of time limit)
    IF duration_seconds < (time_limit_seconds * 0.75) THEN
        speed_bonus := ROUND(base_points * 0.5 * 
            (1 - (duration_seconds::DECIMAL / time_limit_seconds)));
        points := points + speed_bonus;
    END IF;
    
    -- Perfect score bonus
    IF is_perfect THEN
        perfect_bonus := ROUND(base_points * 0.5);
        points := points + perfect_bonus;
    END IF;
    
    -- Apply streak multiplier
    points := ROUND(points * streak_multiplier);
    
    RETURN GREATEST(points, 1); -- Minimum 1 point
END;
$$ LANGUAGE plpgsql;

-- Function to get user's current streak multiplier
CREATE OR REPLACE FUNCTION get_streak_multiplier(user_id INTEGER)
RETURNS DECIMAL AS $$
DECLARE
    current_streak INTEGER;
    multiplier DECIMAL;
BEGIN
    SELECT ds.current_streak INTO current_streak
    FROM daily_streaks ds
    WHERE ds.user_id = get_streak_multiplier.user_id;
    
    -- Calculate multiplier based on streak length
    multiplier := 1.0 + (LEAST(current_streak, 30) * 0.02); -- 2% per day, max 60% bonus
    
    RETURN multiplier;
END;
$$ LANGUAGE plpgsql;

-- Function to add points to user account
CREATE OR REPLACE FUNCTION add_user_points(
    user_id INTEGER,
    points INTEGER,
    transaction_type point_transaction_type,
    description TEXT DEFAULT NULL,
    related_session_id INTEGER DEFAULT NULL,
    related_redemption_id INTEGER DEFAULT NULL
) RETURNS INTEGER AS $$
DECLARE
    current_balance INTEGER;
    new_balance INTEGER;
BEGIN
    -- Get current balance
    SELECT up.current_balance INTO current_balance
    FROM user_points up
    WHERE up.user_id = add_user_points.user_id;
    
    -- Calculate new balance
    new_balance := current_balance + points;
    
    -- Ensure balance doesn't go negative
    IF new_balance < 0 THEN
        new_balance := 0;
        points := -current_balance; -- Adjust points to not go below 0
    END IF;
    
    -- Insert into points history
    INSERT INTO points_history (
        user_id, 
        game_session_id, 
        redemption_id, 
        transaction_type, 
        points, 
        balance_after, 
        description
    ) VALUES (
        add_user_points.user_id,
        related_session_id,
        related_redemption_id,
        add_user_points.transaction_type,
        points,
        new_balance,
        add_user_points.description
    );
    
    RETURN new_balance;
END;
$$ LANGUAGE plpgsql;

-- Function to check if user has earned an achievement
CREATE OR REPLACE FUNCTION check_user_achievements(user_id INTEGER)
RETURNS TABLE(achievement_id INTEGER, achievement_name VARCHAR) AS $$
DECLARE
    user_record RECORD;
    achievement_record RECORD;
    earned_achievement RECORD;
BEGIN
    -- Get user stats
    SELECT * INTO user_record FROM user_stats WHERE id = check_user_achievements.user_id;
    
    -- Check each achievement
    FOR achievement_record IN 
        SELECT a.* FROM achievements a 
        WHERE a.is_active = true 
        AND a.id NOT IN (
            SELECT ua.achievement_id 
            FROM user_achievements ua 
            WHERE ua.user_id = check_user_achievements.user_id 
            AND ua.is_completed = true
        )
    LOOP
        -- Check if user meets achievement requirements
        CASE achievement_record.requirement_type
            WHEN 'games_played' THEN
                IF user_record.total_games_played >= achievement_record.requirement_value THEN
                    -- Award achievement
                    INSERT INTO user_achievements (user_id, achievement_id, is_completed)
                    VALUES (check_user_achievements.user_id, achievement_record.id, true)
                    ON CONFLICT (user_id, achievement_id) DO UPDATE SET is_completed = true;
                    
                    -- Add points reward
                    IF achievement_record.points_reward > 0 THEN
                        PERFORM add_user_points(
                            check_user_achievements.user_id,
                            achievement_record.points_reward,
                            'earned_achievement',
                            'Achievement: ' || achievement_record.name
                        );
                    END IF;
                    
                    RETURN QUERY SELECT achievement_record.id, achievement_record.name;
                END IF;
                
            WHEN 'daily_streak' THEN
                IF user_record.current_streak >= achievement_record.requirement_value THEN
                    INSERT INTO user_achievements (user_id, achievement_id, is_completed)
                    VALUES (check_user_achievements.user_id, achievement_record.id, true)
                    ON CONFLICT (user_id, achievement_id) DO UPDATE SET is_completed = true;
                    
                    -- Add points reward
                    IF achievement_record.points_reward > 0 THEN
                        PERFORM add_user_points(
                            check_user_achievements.user_id,
                            achievement_record.points_reward,
                            'earned_achievement',
                            'Achievement: ' || achievement_record.name
                        );
                    END IF;
                    
                    RETURN QUERY SELECT achievement_record.id, achievement_record.name;
                END IF;
                
            WHEN 'total_points_earned' THEN
                IF user_record.total_points_earned >= achievement_record.requirement_value THEN
                    INSERT INTO user_achievements (user_id, achievement_id, is_completed)
                    VALUES (check_user_achievements.user_id, achievement_record.id, true)
                    ON CONFLICT (user_id, achievement_id) DO UPDATE SET is_completed = true;
                    
                    -- Add points reward
                    IF achievement_record.points_reward > 0 THEN
                        PERFORM add_user_points(
                            check_user_achievements.user_id,
                            achievement_record.points_reward,
                            'earned_achievement',
                            'Achievement: ' || achievement_record.name
                        );
                    END IF;
                    
                    RETURN QUERY SELECT achievement_record.id, achievement_record.name;
                END IF;
        END CASE;
    END LOOP;
    
    RETURN;
END;
$$ LANGUAGE plpgsql;

-- Function to get user dashboard data
CREATE OR REPLACE FUNCTION get_user_dashboard(user_id INTEGER)
RETURNS JSON AS $$
DECLARE
    dashboard_data JSON;
    user_stats RECORD;
    recent_sessions RECORD;
    pending_redemptions INTEGER;
    available_challenges INTEGER;
BEGIN
    -- Get user statistics
    SELECT * INTO user_stats FROM user_stats WHERE id = get_user_dashboard.user_id;
    
    -- Count pending redemptions
    SELECT COUNT(*) INTO pending_redemptions
    FROM redemptions r
    WHERE r.user_id = get_user_dashboard.user_id 
    AND r.status IN ('pending_approval', 'processing');
    
    -- Count available daily challenges (simplified - would be more complex in real implementation)
    available_challenges := 3; -- Mock value
    
    -- Build dashboard JSON
    dashboard_data := JSON_BUILD_OBJECT(
        'user_info', JSON_BUILD_OBJECT(
            'username', user_stats.username,
            'full_name', user_stats.full_name,
            'grade_level', user_stats.grade_level
        ),
        'points', JSON_BUILD_OBJECT(
            'current_balance', user_stats.points_balance,
            'total_earned', user_stats.total_points_earned
        ),
        'streaks', JSON_BUILD_OBJECT(
            'current_streak', user_stats.current_streak,
            'longest_streak', user_stats.longest_streak,
            'total_days_active', user_stats.total_days_active
        ),
        'games', JSON_BUILD_OBJECT(
            'total_played', user_stats.total_games_played,
            'completed', user_stats.games_completed,
            'average_accuracy', user_stats.average_accuracy
        ),
        'achievements', JSON_BUILD_OBJECT(
            'total_earned', user_stats.achievements_earned
        ),
        'notifications', JSON_BUILD_OBJECT(
            'pending_redemptions', pending_redemptions,
            'available_challenges', available_challenges
        )
    );
    
    RETURN dashboard_data;
END;
$$ LANGUAGE plpgsql;

-- Function to get leaderboard for specific criteria
CREATE OR REPLACE FUNCTION get_leaderboard(
    criteria VARCHAR DEFAULT 'points',
    grade_filter INTEGER DEFAULT NULL,
    limit_count INTEGER DEFAULT 10
) RETURNS TABLE(
    rank INTEGER,
    user_id INTEGER,
    username VARCHAR,
    full_name VARCHAR,
    grade_level INTEGER,
    score BIGINT
) AS $$
BEGIN
    RETURN QUERY
    SELECT 
        ROW_NUMBER() OVER (ORDER BY 
            CASE 
                WHEN criteria = 'points' THEN l.total_points
                WHEN criteria = 'streak' THEN l.current_streak
                WHEN criteria = 'games' THEN l.games_played
                ELSE l.total_points
            END DESC
        )::INTEGER as rank,
        l.id as user_id,
        l.username,
        l.full_name,
        l.grade_level,
        CASE 
            WHEN criteria = 'points' THEN l.total_points
            WHEN criteria = 'streak' THEN l.current_streak
            WHEN criteria = 'games' THEN l.games_played
            ELSE l.total_points
        END as score
    FROM leaderboard l
    WHERE (grade_filter IS NULL OR l.grade_level = grade_filter)
    ORDER BY score DESC
    LIMIT limit_count;
END;
$$ LANGUAGE plpgsql;

-- Function to clean up old data (for maintenance)
CREATE OR REPLACE FUNCTION cleanup_old_data(days_to_keep INTEGER DEFAULT 90)
RETURNS INTEGER AS $$
DECLARE
    deleted_count INTEGER := 0;
    cutoff_date TIMESTAMP;
BEGIN
    cutoff_date := NOW() - INTERVAL '1 day' * days_to_keep;
    
    -- Delete old incomplete game sessions
    DELETE FROM game_sessions 
    WHERE started_at < cutoff_date 
    AND is_completed = false;
    
    GET DIAGNOSTICS deleted_count = ROW_COUNT;
    
    -- Delete old processed homework submissions (keep metadata but remove content)
    UPDATE homework_submissions 
    SET raw_text = NULL, image_url = NULL, file_url = NULL
    WHERE created_at < cutoff_date 
    AND processing_status = 'completed';
    
    -- Clean up old analytics data from game sessions
    UPDATE game_sessions 
    SET analytics_data = NULL, game_data = NULL
    WHERE started_at < cutoff_date 
    AND is_completed = true;
    
    RETURN deleted_count;
END;
$$ LANGUAGE plpgsql;