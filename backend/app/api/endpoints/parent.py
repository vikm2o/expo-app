from typing import Any, List
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app import crud, models, schemas
from app.api import deps

router = APIRouter()

@router.get("/children", response_model=List[schemas.User])
def get_my_children(
    db: Session = Depends(deps.get_db),
    current_user: models.User = Depends(deps.get_current_active_user),
) -> Any:
    """
    Get children associated with the current parent user
    """
    if current_user.role != "parent":
        raise HTTPException(status_code=403, detail="Only parents can access this endpoint")
    
    # Get child-parent associations
    from app.models.user import ChildParentAssociation
    associations = db.query(ChildParentAssociation).filter(
        ChildParentAssociation.parent_id == current_user.id
    ).all()
    
    # Get children details
    child_ids = [assoc.child_id for assoc in associations]
    children = db.query(models.User).filter(models.User.id.in_(child_ids)).all()
    
    return children

@router.get("/children/{child_id}/points", response_model=schemas.UserPoints)
def get_child_points(
    *,
    db: Session = Depends(deps.get_db),
    child_id: int,
    current_user: models.User = Depends(deps.get_current_active_user),
) -> Any:
    """
    Get points information for a specific child
    """
    if current_user.role != "parent":
        raise HTTPException(status_code=403, detail="Only parents can access this endpoint")
    
    # Verify this child belongs to the parent
    from app.models.user import ChildParentAssociation
    association = db.query(ChildParentAssociation).filter(
        ChildParentAssociation.parent_id == current_user.id,
        ChildParentAssociation.child_id == child_id
    ).first()
    
    if not association:
        raise HTTPException(status_code=404, detail="Child not found or not associated with this parent")
    
    # Get child's points
    user_points = crud.crud_points.get_user_points(db, user_id=child_id)
    if not user_points:
        user_points = crud.crud_points.create_user_points(db, user_id=child_id)
    
    return user_points

@router.get("/pending-redemptions", response_model=List[schemas.Redemption])
def get_pending_redemptions(
    db: Session = Depends(deps.get_db),
    current_user: models.User = Depends(deps.get_current_active_user),
    skip: int = 0,
    limit: int = 50,
) -> Any:
    """
    Get pending redemption requests from children
    """
    if current_user.role != "parent":
        raise HTTPException(status_code=403, detail="Only parents can access this endpoint")
    
    redemptions = crud.crud_redemption.get_pending_approvals(
        db, parent_id=current_user.id, skip=skip, limit=limit
    )
    return redemptions

@router.get("/children-activity")
def get_children_activity(
    db: Session = Depends(deps.get_db),
    current_user: models.User = Depends(deps.get_current_active_user),
    skip: int = 0,
    limit: int = 20,
) -> Any:
    """
    Get recent game activity from all children
    """
    if current_user.role != "parent":
        raise HTTPException(status_code=403, detail="Only parents can access this endpoint")
    
    # Get child IDs
    from app.models.user import ChildParentAssociation
    associations = db.query(ChildParentAssociation).filter(
        ChildParentAssociation.parent_id == current_user.id
    ).all()
    child_ids = [assoc.child_id for assoc in associations]
    
    if not child_ids:
        return []
    
    # Get recent completed game sessions for all children
    from app.models.game_session import GameSession
    from app.models.game import Game
    from sqlalchemy import desc
    
    sessions = (
        db.query(GameSession)
        .join(Game)
        .join(models.User)
        .filter(GameSession.user_id.in_(child_ids))
        .filter(GameSession.status == "completed")
        .order_by(desc(GameSession.completed_at))
        .offset(skip)
        .limit(limit)
        .all()
    )
    
    # Format response with nested data
    result = []
    for session in sessions:
        result.append({
            "id": session.id,
            "user_id": session.user_id,
            "score": session.score,
            "accuracy": session.accuracy,
            "time_elapsed": session.time_elapsed,
            "completed_at": session.completed_at,
            "game": {
                "name": session.game.name,
                "subject": session.game.subject
            },
            "user": {
                "full_name": session.user.full_name
            }
        })
    
    return result

@router.post("/redemptions/{redemption_id}/approve", response_model=schemas.Redemption)
def approve_redemption(
    *,
    db: Session = Depends(deps.get_db),
    redemption_id: int,
    current_user: models.User = Depends(deps.get_current_active_user),
) -> Any:
    """
    Approve a redemption request
    """
    if current_user.role != "parent":
        raise HTTPException(status_code=403, detail="Only parents can approve redemptions")
    
    # Get redemption
    redemption = crud.crud_redemption.get(db, id=redemption_id)
    if not redemption:
        raise HTTPException(status_code=404, detail="Redemption not found")
    
    # Verify this redemption is for one of their children
    from app.models.user import ChildParentAssociation
    association = db.query(ChildParentAssociation).filter(
        ChildParentAssociation.parent_id == current_user.id,
        ChildParentAssociation.child_id == redemption.user_id
    ).first()
    
    if not association:
        raise HTTPException(status_code=403, detail="This redemption is not for your child")
    
    # Approve redemption
    try:
        redemption = crud.crud_redemption.approve_redemption(
            db, redemption_id=redemption_id, parent_id=current_user.id
        )
        
        # Process the actual redemption (deduct points, etc.)
        if redemption.reward_id:
            reward = crud.crud_reward.get(db, id=redemption.reward_id)
            if reward:
                # Deduct points
                crud.crud_points.spend_points(
                    db,
                    user_id=redemption.user_id,
                    points=redemption.points_spent,
                    transaction_type="redeemed_digital",
                    description=f"Redeemed {reward.name}",
                    redemption_id=redemption.id
                )
                
                # Update reward stats
                crud.crud_reward.increment_redemption_count(db, reward_id=reward.id)
                
                # Mark redemption as completed
                redemption = crud.crud_redemption.update(
                    db, db_obj=redemption, obj_in={"status": "completed"}
                )
        
        return redemption
        
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))

@router.post("/redemptions/{redemption_id}/reject", response_model=schemas.Redemption)
def reject_redemption(
    *,
    db: Session = Depends(deps.get_db),
    redemption_id: int,
    current_user: models.User = Depends(deps.get_current_active_user),
    reason: str = "Parent declined",
) -> Any:
    """
    Reject a redemption request
    """
    if current_user.role != "parent":
        raise HTTPException(status_code=403, detail="Only parents can reject redemptions")
    
    # Get redemption
    redemption = crud.crud_redemption.get(db, id=redemption_id)
    if not redemption:
        raise HTTPException(status_code=404, detail="Redemption not found")
    
    # Verify this redemption is for one of their children
    from app.models.user import ChildParentAssociation
    association = db.query(ChildParentAssociation).filter(
        ChildParentAssociation.parent_id == current_user.id,
        ChildParentAssociation.child_id == redemption.user_id
    ).first()
    
    if not association:
        raise HTTPException(status_code=403, detail="This redemption is not for your child")
    
    # Reject redemption
    try:
        redemption = crud.crud_redemption.reject_redemption(
            db, redemption_id=redemption_id, parent_id=current_user.id, reason=reason
        )
        return redemption
        
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))