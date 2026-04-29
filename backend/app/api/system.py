from fastapi import APIRouter
from app.core.gpu_monitor import get_gpu_info

router = APIRouter(tags=["系统"])


@router.get("/system/status")
async def get_system_status():
    gpu_info = get_gpu_info()
    return {
        "status": "online",
        "gpu": gpu_info,
        "queue_size": 0,
    }


@router.get("/task/{task_id}")
async def get_task_status(task_id: str):
    try:
        from tasks.celery_app import celery_app
        result = celery_app.AsyncResult(task_id)
        response = {
            "task_id": task_id,
            "status": result.status.lower(),
        }
        if result.ready():
            if result.successful():
                task_result = result.result or {}
                response.update(task_result)
            else:
                response["error_msg"] = str(result.result)
        return response
    except Exception as e:
        return {
            "task_id": task_id,
            "status": "pending",
            "error_msg": str(e),
        }
