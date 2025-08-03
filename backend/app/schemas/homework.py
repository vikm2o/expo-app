from typing import Optional, Dict, Any, List
from datetime import datetime
from pydantic import BaseModel


# Shared properties
class HomeworkSubmissionBase(BaseModel):
    title: Optional[str] = None
    subject: str
    topic: Optional[str] = None
    grade_level: int
    homework_type: str
    raw_text: Optional[str] = None
    image_url: Optional[str] = None
    file_url: Optional[str] = None
    source: Optional[str] = "manual"
    due_date: Optional[datetime] = None


# Properties to receive on homework submission creation
class HomeworkSubmissionCreate(HomeworkSubmissionBase):
    user_id: int


# Properties to receive on homework submission update
class HomeworkSubmissionUpdate(BaseModel):
    title: Optional[str] = None
    subject: Optional[str] = None
    topic: Optional[str] = None
    grade_level: Optional[int] = None
    processing_status: Optional[str] = None
    ai_analysis: Optional[Dict[str, Any]] = None
    detected_questions: Optional[List[Dict[str, Any]]] = None
    suggested_games: Optional[List[Dict[str, Any]]] = None
    processed_at: Optional[datetime] = None


# Properties shared by models stored in DB
class HomeworkSubmissionInDBBase(HomeworkSubmissionBase):
    id: int
    user_id: int
    teacher_id: Optional[int] = None
    processing_status: str
    ai_analysis: Optional[Dict[str, Any]] = None
    detected_questions: Optional[List[Dict[str, Any]]] = None
    suggested_games: Optional[List[Dict[str, Any]]] = None
    created_at: datetime
    processed_at: Optional[datetime] = None

    class Config:
        from_attributes = True


# Properties to return to client
class HomeworkSubmission(HomeworkSubmissionInDBBase):
    pass


# Properties properties stored in DB
class HomeworkSubmissionInDB(HomeworkSubmissionInDBBase):
    pass


# Generated Question schemas
class GeneratedQuestionBase(BaseModel):
    question_text: str
    question_type: str
    correct_answer: str
    answer_options: Optional[Dict[str, Any]] = None
    difficulty: Optional[int] = 1
    points_value: Optional[int] = 20
    suggested_game_type: str
    game_config: Optional[Dict[str, Any]] = None


class GeneratedQuestionCreate(GeneratedQuestionBase):
    homework_submission_id: int


class GeneratedQuestionUpdate(BaseModel):
    question_text: Optional[str] = None
    question_type: Optional[str] = None
    correct_answer: Optional[str] = None
    answer_options: Optional[Dict[str, Any]] = None
    difficulty: Optional[int] = None
    points_value: Optional[int] = None
    suggested_game_type: Optional[str] = None
    game_config: Optional[Dict[str, Any]] = None


class GeneratedQuestion(GeneratedQuestionBase):
    id: int
    homework_submission_id: int
    created_at: datetime

    class Config:
        from_attributes = True