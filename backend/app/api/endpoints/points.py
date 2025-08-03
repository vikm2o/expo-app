from typing import Any, List
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app import crud, models, schemas
from app.api import deps

router = APIRouter()

@router.get("/me", response_model=schemas.UserPoints)
def get_my_points(
    db: Session = Depends(deps.get_db),
    current_user: models.User = Depends(deps.get_current_active_user),
) -> Any:
    """
    Get current user's points summary
    """
    user_points = crud.crud_points.get_user_points(db, user_id=current_user.id)
    if not user_points:
        # Create initial points record if it doesn't exist
        user_points = crud.crud_points.create_user_points(db, user_id=current_user.id)
    
    return user_points

@router.get("/history", response_model=List[schemas.PointsHistory])
def get_points_history(
    db: Session = Depends(deps.get_db),
    current_user: models.User = Depends(deps.get_current_active_user),
    skip: int = 0,
    limit: int = 50,
) -> Any:
    """
    Get current user's points transaction history
    """
    history = crud.crud_points.get_user_points_history(
        db, user_id=current_user.id, skip=skip, limit=limit
    )
    return history

@router.post("/award", response_model=schemas.PointsHistory)
def award_points(
    *,
    db: Session = Depends(deps.get_db),
    current_user: models.User = Depends(deps.get_current_active_user),
    points_data: schemas.PointsAward,
) -> Any:
    """
    Award points to a user (admin/teacher only)
    """
    if current_user.role not in ["admin", "teacher"]:
        raise HTTPException(status_code=403, detail="Not enough permissions")
    
    # Award points
    transaction = crud.crud_points.add_points(
        db,
        user_id=points_data.user_id,
        points=points_data.points,
        transaction_type=points_data.transaction_type,
        description=points_data.description
    )
    
    return transaction