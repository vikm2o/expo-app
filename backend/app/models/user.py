from sqlalchemy import Boolean, Column, Integer, String, DateTime, ForeignKey, Enum, Float
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.db.base_class import Base
import enum


class UserRole(str, enum.Enum):
    STUDENT = "student"
    PARENT = "parent"
    TEACHER = "teacher"
    ADMIN = "admin"


class User(Base):
    __tablename__ = "users"
    
    id = Column(Integer, primary_key=True, index=True)
    email = Column(String, unique=True, index=True, nullable=False)
    username = Column(String, unique=True, index=True, nullable=False)
    full_name = Column(String, nullable=False)
    hashed_password = Column(String, nullable=False)
    role = Column(String, default="student", nullable=False)
    is_active = Column(Boolean, default=True)
    is_superuser = Column(Boolean, default=False)
    avatar_url = Column(String, nullable=True)
    date_of_birth = Column(DateTime, nullable=True)
    grade_level = Column(Integer, nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    
    # Parent-specific fields
    phone_number = Column(String, nullable=True)
    payment_method_id = Column(String, nullable=True)  # Stripe payment method
    
    # Teacher-specific fields
    school_name = Column(String, nullable=True)
    subject_specialization = Column(String, nullable=True)
    
    # Relationships
    children = relationship("ChildParentAssociation", foreign_keys="ChildParentAssociation.parent_id", back_populates="parent")
    parents = relationship("ChildParentAssociation", foreign_keys="ChildParentAssociation.child_id", back_populates="child")
    game_sessions = relationship("GameSession", back_populates="user")
    points_history = relationship("PointsHistory", back_populates="user")
    redemptions = relationship("Redemption", foreign_keys="Redemption.user_id", back_populates="user")
    parent_approved_redemptions = relationship("Redemption", foreign_keys="Redemption.parent_id", back_populates="parent")
    daily_streaks = relationship("DailyStreak", back_populates="user", uselist=False)
    achievements = relationship("UserAchievement", back_populates="user")
    homework_submissions = relationship("HomeworkSubmission", foreign_keys="HomeworkSubmission.user_id", back_populates="user")
    teacher_homework_reviews = relationship("HomeworkSubmission", foreign_keys="HomeworkSubmission.teacher_id", back_populates="teacher")


class ChildParentAssociation(Base):
    __tablename__ = "child_parent_associations"
    
    id = Column(Integer, primary_key=True, index=True)
    child_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    parent_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    relationship_type = Column(String, default="parent")  # parent, guardian, etc.
    approval_required = Column(Boolean, default=True)
    spending_limit = Column(Float, default=0.0)  # Daily spending limit
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    
    # Relationships
    child = relationship("User", foreign_keys=[child_id], back_populates="parents")
    parent = relationship("User", foreign_keys=[parent_id], back_populates="children")