from fastapi import APIRouter
from app.api.generate import router as generate_router
from app.api.enhance import router as enhance_router
from app.api.repair import router as repair_router
from app.api.matting import router as matting_router
from app.api.prompts import router as prompts_router
from app.api.system import router as system_router
from app.api.files import router as files_router

api_router = APIRouter()
api_router.include_router(generate_router)
api_router.include_router(enhance_router)
api_router.include_router(repair_router)
api_router.include_router(matting_router)
api_router.include_router(prompts_router)
api_router.include_router(system_router)
api_router.include_router(files_router)
