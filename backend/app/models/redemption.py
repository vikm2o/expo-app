from sqlalchemy import Column, Integer, String, Float, DateTime, ForeignKey, Enum, Boolean
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from app.db.base_class import Base
import enum


class RedemptionType(str, enum.Enum):
    CASH = "cash"
    DIGITAL_REWARD = "digital_reward"
    EDUCATIONAL_CONTENT = "educational_content"
    CHARITY = "charity"
    CUSTOM = "custom"


class RedemptionStatus(str, enum.Enum):
    PENDING_APPROVAL = "pending_approval"
    APPROVED = "approved"
    REJECTED = "rejected"
    PROCESSING = "processing"
    COMPLETED = "completed"
    FAILED = "failed"
    CANCELLED = "cancelled"


class Redemption(Base):
    __tablename__ = "redemptions"
    
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    parent_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    
    redemption_type = Column(Enum(RedemptionType, name='redemption_type', create_type=False), nullable=False)
    points_spent = Column(Integer, nullable=False)
    
    # Cash redemption details
    cash_amount = Column(Float, nullable=True)
    payment_method = Column(String, nullable=True)  # bank_transfer, paypal, etc.
    payment_details = Column(String, nullable=True)  # Encrypted payment info
    
    # Digital reward details
    reward_id = Column(Integer, ForeignKey("digital_rewards.id"), nullable=True)
    
    # Status tracking
    status = Column(Enum(RedemptionStatus, name='redemption_status', create_type=False), default=RedemptionStatus.PENDING_APPROVAL)
    
    # Parent approval
    requires_approval = Column(Boolean, default=True)
    approved_at = Column(DateTime(timezone=True), nullable=True)
    rejection_reason = Column(String, nullable=True)
    
    # Processing details
    processed_at = Column(DateTime(timezone=True), nullable=True)
    transaction_id = Column(String, nullable=True)  # External transaction ID
    
    # Metadata
    notes = Column(String, nullable=True)
    extra_data = Column(String, nullable=True)  # JSON string
    
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    
    # Relationships
    user = relationship("User", foreign_keys=[user_id], back_populates="redemptions")
    parent = relationship("User", foreign_keys=[parent_id], back_populates="parent_approved_redemptions")
    points_history = relationship("PointsHistory", back_populates="redemption")
    digital_reward = relationship("DigitalReward", back_populates="redemptions")


class DigitalReward(Base):
    __tablename__ = "digital_rewards"
    
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, nullable=False)
    description = Column(String, nullable=False)
    category = Column(String, nullable=False)  # avatar, theme, power_up, etc.
    points_cost = Column(Integer, nullable=False)
    
    # Reward content
    content_type = Column(String, nullable=False)  # image, theme_config, etc.
    content_url = Column(String, nullable=True)
    content_data = Column(String, nullable=True)  # JSON string
    
    # Availability
    is_active = Column(Boolean, default=True)
    min_level = Column(Integer, default=0)
    max_quantity = Column(Integer, nullable=True)  # null = unlimited
    
    # Stats
    times_redeemed = Column(Integer, default=0)
    
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())
    
    # Relationships
    redemptions = relationship("Redemption", back_populates="digital_reward")