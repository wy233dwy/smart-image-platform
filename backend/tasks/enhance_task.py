import time
from tasks.celery_app import celery_app
from app.database import SessionLocal
from app.models.models import Task


def _run_task(task_id, infer_fn, **kwargs):
    start_time = time.time()
    db = SessionLocal()
    try:
        task = db.query(Task).filter(Task.id == task_id).first()
        if task:
            task.status = "processing"
            db.commit()

        output_path = infer_fn(task_id=task_id, **kwargs)
        duration_ms = int((time.time() - start_time) * 1000)
        filename = output_path.split("/")[-1].split("\\")[-1]
        if task:
            task.status = "completed"
            task.output_path = output_path
            task.duration_ms = duration_ms
            db.commit()

        return {
            "task_id": task_id,
            "status": "completed",
            "result_url": f"/api/v1/files/{filename}",
            "duration_ms": duration_ms,
        }
    except Exception as e:
        task = db.query(Task).filter(Task.id == task_id).first()
        if task:
            task.status = "failed"
            task.error_msg = str(e)
            db.commit()
        raise
    finally:
        db.close()


@celery_app.task(bind=True, name="tasks.enhance_task.super_resolution")
def super_resolution_task(self, task_id: str, input_path: str, scale: int = 2):
    from inference.esrgan_pipeline import enhance_super_resolution
    return _run_task(task_id, enhance_super_resolution, input_path=input_path, scale=scale)


@celery_app.task(bind=True, name="tasks.enhance_task.denoise")
def denoise_task(self, task_id: str, input_path: str, strength: str = "medium"):
    from inference.esrgan_pipeline import enhance_denoise
    return _run_task(task_id, enhance_denoise, input_path=input_path, strength=strength)
