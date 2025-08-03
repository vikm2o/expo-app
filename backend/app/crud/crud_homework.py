from typing import List, Optional
from sqlalchemy.orm import Session
from app.crud.base import CRUDBase
from app.models.homework import HomeworkSubmission, GeneratedQuestion
from app.schemas.homework import HomeworkSubmissionCreate, HomeworkSubmissionUpdate, GeneratedQuestionCreate


class CRUDHomework(CRUDBase[HomeworkSubmission, HomeworkSubmissionCreate, HomeworkSubmissionUpdate]):
    def get_multi_by_user(
        self, db: Session, *, user_id: int, skip: int = 0, limit: int = 100
    ) -> List[HomeworkSubmission]:
        return (
            db.query(self.model)
            .filter(HomeworkSubmission.user_id == user_id)
            .order_by(HomeworkSubmission.created_at.desc())
            .offset(skip)
            .limit(limit)
            .all()
        )
    
    def get_by_status(
        self, db: Session, *, status: str, skip: int = 0, limit: int = 100
    ) -> List[HomeworkSubmission]:
        return (
            db.query(self.model)
            .filter(HomeworkSubmission.processing_status == status)
            .order_by(HomeworkSubmission.created_at.desc())
            .offset(skip)
            .limit(limit)
            .all()
        )
    
    def create_generated_question(
        self, db: Session, *, obj_in: dict
    ) -> GeneratedQuestion:
        """Create a generated question from homework analysis"""
        question = GeneratedQuestion(**obj_in)
        db.add(question)
        db.commit()
        db.refresh(question)
        return question


crud_homework = CRUDHomework(HomeworkSubmission)