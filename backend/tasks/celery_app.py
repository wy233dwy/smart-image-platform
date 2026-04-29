from celery import Celery
from app.config import settings

celery_app = Celery(
    "smart_image_platform",
    broker=settings.CELERY_BROKER_URL,
    backend=settings.CELERY_RESULT_BACKEND,
)

celery_app.conf.update(
    task_serializer="json",
    accept_content=["json"],
    result_serializer="json",
    timezone="Asia/Shanghai",
    enable_utc=True,
    task_track_started=True,
    task_acks_late=True,
    worker_concurrency=1,
    worker_prefetch_multiplier=1,
)

celery_app.autodiscover_tasks(["tasks"])
