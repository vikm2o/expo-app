from typing import Any, List
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form
from sqlalchemy.orm import Session
from app import crud, models, schemas
from app.api import deps
from app.core.config import settings

router = APIRouter()

@router.post("/submit", response_model=schemas.HomeworkSubmission)
def submit_homework(
    *,
    db: Session = Depends(deps.get_db),
    current_user: models.User = Depends(deps.get_current_active_user),
    title: str = Form(...),
    subject: str = Form(...),
    topic: str = Form(None),
    grade_level: int = Form(...),
    homework_type: str = Form(...),
    raw_text: str = Form(None),
    file: UploadFile = File(None)
) -> Any:
    """
    Submit homework for AI analysis
    """
    # Validate homework type and content
    if homework_type == "text" and not raw_text:
        raise HTTPException(status_code=400, detail="Text content is required for text type homework")
    
    if homework_type != "text" and not file:
        raise HTTPException(status_code=400, detail="File is required for non-text homework")
    
    # Process file upload if provided
    file_url = None
    if file:
        # In a real app, you'd upload to cloud storage (S3, etc.)
        # For now, we'll just store the filename
        file_url = f"/uploads/{file.filename}"
    
    # Create homework submission
    homework_data = {
        "user_id": current_user.id,
        "title": title,
        "subject": subject,
        "topic": topic,
        "grade_level": grade_level,
        "homework_type": homework_type,
        "raw_text": raw_text,
        "file_url": file_url,
        "processing_status": "pending"
    }
    
    homework = crud.crud_homework.create(db, obj_in=homework_data)
    
    # TODO: Queue for AI analysis
    # This would typically trigger an async task to analyze the homework
    # For now, we'll just return the submission
    
    return homework

@router.get("/", response_model=List[schemas.HomeworkSubmission])
def get_my_homework(
    db: Session = Depends(deps.get_db),
    current_user: models.User = Depends(deps.get_current_active_user),
    skip: int = 0,
    limit: int = 100,
) -> Any:
    """
    Get current user's homework submissions
    """
    homework = crud.crud_homework.get_multi_by_user(
        db, user_id=current_user.id, skip=skip, limit=limit
    )
    return homework

@router.get("/{homework_id}", response_model=schemas.HomeworkSubmission)
def get_homework(
    *,
    db: Session = Depends(deps.get_db),
    homework_id: int,
    current_user: models.User = Depends(deps.get_current_active_user),
) -> Any:
    """
    Get specific homework submission
    """
    homework = crud.crud_homework.get(db, id=homework_id)
    if not homework:
        raise HTTPException(status_code=404, detail="Homework not found")
    
    # Check if user owns this homework or is a teacher
    if homework.user_id != current_user.id and current_user.role not in ["teacher", "admin"]:
        raise HTTPException(status_code=403, detail="Not enough permissions")
    
    return homework