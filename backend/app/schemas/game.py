from typing import Optional, Dict, Any
from datetime import datetime
from pydantic import BaseModel


# Game schemas
class GameBase(BaseModel):
    name: str
    game_type: str
    subject: str
    description: str
    min_grade: int
    max_grade: int
    base_points: int
    time_limit_seconds: Optional[int] = None
    thumbnail_url: Optional[str] = None
    difficulty_range: Optional[Dict[str, Any]] = None
    config_template: Optional[Dict[str, Any]] = None


class GameCreate(GameBase):
    pass


class GameUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None
    base_points: Optional[int] = None
    time_limit_seconds: Optional[int] = None
    thumbnail_url: Optional[str] = None
    difficulty_range: Optional[Dict[str, Any]] = None
    config_template: Optional[Dict[str, Any]] = None


class Game(GameBase):
    id: int
    created_at: datetime
    updated_at: Optional[datetime] = None

    class Config:
        from_attributes = True


# Game Session schemas
class GameSessionBase(BaseModel):
    score: Optional[int] = 0
    accuracy: Optional[float] = 0.0
    questions_answered: Optional[int] = 0
    questions_correct: Optional[int] = 0
    difficulty_level: Optional[int] = 1
    combo_multiplier: Optional[float] = 1.0
    max_combo: Optional[int] = 0
    points_earned: Optional[int] = 0
    bonus_points: Optional[int] = 0
    is_completed: Optional[bool] = False
    is_perfect: Optional[bool] = False
    game_data: Optional[Dict[str, Any]] = None
    analytics_data: Optional[Dict[str, Any]] = None


class GameSessionCreate(GameSessionBase):
    user_id: int
    game_id: int
    homework_submission_id: Optional[int] = None


class GameSessionUpdate(BaseModel):
    score: Optional[int] = None
    accuracy: Optional[float] = None
    questions_answered: Optional[int] = None
    questions_correct: Optional[int] = None
    difficulty_level: Optional[int] = None
    combo_multiplier: Optional[float] = None
    max_combo: Optional[int] = None
    points_earned: Optional[int] = None
    bonus_points: Optional[int] = None
    is_completed: Optional[bool] = None
    is_perfect: Optional[bool] = None
    duration_seconds: Optional[int] = None
    ended_at: Optional[datetime] = None
    game_data: Optional[Dict[str, Any]] = None
    analytics_data: Optional[Dict[str, Any]] = None


class GameSession(GameSessionBase):
    id: int
    user_id: int
    game_id: int
    homework_submission_id: Optional[int] = None
    started_at: datetime
    ended_at: Optional[datetime] = None
    duration_seconds: Optional[int] = None

    class Config:
        from_attributes = True


# Game Template schemas
class GameTemplateBase(BaseModel):
    name: str
    description: str
    config: Dict[str, Any]


class GameTemplateCreate(GameTemplateBase):
    game_id: int


class GameTemplateUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None
    config: Optional[Dict[str, Any]] = None


class GameTemplate(GameTemplateBase):
    id: int
    game_id: int
    created_at: datetime

    class Config:
        from_attributes = True