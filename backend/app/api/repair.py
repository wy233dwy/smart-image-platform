import uuid
import asyncio
from fastapi import APIRouter, UploadFile, File
from app.schemas import TaskResultResponse
from app.services.file_manager import save_upload_file
from app.database import SessionLocal
from app.models.models import Task

router = APIRouter(prefix="/repair", tags=["图像修复"])


@router.post("/inpaint", response_model=TaskResultResponse)
async def create_inpaint(
    image: UploadFile = File(...),
    mask: UploadFile = File(...),
):
    task_id = f"task_{uuid.uuid4().hex[:12]}"
    input_path = await save_upload_file(image, task_id)
    mask_path = await save_upload_file(mask, task_id)
    db = SessionLocal()
    try:
        task = Task(id=task_id, task_type="inpaint", status="processing")
        db.add(task)
        db.commit()

        loop = asyncio.get_event_loop()
        output_path = await loop.run_in_executor(
            None, lambda: _run_inpaint(str(input_path), str(mask_path), task_id),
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


def _run_inpaint(input_path, mask_path, task_id):
    from inference.lama_pipeline import repair_inpaint
    return repair_inpaint(image_path=input_path, mask_path=mask_path, task_id=task_id)


@router.post("/watermark-remove", response_model=TaskResultResponse)
async def create_watermark_remove(
    image: UploadFile = File(...),
    mask: UploadFile = File(...),
):
    task_id = f"task_{uuid.uuid4().hex[:12]}"
    input_path = await save_upload_file(image, task_id)
    mask_path = await save_upload_file(mask, task_id)
    db = SessionLocal()
    try:
        task = Task(id=task_id, task_type="watermark_remove", status="processing")
        db.add(task)
        db.commit()

        loop = asyncio.get_event_loop()
        output_path = await loop.run_in_executor(
            None, lambda: _run_watermark_remove(str(input_path), str(mask_path), task_id),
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


def _run_watermark_remove(input_path, mask_path, task_id):
    from inference.lama_pipeline import repair_inpaint
    return repair_inpaint(image_path=input_path, mask_path=mask_path, task_id=task_id)
