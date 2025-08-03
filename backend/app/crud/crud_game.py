from typing import List, Optional
from sqlalchemy.orm import Session
from app.crud.base import CRUDBase
from app.models.game import Game
from app.models.game_session import GameSession
from app.schemas.game import GameCreate, GameUpdate, GameSessionCreate, GameSessionUpdate


class CRUDGame(CRUDBase[Game, GameCreate, GameUpdate]):
    def get_by_subject(
        self, db: Session, *, subject: str, skip: int = 0, limit: int = 100
    ) -> List[Game]:
        return (
            db.query(self.model)
            .filter(Game.subject == subject)
            .offset(skip)
            .limit(limit)
            .all()
        )
    
    def get_by_grade_range(
        self, db: Session, *, grade_level: int, skip: int = 0, limit: int = 100
    ) -> List[Game]:
        return (
            db.query(self.model)
            .filter(Game.min_grade <= grade_level)
            .filter(Game.max_grade >= grade_level)
            .offset(skip)
            .limit(limit)
            .all()
        )


class CRUDGameSession(CRUDBase[GameSession, GameSessionCreate, GameSessionUpdate]):
    def get_multi_by_user(
        self, db: Session, *, user_id: int, skip: int = 0, limit: int = 100
    ) -> List[GameSession]:
        return (
            db.query(self.model)
            .filter(GameSession.user_id == user_id)
            .order_by(GameSession.started_at.desc())
            .offset(skip)
            .limit(limit)
            .all()
        )
    
    def get_user_stats(
        self, db: Session, *, user_id: int
    ) -> dict:
        """Get user's gaming statistics"""
        sessions = db.query(self.model).filter(GameSession.user_id == user_id).all()
        
        if not sessions:
            return {
                "total_sessions": 0,
                "total_score": 0,
                "average_accuracy": 0.0,
                "best_combo": 1.0,
                "total_time_played": 0
            }
        
        completed_sessions = [s for s in sessions if s.status == "completed"]
        
        return {
            "total_sessions": len(sessions),
            "completed_sessions": len(completed_sessions),
            "total_score": sum(s.score for s in completed_sessions),
            "average_accuracy": sum(s.accuracy for s in completed_sessions) / len(completed_sessions) if completed_sessions else 0.0,
            "best_combo": max((s.combo_multiplier for s in completed_sessions), default=1.0),
            "total_time_played": sum(s.time_elapsed for s in completed_sessions)
        }


crud_game = CRUDGame(Game)
crud_game_session = CRUDGameSession(GameSession)