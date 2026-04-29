from pydantic_settings import BaseSettings
from pathlib import Path


class Settings(BaseSettings):
    PROJECT_NAME: str = "智能图像处理平台"
    VERSION: str = "0.1.0"

    DATABASE_URL: str = "sqlite:///./data/platform.db"
    REDIS_URL: str = "redis://localhost:6379/0"

    UPLOAD_DIR: Path = Path("./uploads")
    OUTPUT_DIR: Path = Path("./outputs")
    MAX_UPLOAD_SIZE: int = 10 * 1024 * 1024

    SDXL_MODEL_ID: str = "stabilityai/stable-diffusion-xl-base-1.0"
    SDXL_TORCH_DTYPE: str = "float16"
    SDXL_ENABLE_CPU_OFFLOAD: bool = True

    CELERY_BROKER_URL: str = "redis://localhost:6379/0"
    CELERY_RESULT_BACKEND: str = "redis://localhost:6379/1"

    class Config:
        env_file = ".env"


settings = Settings()
