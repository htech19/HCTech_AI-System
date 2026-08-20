from fastapi import APIRouter
from ..services.ai_router import ai_router

router = APIRouter()

@router.get("/providers")
async def provider_status():
    return ai_router.status()
