import time
from tasks.celery_app import celery_app
from tasks.enhance_task import _run_task


@celery_app.task(bind=True, name="tasks.repair_task.inpaint")
def inpaint_task(self, task_id: str, input_path: str, mask_path: str):
    from inference.lama_pipeline import repair_inpaint
    return _run_task(task_id, repair_inpaint, image_path=input_path, mask_path=mask_path)


@celery_app.task(bind=True, name="tasks.repair_task.watermark_remove")
def watermark_remove_task(self, task_id: str, input_path: str, mask_path: str):
    from inference.lama_pipeline import repair_inpaint
    return _run_task(task_id, repair_inpaint, image_path=input_path, mask_path=mask_path)
