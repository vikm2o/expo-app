export enum UserRole {
  STUDENT = 'student',
  PARENT = 'parent',
  TEACHER = 'teacher',
  ADMIN = 'admin',
}

export interface User {
  id: number;
  email: string;
  username: string;
  full_name: string;
  role: UserRole;
  avatar_url?: string;
  date_of_birth?: string;
  grade_level?: number;
  is_active: boolean;
  created_at: string;
}

export interface AuthTokens {
  access_token: string;
  refresh_token: string;
  token_type: string;
}

export interface LoginCredentials {
  username: string;
  password: string;
}

export interface RegisterData {
  email: string;
  username: string;
  full_name: string;
  password: string;
  role: UserRole;
  date_of_birth?: string;
  grade_level?: number;
  parent_email?: string;
}

export enum GameType {
  NUMBER_NINJA = 'number_ninja',
  MATH_TOWER_DEFENSE = 'math_tower_defense',
  WORD_WIZARD = 'word_wizard',
  GRAMMAR_GUARDIAN = 'grammar_guardian',
  LAB_EXPLORER = 'lab_explorer',
  ECOSYSTEM_MANAGER = 'ecosystem_manager',
  PHYSICS_PLAYGROUND = 'physics_playground',
  HISTORY_QUEST = 'history_quest',
}

export enum Subject {
  MATH = 'math',
  LANGUAGE_ARTS = 'language_arts',
  SCIENCE = 'science',
  SOCIAL_STUDIES = 'social_studies',
  FOREIGN_LANGUAGE = 'foreign_language',
}

export interface Game {
  id: number;
  name: string;
  game_type: GameType;
  subject: Subject;
  description: string;
  min_grade: number;
  max_grade: number;
  thumbnail_url?: string;
  is_active: boolean;
  is_ar_enabled: boolean;
  base_points: number;
  time_limit_seconds: number;
}

export interface GameSession {
  id: number;
  user_id: number;
  game_id: number;
  started_at: string;
  ended_at?: string;
  score: number;
  accuracy: number;
  points_earned: number;
  bonus_points: number;
  is_completed: boolean;
  is_perfect: boolean;
}

export interface UserPoints {
  total_earned: number;
  total_spent: number;
  current_balance: number;
  weekly_earned: number;
  monthly_earned: number;
}

export interface DailyStreak {
  current_streak: number;
  longest_streak: number;
  last_activity_date: string;
  total_days_active: number;
}

export enum HomeworkType {
  TEXT = 'text',
  IMAGE = 'image',
  PDF = 'pdf',
  WORKSHEET = 'worksheet',
}

export interface HomeworkSubmission {
  id: number;
  title?: string;
  subject: string;
  topic?: string;
  grade_level: number;
  homework_type: HomeworkType;
  raw_text?: string;
  image_url?: string;
  file_url?: string;
  processing_status: 'pending' | 'processing' | 'completed' | 'failed';
  suggested_games?: any[];
  created_at: string;
}

export enum RedemptionType {
  CASH = 'cash',
  DIGITAL_REWARD = 'digital_reward',
  EDUCATIONAL_CONTENT = 'educational_content',
  CHARITY = 'charity',
  CUSTOM = 'custom',
}

export interface Redemption {
  id: number;
  redemption_type: RedemptionType;
  points_spent: number;
  status: string;
  created_at: string;
}