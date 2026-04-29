import uuid
import asyncio
from fastapi import APIRouter, UploadFile, File, Form
from app.schemas import TaskResultResponse
from app.services.file_manager import save_upload_file
from app.database import SessionLocal
from app.models.models import Task

router = APIRouter(prefix="/enhance", tags=["图像增强"])


@router.post("/super-resolution", response_model=TaskResultResponse)
async def create_super_resolution(
    image: UploadFile = File(...),
    scale: int = Form(2),
):
    task_id = f"task_{uuid.uuid4().hex[:12]}"
    input_path = await save_upload_file(image, task_id)
    db = SessionLocal()
    try:
        task = Task(id=task_id, task_type="super_resolution", status="processing")
        db.add(task)
        db.commit()

        loop = asyncio.get_event_loop()
        output_path = await loop.run_in_executor(
            None, lambda: _run_super_resolution(str(input_path), scale, task_id),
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


def _run_super_resolution(input_path, scale, task_id):
    from inference.esrgan_pipeline import enhance_super_resolution
    return enhance_super_resolution(input_path=input_path, scale=scale, task_id=task_id)


@router.post("/denoise", response_model=TaskResultResponse)
async def create_denoise(
    image: UploadFile = File(...),
    strength: str = Form("medium"),
):
    task_id = f"task_{uuid.uuid4().hex[:12]}"
    input_path = await save_upload_file(image, task_id)
    db = SessionLocal()
    try:
        task = Task(id=task_id, task_type="denoise", status="processing")
        db.add(task)
        db.commit()

        loop = asyncio.get_event_loop()
        output_path = await loop.run_in_executor(
            None, lambda: _run_denoise(str(input_path), strength, task_id),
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


def _run_denoise(input_path, strength, task_id):
    from inference.esrgan_pipeline import enhance_denoise
    return enhance_denoise(input_path=input_path, strength=strength, task_id=task_id)
