import time
from tasks.celery_app import celery_app
from tasks.enhance_task import _run_task


@celery_app.task(bind=True, name="tasks.matting_task.matting_auto")
def matting_auto_task(self, task_id: str, input_path: str):
    from inference.rembg_pipeline import matting_auto
    return _run_task(task_id, matting_auto, input_path=input_path)


@celery_app.task(bind=True, name="tasks.matting_task.replace_background")
def replace_background_task(self, task_id: str, foreground_path: str,
                            background_path: str = None, preset_bg: str = "white"):
    from inference.rembg_pipeline import replace_background
    return _run_task(
        task_id, replace_background,
        foreground_path=foreground_path,
        background_path=background_path,
        preset_bg=preset_bg,
    )
