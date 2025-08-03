from fastapi import APIRouter
from app.api.endpoints import auth, homework, games, points, rewards, parent, ai

api_router = APIRouter()

api_router.include_router(auth.router, prefix="/auth", tags=["authentication"])
api_router.include_router(homework.router, prefix="/homework", tags=["homework"])
api_router.include_router(games.router, prefix="/games", tags=["games"])
api_router.include_router(points.router, prefix="/points", tags=["points"])
api_router.include_router(rewards.router, prefix="/rewards", tags=["rewards"])
api_router.include_router(parent.router, prefix="/parent", tags=["parent"])
api_router.include_router(ai.router, prefix="/ai", tags=["ai"])