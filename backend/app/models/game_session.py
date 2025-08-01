from sqlalchemy import Column, Integer, String, Float, JSON, DateTime, ForeignKey, Boolean
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.db.base_class import Base


class GameSession(Base):
    __tablename__ = "game_sessions"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    game_id = Column(Integer, ForeignKey("games.id"), nullable=False)
    homework_submission_id = Column(Integer, ForeignKey("homework_submissions.id"), nullable=True)
    
    started_at = Column(DateTime(timezone=True), server_default=func.now())
    ended_at = Column(DateTime(timezone=True), nullable=True)
    duration_seconds = Column(Integer, nullable=True)
    
    score = Column(Integer, default=0)
    accuracy = Column(Float, default=0.0)
    questions_answered = Column(Integer, default=0)
    questions_correct = Column(Integer, default=0)
    
    difficulty_level = Column(Integer, default=1)
    combo_multiplier = Column(Float, default=1.0)
    max_combo = Column(Integer, default=0)
    
    points_earned = Column(Integer, default=0)
    bonus_points = Column(Integer, default=0)
    
    is_completed = Column(Boolean, default=False)
    is_perfect = Column(Boolean, default=False)
    
    # Game-specific data
    game_data = Column(JSON, nullable=True)
    
    # Analytics data
    analytics_data = Column(JSON, nullable=True)
    
    # Relationships
    user = relationship("User", back_populates="game_sessions")
    game = relationship("Game", back_populates="sessions")
    homework_submission = relationship("HomeworkSubmission", back_populates="game_sessions")
    points_history = relationship("PointsHistory", back_populates="game_session")