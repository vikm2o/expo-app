from typing import Any, List, Dict
from fastapi import APIRouter, Depends, HTTPException, BackgroundTasks
from sqlalchemy.orm import Session
from app import crud, models, schemas
from app.api import deps
from app.core.config import settings
import json
import re

router = APIRouter()

# Mock LLM service - in production, this would integrate with OpenAI, Claude, etc.
class MockLLMService:
    @staticmethod
    def analyze_homework(homework_text: str, subject: str, grade_level: int) -> Dict[str, Any]:
        """
        Mock LLM analysis of homework content
        In production, this would call an actual LLM API
        """
        # Generate mock analysis based on subject and content
        analysis = {
            "subject_analysis": {
                "primary_subject": subject,
                "topics_covered": MockLLMService._extract_topics(homework_text, subject),
                "difficulty_level": min(grade_level, 5),
                "estimated_time_minutes": len(homework_text.split()) // 10 + 5
            },
            "learning_objectives": MockLLMService._generate_learning_objectives(subject, grade_level),
            "questions_detected": MockLLMService._extract_questions(homework_text),
            "recommended_games": MockLLMService._recommend_games(subject, grade_level)
        }
        
        return analysis
    
    @staticmethod
    def _extract_topics(text: str, subject: str) -> List[str]:
        """Extract topics based on subject and text content"""
        if subject == "math":
            topics = []
            if any(word in text.lower() for word in ["add", "addition", "plus", "+"]):
                topics.append("Addition")
            if any(word in text.lower() for word in ["subtract", "subtraction", "minus", "-"]):
                topics.append("Subtraction")
            if any(word in text.lower() for word in ["multiply", "multiplication", "times", "x", "*"]):
                topics.append("Multiplication")
            if any(word in text.lower() for word in ["divide", "division", "÷", "/"]):
                topics.append("Division")
            if any(word in text.lower() for word in ["fraction", "fractions"]):
                topics.append("Fractions")
            return topics or ["Basic Math"]
        
        elif subject == "language_arts":
            topics = []
            if any(word in text.lower() for word in ["spell", "spelling"]):
                topics.append("Spelling")
            if any(word in text.lower() for word in ["grammar", "sentence", "verb", "noun"]):
                topics.append("Grammar")
            if any(word in text.lower() for word in ["read", "reading", "story"]):
                topics.append("Reading Comprehension")
            return topics or ["Language Arts"]
        
        return [subject.replace("_", " ").title()]
    
    @staticmethod
    def _generate_learning_objectives(subject: str, grade_level: int) -> List[str]:
        """Generate learning objectives based on subject and grade"""
        if subject == "math":
            return [
                f"Practice grade {grade_level} math operations",
                "Improve calculation accuracy and speed",
                "Apply mathematical concepts to problem solving"
            ]
        elif subject == "language_arts":
            return [
                "Enhance vocabulary and spelling skills",
                "Improve reading comprehension",
                "Practice proper grammar and sentence structure"
            ]
        elif subject == "science":
            return [
                "Understand scientific concepts and principles",
                "Practice scientific reasoning",
                "Apply knowledge through experiments"
            ]
        
        return [f"Master {subject.replace('_', ' ').title()} concepts"]
    
    @staticmethod
    def _extract_questions(text: str) -> List[Dict[str, Any]]:
        """Extract and analyze questions from homework text"""
        questions = []
        
        # Simple regex to find questions
        question_patterns = [
            r'(\d+\.?\s*[^\n]*\?)',  # Numbered questions ending with ?
            r'([A-Z][^\n]*\?)',      # Questions starting with capital letter
            r'(\d+\.\s*[^\n]*=)',    # Math equations
        ]
        
        for pattern in question_patterns:
            matches = re.findall(pattern, text)
            for match in matches[:5]:  # Limit to first 5 questions
                question_type = "multiple_choice"
                if "=" in match or any(op in match for op in ["+", "-", "×", "÷", "*", "/"]):
                    question_type = "math_problem"
                elif "?" in match:
                    question_type = "open_ended"
                
                questions.append({
                    "text": match.strip(),
                    "type": question_type,
                    "difficulty": 3,
                    "points_value": 20,
                    "estimated_time_seconds": 30
                })
        
        if not questions:
            # Generate a sample question if none found
            questions.append({
                "text": "Sample practice question based on the homework content",
                "type": "multiple_choice",
                "difficulty": 3,
                "points_value": 20,
                "estimated_time_seconds": 30
            })
        
        return questions
    
    @staticmethod
    def _recommend_games(subject: str, grade_level: int) -> List[Dict[str, Any]]:
        """Recommend games based on subject and grade level"""
        game_recommendations = {
            "math": [
                {
                    "game_type": "number_ninja",
                    "name": "Number Ninja",
                    "reason": "Practice arithmetic operations with engaging gameplay",
                    "difficulty_adjustment": min(grade_level, 8),
                    "estimated_playtime_minutes": 10
                },
                {
                    "game_type": "math_tower_defense",
                    "name": "Math Tower Defense",
                    "reason": "Apply math skills in strategic scenarios",
                    "difficulty_adjustment": min(grade_level, 10),
                    "estimated_playtime_minutes": 15
                }
            ],
            "language_arts": [
                {
                    "game_type": "word_wizard",
                    "name": "Word Wizard",
                    "reason": "Improve spelling and vocabulary",
                    "difficulty_adjustment": min(grade_level, 8),
                    "estimated_playtime_minutes": 8
                },
                {
                    "game_type": "grammar_guardian",
                    "name": "Grammar Guardian",
                    "reason": "Practice proper grammar and sentence structure",
                    "difficulty_adjustment": min(grade_level, 10),
                    "estimated_playtime_minutes": 12
                }
            ],
            "science": [
                {
                    "game_type": "lab_explorer",
                    "name": "Lab Explorer",
                    "reason": "Explore scientific concepts through virtual experiments",
                    "difficulty_adjustment": min(grade_level, 12),
                    "estimated_playtime_minutes": 20
                }
            ]
        }
        
        return game_recommendations.get(subject, [])

@router.post("/analyze-homework/{homework_id}")
async def analyze_homework(
    *,
    background_tasks: BackgroundTasks,
    db: Session = Depends(deps.get_db),
    homework_id: int,
    current_user: models.User = Depends(deps.get_current_active_user),
) -> Any:
    """
    Trigger AI analysis of homework submission
    """
    # Get homework submission
    homework = crud.crud_homework.get(db, id=homework_id)
    if not homework:
        raise HTTPException(status_code=404, detail="Homework not found")
    
    # Check permissions
    if homework.user_id != current_user.id and current_user.role not in ["teacher", "admin"]:
        raise HTTPException(status_code=403, detail="Not enough permissions")
    
    # Check if already analyzed
    if homework.processing_status == "completed":
        return {"message": "Homework already analyzed", "homework": homework}
    
    # Update status to processing
    homework = crud.crud_homework.update(
        db, db_obj=homework, obj_in={"processing_status": "processing"}
    )
    
    # Queue background analysis
    background_tasks.add_task(
        process_homework_analysis, 
        db=db, 
        homework_id=homework_id
    )
    
    return {"message": "Analysis started", "homework": homework}

async def process_homework_analysis(db: Session, homework_id: int):
    """
    Background task to process homework analysis
    """
    try:
        homework = crud.crud_homework.get(db, id=homework_id)
        if not homework:
            return
        
        # Perform AI analysis
        analysis_text = homework.raw_text or "Sample homework content"
        analysis = MockLLMService.analyze_homework(
            analysis_text, 
            homework.subject, 
            homework.grade_level
        )
        
        # Generate questions based on analysis
        detected_questions = []
        for q in analysis["questions_detected"]:
            question_data = {
                "homework_submission_id": homework_id,
                "question_text": q["text"],
                "question_type": q["type"],
                "correct_answer": "Sample answer",  # Would be generated by LLM
                "difficulty": q["difficulty"],
                "points_value": q["points_value"],
                "suggested_game_type": "number_ninja" if homework.subject == "math" else "word_wizard",
                "game_config": {"difficulty": q["difficulty"]}
            }
            
            # Create generated question
            question = crud.crud_homework.create_generated_question(db, obj_in=question_data)
            detected_questions.append({
                "id": question.id,
                "text": question.question_text,
                "type": question.question_type,
                "points": question.points_value
            })
        
        # Update homework with analysis results
        update_data = {
            "processing_status": "completed",
            "ai_analysis": analysis,
            "detected_questions": detected_questions,
            "suggested_games": analysis["recommended_games"],
            "processed_at": db.execute("SELECT NOW()").scalar()
        }
        
        crud.crud_homework.update(db, db_obj=homework, obj_in=update_data)
        
    except Exception as e:
        # Update status to failed
        crud.crud_homework.update(
            db, 
            db_obj=homework, 
            obj_in={"processing_status": "failed"}
        )
        print(f"Error processing homework analysis: {e}")

@router.get("/analyze-homework/{homework_id}/results")
def get_analysis_results(
    *,
    db: Session = Depends(deps.get_db),
    homework_id: int,
    current_user: models.User = Depends(deps.get_current_active_user),
) -> Any:
    """
    Get AI analysis results for homework
    """
    homework = crud.crud_homework.get(db, id=homework_id)
    if not homework:
        raise HTTPException(status_code=404, detail="Homework not found")
    
    # Check permissions
    if homework.user_id != current_user.id and current_user.role not in ["teacher", "admin"]:
        raise HTTPException(status_code=403, detail="Not enough permissions")
    
    if homework.processing_status != "completed":
        return {
            "status": homework.processing_status,
            "message": "Analysis not yet completed"
        }
    
    return {
        "status": "completed",
        "analysis": homework.ai_analysis,
        "questions": homework.detected_questions,
        "suggested_games": homework.suggested_games,
        "processed_at": homework.processed_at
    }