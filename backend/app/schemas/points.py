from typing import Optional
from datetime import datetime
from pydantic import BaseModel


# User Points schemas
class UserPointsBase(BaseModel):
    total_earned: int = 0
    total_spent: int = 0
    current_balance: int = 0
    weekly_earned: int = 0
    monthly_earned: int = 0


class UserPointsCreate(UserPointsBase):
    user_id: int


class UserPointsUpdate(BaseModel):
    total_earned: Optional[int] = None
    total_spent: Optional[int] = None
    current_balance: Optional[int] = None
    weekly_earned: Optional[int] = None
    monthly_earned: Optional[int] = None


class UserPoints(UserPointsBase):
    id: int
    user_id: int
    last_earned_at: Optional[datetime] = None
    last_spent_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None

    class Config:
        from_attributes = True


# Points History schemas
class PointsHistoryBase(BaseModel):
    transaction_type: str
    points: int
    balance_after: int
    description: Optional[str] = None
    extra_data: Optional[str] = None


class PointsHistoryCreate(PointsHistoryBase):
    user_id: int
    game_session_id: Optional[int] = None
    redemption_id: Optional[int] = None


class PointsHistory(PointsHistoryBase):
    id: int
    user_id: int
    game_session_id: Optional[int] = None
    redemption_id: Optional[int] = None
    created_at: datetime

    class Config:
        from_attributes = True


# Points Award schema (for admins/teachers)
class PointsAward(BaseModel):
    user_id: int
    points: int
    transaction_type: str
    description: Optional[str] = None