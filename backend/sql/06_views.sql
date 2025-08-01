-- Create useful database views for common queries

-- User statistics view
CREATE OR REPLACE VIEW user_stats AS
SELECT 
    u.id,
    u.username,
    u.full_name,
    u.role,
    u.grade_level,
    up.current_balance as points_balance,
    up.total_earned as total_points_earned,
    ds.current_streak,
    ds.longest_streak,
    ds.total_days_active,
    COUNT(DISTINCT gs.id) as total_games_played,
    COUNT(DISTINCT CASE WHEN gs.is_completed = true THEN gs.id END) as games_completed,
    ROUND(AVG(CASE WHEN gs.is_completed = true THEN gs.accuracy END) * 100, 2) as average_accuracy,
    COUNT(DISTINCT ua.id) as achievements_earned,
    u.created_at as joined_date
FROM users u
LEFT JOIN user_points up ON u.id = up.user_id
LEFT JOIN daily_streaks ds ON u.id = ds.user_id
LEFT JOIN game_sessions gs ON u.id = gs.user_id
LEFT JOIN user_achievements ua ON u.id = ua.user_id AND ua.is_completed = true
GROUP BY u.id, u.username, u.full_name, u.role, u.grade_level, 
         up.current_balance, up.total_earned, ds.current_streak, 
         ds.longest_streak, ds.total_days_active, u.created_at;

-- Game performance view
CREATE OR REPLACE VIEW game_performance AS
SELECT 
    g.id as game_id,
    g.name as game_name,
    g.game_type,
    g.subject,
    COUNT(DISTINCT gs.id) as total_sessions,
    COUNT(DISTINCT CASE WHEN gs.is_completed = true THEN gs.id END) as completed_sessions,
    COUNT(DISTINCT gs.user_id) as unique_players,
    ROUND(AVG(CASE WHEN gs.is_completed = true THEN gs.score END), 2) as average_score,
    ROUND(AVG(CASE WHEN gs.is_completed = true THEN gs.accuracy END) * 100, 2) as average_accuracy,
    ROUND(AVG(CASE WHEN gs.is_completed = true THEN gs.duration_seconds END), 2) as average_duration_seconds,
    SUM(CASE WHEN gs.is_completed = true THEN gs.points_earned ELSE 0 END) as total_points_awarded,
    ROUND(
        COUNT(CASE WHEN gs.is_completed = true THEN 1 END)::NUMERIC / 
        NULLIF(COUNT(gs.id), 0) * 100, 2
    ) as completion_rate_percent
FROM games g
LEFT JOIN game_sessions gs ON g.id = gs.game_id
GROUP BY g.id, g.name, g.game_type, g.subject
ORDER BY total_sessions DESC;

-- Daily activity view
CREATE OR REPLACE VIEW daily_activity AS
SELECT 
    DATE(gs.started_at) as activity_date,
    COUNT(DISTINCT gs.user_id) as active_users,
    COUNT(gs.id) as total_sessions,
    COUNT(CASE WHEN gs.is_completed = true THEN 1 END) as completed_sessions,
    SUM(CASE WHEN gs.is_completed = true THEN gs.points_earned ELSE 0 END) as total_points_earned,
    ROUND(AVG(CASE WHEN gs.is_completed = true THEN gs.accuracy END) * 100, 2) as average_accuracy,
    ROUND(AVG(CASE WHEN gs.is_completed = true THEN gs.duration_seconds END), 2) as average_duration
FROM game_sessions gs
WHERE gs.started_at >= CURRENT_DATE - INTERVAL '30 days'
GROUP BY DATE(gs.started_at)
ORDER BY activity_date DESC;

-- Subject progress view
CREATE OR REPLACE VIEW subject_progress AS
SELECT 
    u.id as user_id,
    u.username,
    g.subject,
    COUNT(gs.id) as total_attempts,
    COUNT(CASE WHEN gs.is_completed = true THEN 1 END) as completed_games,
    SUM(CASE WHEN gs.is_completed = true THEN gs.points_earned ELSE 0 END) as points_earned,
    ROUND(AVG(CASE WHEN gs.is_completed = true THEN gs.accuracy END) * 100, 2) as average_accuracy,
    MAX(gs.started_at) as last_played,
    ROUND(
        COUNT(CASE WHEN gs.is_completed = true THEN 1 END)::NUMERIC / 
        NULLIF(COUNT(gs.id), 0) * 100, 2
    ) as completion_rate
FROM users u
LEFT JOIN game_sessions gs ON u.id = gs.user_id
LEFT JOIN games g ON gs.game_id = g.id
WHERE u.role = 'student'
GROUP BY u.id, u.username, g.subject
HAVING COUNT(gs.id) > 0
ORDER BY u.username, g.subject;

-- Parent child overview
CREATE OR REPLACE VIEW parent_child_overview AS
SELECT 
    p.id as parent_id,
    p.username as parent_username,
    p.full_name as parent_name,
    c.id as child_id,
    c.username as child_username,
    c.full_name as child_name,
    c.grade_level,
    cpa.spending_limit,
    up.current_balance as child_points,
    ds.current_streak as child_streak,
    COUNT(DISTINCT gs.id) as total_games_played,
    COUNT(DISTINCT CASE WHEN gs.is_completed = true THEN gs.id END) as games_completed,
    COUNT(DISTINCT r.id) as pending_redemptions,
    MAX(gs.started_at) as last_game_played
FROM users p
JOIN child_parent_associations cpa ON p.id = cpa.parent_id
JOIN users c ON cpa.child_id = c.id
LEFT JOIN user_points up ON c.id = up.user_id
LEFT JOIN daily_streaks ds ON c.id = ds.user_id
LEFT JOIN game_sessions gs ON c.id = gs.user_id
LEFT JOIN redemptions r ON c.id = r.user_id AND r.status = 'pending_approval'
WHERE p.role = 'parent'
GROUP BY p.id, p.username, p.full_name, c.id, c.username, c.full_name, 
         c.grade_level, cpa.spending_limit, up.current_balance, ds.current_streak
ORDER BY p.username, c.full_name;

-- Leaderboard view
CREATE OR REPLACE VIEW leaderboard AS
SELECT 
    u.id,
    u.username,
    u.full_name,
    u.grade_level,
    up.total_earned as total_points,
    ds.current_streak,
    ds.longest_streak,
    COUNT(DISTINCT gs.id) as games_played,
    COUNT(DISTINCT ua.id) as achievements_count,
    RANK() OVER (ORDER BY up.total_earned DESC) as points_rank,
    RANK() OVER (ORDER BY ds.current_streak DESC) as streak_rank,
    RANK() OVER (PARTITION BY u.grade_level ORDER BY up.total_earned DESC) as grade_rank
FROM users u
LEFT JOIN user_points up ON u.id = up.user_id
LEFT JOIN daily_streaks ds ON u.id = ds.user_id
LEFT JOIN game_sessions gs ON u.id = gs.user_id AND gs.is_completed = true
LEFT JOIN user_achievements ua ON u.id = ua.user_id AND ua.is_completed = true
WHERE u.role = 'student' AND u.is_active = true
GROUP BY u.id, u.username, u.full_name, u.grade_level, up.total_earned, 
         ds.current_streak, ds.longest_streak
ORDER BY up.total_earned DESC;

-- Recent activity feed view
CREATE OR REPLACE VIEW recent_activity_feed AS
SELECT 
    'game_completed' as activity_type,
    gs.user_id,
    u.username,
    u.full_name,
    g.name as game_name,
    gs.points_earned,
    gs.accuracy,
    gs.ended_at as activity_time,
    JSON_BUILD_OBJECT(
        'game_id', g.id,
        'score', gs.score,
        'duration', gs.duration_seconds,
        'is_perfect', gs.is_perfect
    ) as extra_data
FROM game_sessions gs
JOIN users u ON gs.user_id = u.id
JOIN games g ON gs.game_id = g.id
WHERE gs.is_completed = true AND gs.ended_at >= NOW() - INTERVAL '7 days'

UNION ALL

SELECT 
    'achievement_earned' as activity_type,
    ua.user_id,
    u.username,
    u.full_name,
    a.name as game_name,  -- reusing game_name field for achievement name
    a.points_reward as points_earned,
    NULL as accuracy,
    ua.earned_at as activity_time,
    JSON_BUILD_OBJECT(
        'achievement_id', a.id,
        'category', a.category,
        'rarity', a.rarity
    ) as extra_data
FROM user_achievements ua
JOIN users u ON ua.user_id = u.id
JOIN achievements a ON ua.achievement_id = a.id
WHERE ua.is_completed = true AND ua.earned_at >= NOW() - INTERVAL '7 days'

UNION ALL

SELECT 
    'streak_milestone' as activity_type,
    ds.user_id,
    u.username,
    u.full_name,
    CONCAT(ds.current_streak, '-day streak') as game_name,
    CASE 
        WHEN ds.current_streak >= 30 THEN 1000
        WHEN ds.current_streak >= 7 THEN 300
        WHEN ds.current_streak >= 3 THEN 100
        ELSE 50
    END as points_earned,
    NULL as accuracy,
    ds.updated_at as activity_time,
    JSON_BUILD_OBJECT(
        'streak_length', ds.current_streak,
        'is_longest', CASE WHEN ds.current_streak = ds.longest_streak THEN true ELSE false END
    ) as extra_data
FROM daily_streaks ds
JOIN users u ON ds.user_id = u.id
WHERE ds.current_streak > 0 AND ds.updated_at >= NOW() - INTERVAL '7 days'

ORDER BY activity_time DESC
LIMIT 100;

-- Homework analytics view
CREATE OR REPLACE VIEW homework_analytics AS
SELECT 
    hs.id as homework_id,
    hs.title,
    hs.subject,
    hs.topic,
    hs.grade_level,
    u.username as student_username,
    u.full_name as student_name,
    t.full_name as teacher_name,
    hs.processing_status,
    hs.created_at as submitted_at,
    hs.processed_at,
    COUNT(gs.id) as related_game_sessions,
    COUNT(CASE WHEN gs.is_completed = true THEN 1 END) as completed_sessions,
    SUM(CASE WHEN gs.is_completed = true THEN gs.points_earned ELSE 0 END) as total_points_earned,
    ROUND(AVG(CASE WHEN gs.is_completed = true THEN gs.accuracy END) * 100, 2) as average_accuracy
FROM homework_submissions hs
JOIN users u ON hs.user_id = u.id
LEFT JOIN users t ON hs.teacher_id = t.id
LEFT JOIN game_sessions gs ON hs.id = gs.homework_submission_id
GROUP BY hs.id, hs.title, hs.subject, hs.topic, hs.grade_level, 
         u.username, u.full_name, t.full_name, hs.processing_status, 
         hs.created_at, hs.processed_at
ORDER BY hs.created_at DESC;