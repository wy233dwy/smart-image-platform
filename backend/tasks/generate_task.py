import time
from tasks.celery_app import celery_app
from app.database import SessionLocal
from app.models.models import Task


@celery_app.task(bind=True, name="tasks.generate_task.text2img")
def text2img_task(self, task_id: str, prompt: str, negative_prompt: str = "",
                  steps: int = 20, cfg_scale: float = 7.0, seed: int = -1,
                  width: int = 1024, height: int = 1024, sampler: str = "Euler a"):
    start_time = time.time()
    db = SessionLocal()
    try:
        task = db.query(Task).filter(Task.id == task_id).first()
        if task:
            task.status = "processing"
            db.commit()

        from inference.sdxl_pipeline import generate_text2img
        output_path = generate_text2img(
            prompt=prompt, negative_prompt=negative_prompt,
            steps=steps, cfg_scale=cfg_scale, seed=seed,
            width=width, height=height, sampler=sampler, task_id=task_id,
        )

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


@celery_app.task(bind=True, name="tasks.generate_task.img2img")
def img2img_task(self, task_id: str, input_path: str, prompt: str,
                 negative_prompt: str = "", denoising_strength: float = 0.75,
                 steps: int = 20, cfg_scale: float = 7.0, seed: int = -1):
    start_time = time.time()
    db = SessionLocal()
    try:
        task = db.query(Task).filter(Task.id == task_id).first()
        if task:
            task.status = "processing"
            db.commit()

        from inference.sdxl_pipeline import generate_img2img
        output_path = generate_img2img(
            input_path=input_path, prompt=prompt,
            negative_prompt=negative_prompt,
            denoising_strength=denoising_strength,
            steps=steps, cfg_scale=cfg_scale, seed=seed, task_id=task_id,
        )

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
