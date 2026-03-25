from fastapi import APIRouter

from app.config import get_settings

router = APIRouter()
settings = get_settings()


@router.get("/health")
async def health():
    return {"status": "ok", "service": settings.APP_NAME}
