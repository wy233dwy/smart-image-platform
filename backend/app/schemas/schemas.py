from pydantic import BaseModel
from typing import Optional


class Text2ImgRequest(BaseModel):
    prompt: str
    negative_prompt: str = "low quality, blurry, deformed"
    steps: int = 20
    cfg_scale: float = 7.0
    seed: int = -1
    width: int = 1024
    height: int = 1024
    sampler: str = "Euler a"


class TaskSubmitResponse(BaseModel):
    task_id: str
    status: str
    message: str


class TaskResultResponse(BaseModel):
    task_id: str
    status: str
    result_url: Optional[str] = None
    duration_ms: Optional[int] = None
    error_msg: Optional[str] = None


class SystemStatusResponse(BaseModel):
    status: str
    gpu: dict
    queue_size: int


class PromptEnhanceRequest(BaseModel):
    prompt_zh: str


class PromptEnhanceResponse(BaseModel):
    original: str
    enhanced_en: str
    negative_prompt: str
