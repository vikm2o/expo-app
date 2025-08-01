from sqlalchemy import Column, Integer, String, Float, JSON, DateTime, Enum, Boolean
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.db.base_class import Base
import enum


class GameType(str, enum.Enum):
    NUMBER_NINJA = "number_ninja"
    MATH_TOWER_DEFENSE = "math_tower_defense"
    WORD_WIZARD = "word_wizard"
    GRAMMAR_GUARDIAN = "grammar_guardian"
    LAB_EXPLORER = "lab_explorer"
    ECOSYSTEM_MANAGER = "ecosystem_manager"
    PHYSICS_PLAYGROUND = "physics_playground"
    HISTORY_QUEST = "history_quest"


class Subject(str, enum.Enum):
    MATH = "math"
    LANGUAGE_ARTS = "language_arts"
    SCIENCE = "science"
    SOCIAL_STUDIES = "social_studies"
    FOREIGN_LANGUAGE = "foreign_language"


class Game(Base):
    __tablename__ = "games"
    
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, nullable=False)
    game_type = Column(Enum(GameType), nullable=False)
    subject = Column(Enum(Subject), nullable=False)
    description = Column(String, nullable=False)
    min_grade = Column(Integer, default=1)
    max_grade = Column(Integer, default=12)
    difficulty_range = Column(JSON, default={"min": 1, "max": 5})
    thumbnail_url = Column(String, nullable=True)
    is_active = Column(Boolean, default=True)
    is_ar_enabled = Column(Boolean, default=False)
    base_points = Column(Integer, default=10)
    time_limit_seconds = Column(Integer, default=300)  # 5 minutes default
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    
    # Game configuration template
    config_template = Column(JSON, nullable=True)
    
    # Relationships
    sessions = relationship("GameSession", back_populates="game")


class GameTemplate(Base):
    __tablename__ = "game_templates"
    
    id = Column(Integer, primary_key=True, index=True)
    game_id = Column(Integer, nullable=False)
    topic = Column(String, nullable=False)
    difficulty = Column(Integer, default=1)
    config = Column(JSON, nullable=False)  # Specific game configuration
    created_at = Column(DateTime(timezone=True), server_default=func.now())