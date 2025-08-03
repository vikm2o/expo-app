from typing import Optional
from datetime import datetime
from pydantic import BaseModel


# Digital Reward schemas
class DigitalRewardBase(BaseModel):
    name: str
    description: str
    category: str
    points_cost: int
    content_type: str
    content_url: Optional[str] = None
    content_data: Optional[str] = None
    is_active: bool = True
    min_level: int = 0
    max_quantity: Optional[int] = None


class DigitalRewardCreate(DigitalRewardBase):
    pass


class DigitalRewardUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None
    category: Optional[str] = None
    points_cost: Optional[int] = None
    content_type: Optional[str] = None
    content_url: Optional[str] = None
    content_data: Optional[str] = None
    is_active: Optional[bool] = None
    min_level: Optional[int] = None
    max_quantity: Optional[int] = None


class DigitalReward(DigitalRewardBase):
    id: int
    times_redeemed: int
    created_at: datetime
    updated_at: Optional[datetime] = None

    class Config:
        from_attributes = True


# Redemption schemas
class RedemptionBase(BaseModel):
    redemption_type: str
    points_spent: int
    cash_amount: Optional[float] = None
    payment_method: Optional[str] = None
    payment_details: Optional[str] = None
    requires_approval: bool = True
    notes: Optional[str] = None
    extra_data: Optional[str] = None


class RedemptionCreate(RedemptionBase):
    user_id: int
    parent_id: Optional[int] = None
    reward_id: Optional[int] = None
    status: str = "pending_approval"


class RedemptionUpdate(BaseModel):
    status: Optional[str] = None
    parent_id: Optional[int] = None
    approved_at: Optional[datetime] = None
    rejection_reason: Optional[str] = None
    processed_at: Optional[datetime] = None
    transaction_id: Optional[str] = None
    notes: Optional[str] = None


class Redemption(RedemptionBase):
    id: int
    user_id: int
    parent_id: Optional[int] = None
    reward_id: Optional[int] = None
    status: str
    approved_at: Optional[datetime] = None
    rejection_reason: Optional[str] = None
    processed_at: Optional[datetime] = None
    transaction_id: Optional[str] = None
    created_at: datetime
    updated_at: Optional[datetime] = None
    
    # Nested relationships
    digital_reward: Optional[DigitalReward] = None

    class Config:
        from_attributes = True