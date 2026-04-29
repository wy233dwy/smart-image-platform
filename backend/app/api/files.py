from fastapi import APIRouter
from fastapi.responses import FileResponse
from pathlib import Path
from app.config import settings

router = APIRouter(prefix="/files", tags=["文件"])


@router.get("/{filename}")
async def get_file(filename: str):
    file_path = settings.OUTPUT_DIR / filename
    if file_path.exists():
        return FileResponse(
            path=str(file_path),
            media_type="image/png",
            filename=filename,
        )
    return {"error": "File not found"}, 404
