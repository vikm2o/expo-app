from typing import Any, List
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from app import crud, models, schemas
from app.api import deps

router = APIRouter()

@router.get("/", response_model=List[schemas.Game])
def get_games(
    db: Session = Depends(deps.get_db),
    skip: int = 0,
    limit: int = 100,
    subject: str = None,
    grade_level: int = None,
) -> Any:
    """
    Get all available games with optional filtering
    """
    games = crud.crud_game.get_multi(db, skip=skip, limit=limit)
    
    # Filter by subject if provided
    if subject:
        games = [game for game in games if game.subject == subject]
    
    # Filter by grade level if provided
    if grade_level:
        games = [game for game in games if game.min_grade <= grade_level <= game.max_grade]
    
    return games

@router.get("/{game_id}", response_model=schemas.Game)
def get_game(
    *,
    db: Session = Depends(deps.get_db),
    game_id: int,
) -> Any:
    """
    Get specific game details
    """
    game = crud.crud_game.get(db, id=game_id)
    if not game:
        raise HTTPException(status_code=404, detail="Game not found")
    return game

@router.post("/{game_id}/play", response_model=schemas.GameSession)
def start_game_session(
    *,
    db: Session = Depends(deps.get_db),
    game_id: int,
    current_user: models.User = Depends(deps.get_current_active_user),
) -> Any:
    """
    Start a new game session
    """
    game = crud.crud_game.get(db, id=game_id)
    if not game:
        raise HTTPException(status_code=404, detail="Game not found")
    
    # Create new game session
    session_data = {
        "user_id": current_user.id,
        "game_id": game_id,
        "score": 0,
        "accuracy": 0.0,
        "combo_multiplier": 1.0,
        "game_data": {"level": 1, "lives": 3, "time_elapsed": 0}
    }
    
    session = crud.crud_game_session.create(db, obj_in=session_data)
    return session

@router.put("/sessions/{session_id}/complete", response_model=schemas.GameSession)
def complete_game_session(
    *,
    db: Session = Depends(deps.get_db),
    session_id: int,
    session_data: schemas.GameSessionUpdate,
    current_user: models.User = Depends(deps.get_current_active_user),
) -> Any:
    """
    Complete a game session and award points
    """
    session = crud.crud_game_session.get(db, id=session_id)
    if not session:
        raise HTTPException(status_code=404, detail="Game session not found")
    
    if session.user_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not enough permissions")
    
    # Update session with final data
    session = crud.crud_game_session.update(db, db_obj=session, obj_in=session_data)
    
    # Calculate and award points
    game = crud.crud_game.get(db, id=session.game_id)
    points_earned = calculate_points(game, session)
    
    if points_earned > 0:
        # Award points to user
        crud.crud_points.add_points(
            db, 
            user_id=current_user.id, 
            points=points_earned,
            transaction_type="earned_game",
            description=f"Completed {game.name}",
            game_session_id=session.id
        )
    
    return session

def calculate_points(game: models.Game, session: models.GameSession) -> int:
    """Calculate points based on game performance"""
    base_points = game.base_points
    
    # Apply multipliers based on performance
    multiplier = 1.0
    
    # Accuracy bonus
    if session.accuracy >= 0.9:
        multiplier += 0.5
    elif session.accuracy >= 0.8:
        multiplier += 0.3
    elif session.accuracy >= 0.7:
        multiplier += 0.1
    
    # Combo multiplier
    if session.combo_multiplier > 1:
        multiplier += (session.combo_multiplier - 1) * 0.2
    
    # Time bonus (if completed quickly)
    if game.time_limit_seconds and session.time_elapsed < game.time_limit_seconds * 0.8:
        multiplier += 0.2
    
    return int(base_points * multiplier)