-- Seed data for EduQuest application
-- This file populates the database with initial data for development and testing

-- Insert default games
INSERT INTO games (name, game_type, subject, description, min_grade, max_grade, base_points, time_limit_seconds, thumbnail_url, config_template) 
VALUES 
    (
        'Number Ninja', 
        'number_ninja', 
        'math', 
        'Slice through numbers to solve equations! Master arithmetic with swift ninja moves.',
        1, 8, 20, 300,
        '/games/number_ninja_thumb.png',
        '{"operations": ["addition", "subtraction"], "max_number": 100, "time_bonus": true}'
    ),
    (
        'Math Tower Defense', 
        'math_tower_defense', 
        'math', 
        'Defend your castle by solving math problems to unlock powerful defenses!',
        3, 12, 30, 600,
        '/games/math_tower_defense_thumb.png',
        '{"operations": ["multiplication", "division"], "waves": 5, "tower_types": ["cannon", "ice", "fire"]}'
    ),
    (
        'Word Wizard', 
        'word_wizard', 
        'language_arts', 
        'Cast magical spells with perfect spelling! Build your vocabulary arsenal.',
        2, 10, 25, 240,
        '/games/word_wizard_thumb.png',
        '{"difficulty_levels": ["easy", "medium", "hard"], "spell_types": ["offensive", "defensive"], "word_categories": ["animals", "nature", "technology"]}'
    ),
    (
        'Grammar Guardian', 
        'grammar_guardian', 
        'language_arts', 
        'Protect the kingdom of language by correcting grammar mistakes and building perfect sentences.',
        4, 12, 25, 360,
        '/games/grammar_guardian_thumb.png',
        '{"grammar_rules": ["punctuation", "capitalization", "verb_tenses"], "sentence_types": ["simple", "compound", "complex"]}'
    ),
    (
        'Lab Explorer', 
        'lab_explorer', 
        'science', 
        'Conduct virtual experiments and discover the wonders of science!',
        5, 12, 35, 480,
        '/games/lab_explorer_thumb.png',
        '{"experiment_types": ["chemistry", "physics", "biology"], "safety_level": "high", "equipment": ["microscope", "beakers", "magnets"]}'
    ),
    (
        'Ecosystem Manager', 
        'ecosystem_manager', 
        'science', 
        'Balance nature by managing ecosystems and understanding environmental relationships.',
        6, 12, 40, 720,
        '/games/ecosystem_manager_thumb.png',
        '{"biomes": ["forest", "desert", "ocean", "arctic"], "species_count": 20, "climate_factors": true}'
    ),
    (
        'Physics Playground', 
        'physics_playground', 
        'science', 
        'Apply laws of physics to solve challenging puzzles and build amazing contraptions!',
        7, 12, 45, 600,
        '/games/physics_playground_thumb.png',
        '{"physics_concepts": ["gravity", "momentum", "energy"], "tools": ["lever", "pulley", "incline"], "simulation": true}'
    ),
    (
        'History Quest', 
        'history_quest', 
        'social_studies', 
        'Travel through time and experience historical events in this educational adventure!',
        4, 12, 30, 450,
        '/games/history_quest_thumb.png',
        '{"time_periods": ["ancient", "medieval", "modern"], "civilizations": ["egyptian", "roman", "mayan"], "interactive_events": true}'
    );

-- Insert sample digital rewards
INSERT INTO digital_rewards (name, description, category, points_cost, content_type, content_url, is_active, min_level)
VALUES 
    ('Cool Ninja Avatar', 'Unlock a stylish ninja avatar for your profile', 'avatar', 500, 'image', '/rewards/ninja_avatar.png', true, 0),
    ('Space Theme Pack', 'Transform your interface with a cosmic space theme', 'theme', 750, 'theme_config', '/rewards/space_theme.json', true, 5),
    ('Magic Wand Power-up', 'Boost your spelling games with magical assistance', 'power_up', 300, 'game_boost', null, true, 0),
    ('Golden Crown Badge', 'Show off your achievements with this prestigious crown', 'badge', 1000, 'badge', '/rewards/golden_crown.png', true, 10),
    ('Extra Time Potion', 'Add 30 seconds to any timed game', 'power_up', 200, 'time_extension', null, true, 0),
    ('Rainbow Unicorn Pet', 'A magical companion to cheer you on during games', 'pet', 1500, 'animated_pet', '/rewards/unicorn_pet.gif', true, 15),
    ('Study Streak Shield', 'Protect your learning streak from being broken', 'power_up', 800, 'streak_protection', null, true, 7),
    ('Pirate Adventure Theme', 'Sail the seven seas with this swashbuckling theme', 'theme', 900, 'theme_config', '/rewards/pirate_theme.json', true, 8);

-- Insert sample achievements
INSERT INTO achievements (name, description, category, requirement_type, requirement_value, points_reward, icon_name, color_scheme, rarity)
VALUES 
    ('First Steps', 'Complete your very first game', 'getting_started', 'games_played', 1, 50, 'play-circle', 'blue', 'common'),
    ('Quick Learner', 'Complete a game in under 2 minutes', 'speed', 'completion_time', 120, 100, 'lightning-bolt', 'yellow', 'common'),
    ('Perfect Score', 'Achieve 100% accuracy in any game', 'accuracy', 'perfect_game', 1, 150, 'star-circle', 'gold', 'rare'),
    ('Math Master', 'Complete 50 math games', 'subject_mastery', 'math_games_completed', 50, 500, 'calculator', 'green', 'epic'),
    ('Word Wizard', 'Complete 30 language arts games', 'subject_mastery', 'language_games_completed', 30, 400, 'book-open', 'purple', 'epic'),
    ('Science Scholar', 'Complete 40 science games', 'subject_mastery', 'science_games_completed', 40, 450, 'flask', 'teal', 'epic'),
    ('Week Warrior', 'Maintain a 7-day learning streak', 'streak', 'daily_streak', 7, 300, 'fire', 'orange', 'rare'),
    ('Month Master', 'Maintain a 30-day learning streak', 'streak', 'daily_streak', 30, 1000, 'crown', 'gold', 'legendary'),
    ('Point Collector', 'Earn 10,000 total points', 'points', 'total_points_earned', 10000, 250, 'coins', 'gold', 'rare'),
    ('Helping Hand', 'Help a friend complete their first game', 'social', 'friends_helped', 1, 200, 'hand-helping', 'pink', 'rare'),
    ('Early Bird', 'Complete a game before 8 AM', 'special', 'early_completion', 1, 150, 'sunrise', 'orange', 'uncommon'),
    ('Night Owl', 'Complete a game after 10 PM', 'special', 'late_completion', 1, 150, 'moon-waning-crescent', 'blue', 'uncommon'),
    ('Speed Demon', 'Complete 10 games in under 3 minutes each', 'speed', 'fast_completions', 10, 400, 'rocket', 'red', 'epic'),
    ('Accuracy Expert', 'Achieve 95%+ accuracy in 20 games', 'accuracy', 'high_accuracy_games', 20, 600, 'target', 'green', 'epic'),
    ('Comeback Kid', 'Complete a game after getting 3 questions wrong', 'perseverance', 'comeback_victory', 1, 250, 'arrow-up-circle', 'blue', 'rare');

-- Insert sample game templates for different topics and difficulties
INSERT INTO game_templates (game_id, topic, difficulty, config)
VALUES 
    -- Number Ninja templates
    (1, 'Basic Addition', 1, '{"numbers": {"min": 1, "max": 10}, "operations": ["addition"], "questions": 10}'),
    (1, 'Advanced Addition', 2, '{"numbers": {"min": 10, "max": 50}, "operations": ["addition"], "questions": 15}'),
    (1, 'Mixed Operations', 3, '{"numbers": {"min": 1, "max": 25}, "operations": ["addition", "subtraction"], "questions": 12}'),
    
    -- Word Wizard templates
    (3, 'Animal Names', 1, '{"category": "animals", "word_length": {"min": 3, "max": 6}, "hints": true}'),
    (3, 'Science Terms', 3, '{"category": "science", "word_length": {"min": 5, "max": 10}, "hints": false}'),
    (3, 'Advanced Vocabulary', 4, '{"category": "academic", "word_length": {"min": 7, "max": 12}, "hints": false}'),
    
    -- Lab Explorer templates
    (5, 'Basic Chemistry', 2, '{"experiment": "acid_base", "materials": ["litmus_paper", "solutions"], "safety_level": "medium"}'),
    (5, 'Physics Forces', 3, '{"experiment": "motion", "materials": ["ramp", "balls", "measuring_tape"], "safety_level": "low"}'),
    (5, 'Biology Cells', 2, '{"experiment": "microscopy", "materials": ["microscope", "slides", "specimens"], "safety_level": "medium"}');

-- Create a default admin user (password: admin123)
-- Note: In production, this should be done through the application's user creation process
INSERT INTO users (email, username, full_name, hashed_password, role, is_superuser, is_active)
VALUES (
    'admin@eduquest.com',
    'admin',
    'EduQuest Administrator',
    '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBPj6hsLQbO8lG', -- hashed version of 'admin123'
    'admin',
    true,
    true
);

-- Create sample student users for testing
INSERT INTO users (email, username, full_name, hashed_password, role, grade_level, is_active)
VALUES 
    (
        'student1@test.com',
        'student1',
        'Alice Johnson',
        '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBPj6hsxq7w0.K', -- password: admin123
        'student',
        5,
        true
    ),
    (
        'student2@test.com',
        'student2',
        'Bob Smith',
        '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBPj6hsxq7w0.K', -- password: admin123
        'student',
        7,
        true
    ),
    (
        'student3@test.com',
        'student3',
        'Carol Davis',
        '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBPj6hsxq7w0.K', -- password: admin123
        'student',
        3,
        true
    );

-- Create sample parent users
INSERT INTO users (email, username, full_name, hashed_password, role, phone_number, is_active)
VALUES 
    (
        'parent1@test.com',
        'parent1',
        'Mary Johnson',
        '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBPj6hsxq7w0.K', -- password: admin123
        'parent',
        '+1-555-0101',
        true
    ),
    (
        'parent2@test.com',
        'parent2',
        'John Smith',
        '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBPj6hsxq7w0.K', -- password: admin123
        'parent',
        '+1-555-0102',
        true
    );

-- Create sample teacher user
INSERT INTO users (email, username, full_name, hashed_password, role, school_name, subject_specialization, is_active)
VALUES (
    'teacher1@test.com',
    'teacher1',
    'Dr. Sarah Wilson',
    '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewdBPj6hsxq7w0.K', -- password: admin123
    'teacher',
    'Sunnydale Elementary',
    'Mathematics',
    true
);

-- Create parent-child relationships
-- Note: These user IDs will be sequential starting from 1
INSERT INTO child_parent_associations (child_id, parent_id, relationship_type, spending_limit)
VALUES 
    (2, 5, 'parent', 50.00),  -- Alice Johnson -> Mary Johnson
    (3, 6, 'parent', 25.00),  -- Bob Smith -> John Smith
    (4, 5, 'parent', 30.00);  -- Carol Davis -> Mary Johnson (Mary has 2 children)

-- Add some sample homework submissions
INSERT INTO homework_submissions (user_id, teacher_id, title, subject, topic, grade_level, homework_type, raw_text, processing_status)
VALUES 
    (2, 7, 'Fraction Practice', 'math', 'fractions', 5, 'text', 'What is 1/2 + 1/4? What is 3/4 - 1/8?', 'completed'),
    (3, 7, 'Multiplication Tables', 'math', 'multiplication', 7, 'text', 'What is 7 × 8? What is 12 × 9? What is 15 × 6?', 'completed'),
    (4, 7, 'Spelling Practice', 'language_arts', 'spelling', 3, 'text', 'Spell these words: beautiful, excellent, important, necessary', 'pending');

-- Add some sample game sessions
INSERT INTO game_sessions (user_id, game_id, homework_submission_id, started_at, ended_at, score, accuracy, questions_answered, questions_correct, points_earned, is_completed)
VALUES 
    (2, 1, 1, NOW() - INTERVAL '2 hours', NOW() - INTERVAL '1 hour 55 minutes', 850, 0.90, 10, 9, 45, true),
    (2, 3, NULL, NOW() - INTERVAL '1 day', NOW() - INTERVAL '1 day' + INTERVAL '4 minutes', 720, 0.85, 12, 10, 38, true),
    (3, 1, 2, NOW() - INTERVAL '3 hours', NOW() - INTERVAL '2 hours 52 minutes', 920, 0.95, 15, 14, 52, true),
    (3, 5, NULL, NOW() - INTERVAL '2 days', NOW() - INTERVAL '2 days' + INTERVAL '7 minutes', 680, 0.80, 8, 6, 35, true),
    (4, 3, 3, NOW() - INTERVAL '30 minutes', NULL, 340, 0.75, 6, 4, 0, false); -- In progress

-- The triggers will automatically create user_points and daily_streaks records
-- Let's add some points history to reflect the game sessions
INSERT INTO points_history (user_id, game_session_id, transaction_type, points, balance_after, description)
VALUES 
    (2, 1, 'earned_game', 45, 45, 'Completed Number Ninja game'),
    (2, 2, 'earned_game', 38, 83, 'Completed Word Wizard game'),
    (3, 3, 'earned_game', 52, 52, 'Completed Number Ninja game'),
    (3, 4, 'earned_game', 35, 87, 'Completed Lab Explorer game');

-- Add some sample user achievements
INSERT INTO user_achievements (user_id, achievement_id, earned_at, is_completed, notification_sent)
VALUES 
    (2, 1, NOW() - INTERVAL '2 hours', true, true),  -- First Steps
    (2, 3, NOW() - INTERVAL '1 hour 55 minutes', true, false), -- Perfect Score (if they got 100%)
    (3, 1, NOW() - INTERVAL '3 hours', true, true),  -- First Steps
    (3, 2, NOW() - INTERVAL '2 hours 52 minutes', true, false); -- Quick Learner