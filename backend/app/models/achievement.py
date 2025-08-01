from sqlalchemy import Column, Integer, String, DateTime, ForeignKey, Boolean, JSON
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.db.base_class import Base


class Achievement(Base):
    __tablename__ = "achievements"
    
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, nullable=False)
    description = Column(String, nullable=False)
    category = Column(String, nullable=False)  # academic, social, special, etc.
    
    # Achievement requirements
    requirement_type = Column(String, nullable=False)  # streak, score, games_played, etc.
    requirement_value = Column(Integer, nullable=False)
    requirement_config = Column(JSON, nullable=True)  # Additional requirements
    
    # Rewards
    points_reward = Column(Integer, default=0)
    badge_url = Column(String, nullable=True)
    
    # Display
    icon_name = Column(String, nullable=True)
    color_scheme = Column(String, nullable=True)
    rarity = Column(String, default="common")  # common, rare, epic, legendary
    
    is_active = Column(Boolean, default=True)
    is_secret = Column(Boolean, default=False)
    
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    
    # Relationships
    user_achievements = relationship("UserAchievement", back_populates="achievement")


class UserAchievement(Base):
    __tablename__ = "user_achievements"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    achievement_id = Column(Integer, ForeignKey("achievements.id"), nullable=False)
    
    earned_at = Column(DateTime(timezone=True), server_default=func.now())
    progress = Column(Integer, default=0)  # For progressive achievements
    is_completed = Column(Boolean, default=False)
    
    # Notification tracking
    notification_sent = Column(Boolean, default=False)
    viewed_at = Column(DateTime(timezone=True), nullable=True)
    
    # Relationships
    user = relationship("User", back_populates="achievements")
    achievement = relationship("Achievement", back_populates="user_achievements")