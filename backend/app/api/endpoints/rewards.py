from typing import Any, List
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app import crud, models, schemas
from app.api import deps

router = APIRouter()

@router.get("/digital", response_model=List[schemas.DigitalReward])
def get_digital_rewards(
    db: Session = Depends(deps.get_db),
    current_user: models.User = Depends(deps.get_current_active_user),
    skip: int = 0,
    limit: int = 100,
) -> Any:
    """
    Get all available digital rewards
    """
    rewards = crud.crud_reward.get_active_rewards(db, skip=skip, limit=limit)
    
    # Filter by user level if rewards have level requirements
    user_level = getattr(current_user, 'level', 1)  # Default to level 1
    filtered_rewards = [
        reward for reward in rewards 
        if reward.min_level <= user_level
    ]
    
    return filtered_rewards

@router.post("/{reward_id}/redeem", response_model=schemas.Redemption)
def redeem_reward(
    *,
    db: Session = Depends(deps.get_db),
    reward_id: int,
    current_user: models.User = Depends(deps.get_current_active_user),
) -> Any:
    """
    Redeem a digital reward
    """
    # Get the reward
    reward = crud.crud_reward.get(db, id=reward_id)
    if not reward:
        raise HTTPException(status_code=404, detail="Reward not found")
    
    if not reward.is_active:
        raise HTTPException(status_code=400, detail="Reward is not available")
    
    # Check user points
    user_points = crud.crud_points.get_user_points(db, user_id=current_user.id)
    if not user_points or user_points.current_balance < reward.points_cost:
        raise HTTPException(status_code=400, detail="Insufficient points")
    
    # Check level requirement
    user_level = getattr(current_user, 'level', 1)
    if reward.min_level > user_level:
        raise HTTPException(status_code=400, detail="Level requirement not met")
    
    # Check quantity limit
    if reward.max_quantity is not None:
        if reward.times_redeemed >= reward.max_quantity:
            raise HTTPException(status_code=400, detail="Reward is out of stock")
    
    # Determine if parent approval is required
    requires_approval = current_user.role == "student" and reward.points_cost >= 100
    
    # Create redemption
    redemption_data = {
        "user_id": current_user.id,
        "reward_id": reward_id,
        "redemption_type": "digital_reward",
        "points_spent": reward.points_cost,
        "status": "pending_approval" if requires_approval else "approved",
        "requires_approval": requires_approval
    }
    
    redemption = crud.crud_redemption.create(db, obj_in=redemption_data)
    
    # If no approval required, process immediately
    if not requires_approval:
        # Deduct points
        crud.crud_points.spend_points(
            db,
            user_id=current_user.id,
            points=reward.points_cost,
            transaction_type="redeemed_digital",
            description=f"Redeemed {reward.name}",
            redemption_id=redemption.id
        )
        
        # Update reward stats
        crud.crud_reward.increment_redemption_count(db, reward_id=reward_id)
        
        # Update redemption status
        redemption = crud.crud_redemption.update(
            db, db_obj=redemption, obj_in={"status": "completed"}
        )
    
    return redemption

@router.get("/redemptions/me", response_model=List[schemas.Redemption])
def get_my_redemptions(
    db: Session = Depends(deps.get_db),
    current_user: models.User = Depends(deps.get_current_active_user),
    skip: int = 0,
    limit: int = 50,
) -> Any:
    """
    Get current user's redemption history
    """
    redemptions = crud.crud_redemption.get_multi_by_user(
        db, user_id=current_user.id, skip=skip, limit=limit
    )
    return redemptions