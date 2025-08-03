from typing import List, Optional
from sqlalchemy.orm import Session
from sqlalchemy import desc
from app.crud.base import CRUDBase
from app.models.points import UserPoints, PointsHistory
from app.schemas.points import UserPointsCreate, UserPointsUpdate, PointsHistoryCreate


class CRUDPoints(CRUDBase[PointsHistory, PointsHistoryCreate, dict]):
    def get_user_points(self, db: Session, *, user_id: int) -> Optional[UserPoints]:
        return db.query(UserPoints).filter(UserPoints.user_id == user_id).first()
    
    def create_user_points(self, db: Session, *, user_id: int) -> UserPoints:
        """Create initial points record for a user"""
        user_points = UserPoints(
            user_id=user_id,
            total_earned=0,
            total_spent=0,
            current_balance=0,
            weekly_earned=0,
            monthly_earned=0
        )
        db.add(user_points)
        db.commit()
        db.refresh(user_points)
        return user_points
    
    def add_points(
        self, 
        db: Session, 
        *, 
        user_id: int, 
        points: int, 
        transaction_type: str,
        description: str = None,
        game_session_id: int = None,
        redemption_id: int = None
    ) -> PointsHistory:
        """Add points to user's balance"""
        # Get or create user points
        user_points = self.get_user_points(db, user_id=user_id)
        if not user_points:
            user_points = self.create_user_points(db, user_id=user_id)
        
        # Update balances
        new_balance = user_points.current_balance + points
        user_points.current_balance = new_balance
        user_points.total_earned += points
        user_points.weekly_earned += points
        user_points.monthly_earned += points
        
        # Create history entry
        history = PointsHistory(
            user_id=user_id,
            game_session_id=game_session_id,
            redemption_id=redemption_id,
            transaction_type=transaction_type,
            points=points,
            balance_after=new_balance,
            description=description
        )
        
        db.add(history)
        db.commit()
        db.refresh(history)
        
        return history
    
    def spend_points(
        self, 
        db: Session, 
        *, 
        user_id: int, 
        points: int, 
        transaction_type: str,
        description: str = None,
        redemption_id: int = None
    ) -> PointsHistory:
        """Spend points from user's balance"""
        # Get user points
        user_points = self.get_user_points(db, user_id=user_id)
        if not user_points or user_points.current_balance < points:
            raise ValueError("Insufficient points")
        
        # Update balances
        new_balance = user_points.current_balance - points
        user_points.current_balance = new_balance
        user_points.total_spent += points
        
        # Create history entry (negative points for spending)
        history = PointsHistory(
            user_id=user_id,
            redemption_id=redemption_id,
            transaction_type=transaction_type,
            points=-points,  # Negative for spending
            balance_after=new_balance,
            description=description
        )
        
        db.add(history)
        db.commit()
        db.refresh(history)
        
        return history
    
    def get_user_points_history(
        self, db: Session, *, user_id: int, skip: int = 0, limit: int = 100
    ) -> List[PointsHistory]:
        return (
            db.query(PointsHistory)
            .filter(PointsHistory.user_id == user_id)
            .order_by(desc(PointsHistory.created_at))
            .offset(skip)
            .limit(limit)
            .all()
        )


crud_points = CRUDPoints(PointsHistory)