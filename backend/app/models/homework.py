from sqlalchemy import Column, Integer, String, Text, DateTime, ForeignKey, Enum, JSON
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.db.base_class import Base
import enum


class HomeworkType(str, enum.Enum):
    TEXT = "text"
    IMAGE = "image"
    PDF = "pdf"
    WORKSHEET = "worksheet"


class ProcessingStatus(str, enum.Enum):
    PENDING = "pending"
    PROCESSING = "processing"
    COMPLETED = "completed"
    FAILED = "failed"


class HomeworkSubmission(Base):
    __tablename__ = "homework_submissions"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    teacher_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    
    title = Column(String, nullable=True)
    subject = Column(String, nullable=False)
    topic = Column(String, nullable=True)
    grade_level = Column(Integer, nullable=False)
    
    homework_type = Column(Enum(HomeworkType, name='homework_type', create_type=False), nullable=False)
    
    # Content storage
    raw_text = Column(Text, nullable=True)
    image_url = Column(String, nullable=True)
    file_url = Column(String, nullable=True)
    
    # AI Analysis results
    processing_status = Column(Enum(ProcessingStatus, name='processing_status', create_type=False), default=ProcessingStatus.PENDING)
    ai_analysis = Column(JSON, nullable=True)  # Structured analysis from LLM
    detected_questions = Column(JSON, nullable=True)  # Array of parsed questions
    suggested_games = Column(JSON, nullable=True)  # Array of game suggestions
    
    # Metadata
    source = Column(String, default="manual")  # manual, teacher_assigned, etc.
    due_date = Column(DateTime(timezone=True), nullable=True)
    
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    processed_at = Column(DateTime(timezone=True), nullable=True)
    
    # Relationships
    user = relationship("User", foreign_keys=[user_id], back_populates="homework_submissions")
    teacher = relationship("User", foreign_keys=[teacher_id], back_populates="teacher_homework_reviews")
    game_sessions = relationship("GameSession", back_populates="homework_submission")
    generated_questions = relationship("GeneratedQuestion", back_populates="homework_submission")


class GeneratedQuestion(Base):
    __tablename__ = "generated_questions"
    
    id = Column(Integer, primary_key=True, index=True)
    homework_submission_id = Column(Integer, ForeignKey("homework_submissions.id"), nullable=False)
    
    question_text = Column(Text, nullable=False)
    question_type = Column(String, nullable=False)  # multiple_choice, fill_blank, etc.
    correct_answer = Column(String, nullable=False)
    answer_options = Column(JSON, nullable=True)  # For multiple choice
    
    difficulty = Column(Integer, default=1)
    points_value = Column(Integer, default=20)
    
    # Game mapping
    suggested_game_type = Column(String, nullable=False)
    game_config = Column(JSON, nullable=True)
    
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    
    # Relationships
    homework_submission = relationship("HomeworkSubmission", back_populates="generated_questions")