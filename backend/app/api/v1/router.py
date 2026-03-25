from fastapi import APIRouter

from app.api.v1 import auth, health

api_router = APIRouter()

api_router.include_router(health.router, tags=["health"])
api_router.include_router(auth.router, prefix="/auth", tags=["auth"])

# Sprint 1+에서 추가될 라우터들:
# api_router.include_router(contracts.router, prefix="/contracts", tags=["contracts"])
# api_router.include_router(evaluation.router, prefix="/evaluation", tags=["evaluation"])
# api_router.include_router(detection.router, prefix="/detection", tags=["detection"])
# api_router.include_router(matching.router, prefix="/matching", tags=["matching"])
# api_router.include_router(mou.router, prefix="/mou", tags=["mou"])
# api_router.include_router(monitoring.router, prefix="/monitoring", tags=["monitoring"])
# api_router.include_router(rag.router, prefix="/rag", tags=["rag"])
