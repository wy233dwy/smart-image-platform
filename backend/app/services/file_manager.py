import os
import uuid
from pathlib import Path
from fastapi import UploadFile
from app.config import settings


async def save_upload_file(file: UploadFile, task_id: str) -> Path:
    upload_dir = settings.UPLOAD_DIR / task_id
    upload_dir.mkdir(parents=True, exist_ok=True)
    ext = Path(file.filename or "image.png").suffix
    file_path = upload_dir / f"input{ext}"
    content = await file.read()
    with open(file_path, "wb") as f:
        f.write(content)
    return file_path


def get_output_path(task_id: str, suffix: str = ".png") -> Path:
    output_dir = settings.OUTPUT_DIR
    output_dir.mkdir(parents=True, exist_ok=True)
    return output_dir / f"{task_id}_output{suffix}"


def cleanup_task_files(task_id: str):
    import shutil
    upload_dir = settings.UPLOAD_DIR / task_id
    if upload_dir.exists():
        shutil.rmtree(upload_dir, ignore_errors=True)
