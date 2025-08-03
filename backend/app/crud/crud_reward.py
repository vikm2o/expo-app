from typing import List, Optional
from sqlalchemy.orm import Session
from sqlalchemy import desc
from app.crud.base import CRUDBase
from app.models.redemption import DigitalReward, Redemption
from app.schemas.redemption import DigitalRewardCreate, DigitalRewardUpdate, RedemptionCreate, RedemptionUpdate


class CRUDReward(CRUDBase[DigitalReward, DigitalRewardCreate, DigitalRewardUpdate]):
    def get_active_rewards(
        self, db: Session, *, skip: int = 0, limit: int = 100
    ) -> List[DigitalReward]:
        return (
            db.query(self.model)
            .filter(DigitalReward.is_active == True)
            .order_by(DigitalReward.points_cost)
            .offset(skip)
            .limit(limit)
            .all()
        )
    
    def get_by_category(
        self, db: Session, *, category: str, skip: int = 0, limit: int = 100
    ) -> List[DigitalReward]:
        return (
            db.query(self.model)
            .filter(DigitalReward.category == category)
            .filter(DigitalReward.is_active == True)
            .offset(skip)
            .limit(limit)
            .all()
        )
    
    def increment_redemption_count(self, db: Session, *, reward_id: int) -> DigitalReward:
        """Increment the times_redeemed counter for a reward"""
        reward = self.get(db, id=reward_id)
        if reward:
            reward.times_redeemed += 1
            db.commit()
            db.refresh(reward)
        return reward


class CRUDRedemption(CRUDBase[Redemption, RedemptionCreate, RedemptionUpdate]):
    def get_multi_by_user(
        self, db: Session, *, user_id: int, skip: int = 0, limit: int = 100
    ) -> List[Redemption]:
        return (
            db.query(self.model)
            .filter(Redemption.user_id == user_id)
            .order_by(desc(Redemption.created_at))
            .offset(skip)
            .limit(limit)
            .all()
        )
    
    def get_pending_approvals(
        self, db: Session, *, parent_id: int = None, skip: int = 0, limit: int = 100
    ) -> List[Redemption]:
        query = db.query(self.model).filter(Redemption.status == "pending_approval")
        
        if parent_id:
            # Get redemptions for children of this parent
            from app.models.user import ChildParentAssociation
            child_ids = db.query(ChildParentAssociation.child_id).filter(
                ChildParentAssociation.parent_id == parent_id
            ).subquery()
            query = query.filter(Redemption.user_id.in_(child_ids))
        
        return (
            query
            .order_by(desc(Redemption.created_at))
            .offset(skip)
            .limit(limit)
            .all()
        )
    
    def approve_redemption(
        self, db: Session, *, redemption_id: int, parent_id: int
    ) -> Redemption:
        """Approve a redemption request"""
        redemption = self.get(db, id=redemption_id)
        if not redemption:
            raise ValueError("Redemption not found")
        
        if redemption.status != "pending_approval":
            raise ValueError("Redemption is not pending approval")
        
        # Update redemption
        redemption.status = "approved"
        redemption.parent_id = parent_id
        
        # Process the redemption (deduct points, etc.)
        # This would be handled by the reward service
        
        db.commit()
        db.refresh(redemption)
        return redemption
    
    def reject_redemption(
        self, db: Session, *, redemption_id: int, parent_id: int, reason: str = None
    ) -> Redemption:
        """Reject a redemption request"""
        redemption = self.get(db, id=redemption_id)
        if not redemption:
            raise ValueError("Redemption not found")
        
        if redemption.status != "pending_approval":
            raise ValueError("Redemption is not pending approval")
        
        # Update redemption
        redemption.status = "rejected"
        redemption.parent_id = parent_id
        redemption.rejection_reason = reason
        
        db.commit()
        db.refresh(redemption)
        return redemption


crud_reward = CRUDReward(DigitalReward)
crud_redemption = CRUDRedemption(Redemption)