from sqlalchemy import Column, Integer, String, Float, DateTime, ForeignKey, Enum
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.db.base_class import Base
import enum


class PointTransactionType(str, enum.Enum):
    EARNED_GAME = "earned_game"
    EARNED_STREAK = "earned_streak"
    EARNED_ACHIEVEMENT = "earned_achievement"
    EARNED_CHALLENGE = "earned_challenge"
    REDEEMED_CASH = "redeemed_cash"
    REDEEMED_DIGITAL = "redeemed_digital"
    REDEEMED_CHARITY = "redeemed_charity"
    BONUS = "bonus"
    PENALTY = "penalty"
    EXPIRED = "expired"


class PointsHistory(Base):
    __tablename__ = "points_history"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    game_session_id = Column(Integer, ForeignKey("game_sessions.id"), nullable=True)
    redemption_id = Column(Integer, ForeignKey("redemptions.id"), nullable=True)
    
    transaction_type = Column(Enum(PointTransactionType, name='point_transaction_type', create_type=False), nullable=False)
    points = Column(Integer, nullable=False)  # Positive for earned, negative for spent
    balance_after = Column(Integer, nullable=False)
    
    description = Column(String, nullable=True)
    extra_data = Column(String, nullable=True)  # JSON string for additional data
    
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    
    # Relationships
    user = relationship("User", back_populates="points_history")
    game_session = relationship("GameSession", back_populates="points_history")
    redemption = relationship("Redemption", back_populates="points_history")


class UserPoints(Base):
    __tablename__ = "user_points"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), unique=True, nullable=False)
    
    total_earned = Column(Integer, default=0)
    total_spent = Column(Integer, default=0)
    current_balance = Column(Integer, default=0)
    
    weekly_earned = Column(Integer, default=0)
    monthly_earned = Column(Integer, default=0)
    
    last_earned_at = Column(DateTime(timezone=True), nullable=True)
    last_spent_at = Column(DateTime(timezone=True), nullable=True)
    
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())


class DailyStreak(Base):
    __tablename__ = "daily_streaks"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), unique=True, nullable=False)
    
    current_streak = Column(Integer, default=0)
    longest_streak = Column(Integer, default=0)
    last_activity_date = Column(DateTime, nullable=True)
    
    total_days_active = Column(Integer, default=0)
    
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    
    # Relationships
    user = relationship("User", back_populates="daily_streaks")