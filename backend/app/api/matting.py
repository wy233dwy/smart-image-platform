import uuid
import asyncio
from fastapi import APIRouter, UploadFile, File, Form
from app.schemas import TaskResultResponse
from app.services.file_manager import save_upload_file
from app.database import SessionLocal
from app.models.models import Task

router = APIRouter(prefix="/matting", tags=["智能抠图"])


@router.post("/auto", response_model=TaskResultResponse)
async def create_auto_matting(
    image: UploadFile = File(...),
):
    task_id = f"task_{uuid.uuid4().hex[:12]}"
    input_path = await save_upload_file(image, task_id)
    db = SessionLocal()
    try:
        task = Task(id=task_id, task_type="matting", status="processing")
        db.add(task)
        db.commit()

        loop = asyncio.get_event_loop()
        output_path = await loop.run_in_executor(
            None, lambda: _run_matting(str(input_path), task_id),
        )

        filename = output_path.replace("\\", "/").split("/")[-1]
        task.status = "completed"
        task.output_path = output_path
        db.commit()
        return TaskResultResponse(task_id=task_id, status="completed", result_url=f"/api/v1/files/{filename}")
    except Exception as e:
        task = db.query(Task).filter(Task.id == task_id).first()
        if task:
            task.status = "failed"
            task.error_msg = str(e)
            db.commit()
        return TaskResultResponse(task_id=task_id, status="failed", error_msg=str(e))
    finally:
        db.close()


def _run_matting(input_path, task_id):
    from inference.rembg_pipeline import matting_auto
    return matting_auto(input_path=input_path, task_id=task_id)


@router.post("/replace-background", response_model=TaskResultResponse)
async def create_replace_background(
    foreground: UploadFile = File(...),
    background: UploadFile = File(default=None),
    preset_bg: str = Form("white"),
):
    task_id = f"task_{uuid.uuid4().hex[:12]}"
    fg_path = await save_upload_file(foreground, task_id)
    bg_path = None
    if background and background.filename:
        bg_path = await save_upload_file(background, task_id)
    db = SessionLocal()
    try:
        task = Task(id=task_id, task_type="bg_replace", status="processing")
        db.add(task)
        db.commit()

        loop = asyncio.get_event_loop()
        output_path = await loop.run_in_executor(
            None,
            lambda: _run_replace_bg(
                str(fg_path), str(bg_path) if bg_path else None, preset_bg, task_id,
            ),
        )

        filename = output_path.replace("\\", "/").split("/")[-1]
        task.status = "completed"
        task.output_path = output_path
        db.commit()
        return TaskResultResponse(task_id=task_id, status="completed", result_url=f"/api/v1/files/{filename}")
    except Exception as e:
        task = db.query(Task).filter(Task.id == task_id).first()
        if task:
            task.status = "failed"
            task.error_msg = str(e)
            db.commit()
        return TaskResultResponse(task_id=task_id, status="failed", error_msg=str(e))
    finally:
        db.close()


def _run_replace_bg(fg_path, bg_path, preset_bg, task_id):
    from inference.rembg_pipeline import replace_background
    return replace_background(
        foreground_path=fg_path, background_path=bg_path,
        preset_bg=preset_bg, task_id=task_id,
    )
