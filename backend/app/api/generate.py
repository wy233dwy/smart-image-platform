import uuid
import asyncio
from fastapi import APIRouter, UploadFile, File, Form
from app.schemas import Text2ImgRequest, TaskSubmitResponse, TaskResultResponse
from app.services.file_manager import save_upload_file, get_output_path
from app.database import SessionLocal
from app.models.models import Task

router = APIRouter(prefix="/generate", tags=["图像生成"])


@router.post("/text2img", response_model=TaskResultResponse)
async def create_text2img(req: Text2ImgRequest):
    task_id = f"task_{uuid.uuid4().hex[:12]}"
    db = SessionLocal()
    try:
        task = Task(id=task_id, task_type="text2img", status="processing",
                    params=req.model_dump_json())
        db.add(task)
        db.commit()

        loop = asyncio.get_event_loop()
        output_path = await loop.run_in_executor(
            None,
            lambda: _run_text2img(
                prompt=req.prompt,
                negative_prompt=req.negative_prompt,
                steps=req.steps,
                cfg_scale=req.cfg_scale,
                seed=req.seed,
                width=req.width,
                height=req.height,
                sampler=req.sampler,
                task_id=task_id,
            ),
        )

        filename = output_path.replace("\\", "/").split("/")[-1]
        task.status = "completed"
        task.output_path = output_path
        db.commit()

        return TaskResultResponse(
            task_id=task_id,
            status="completed",
            result_url=f"/api/v1/files/{filename}",
        )
    except Exception as e:
        task = db.query(Task).filter(Task.id == task_id).first()
        if task:
            task.status = "failed"
            task.error_msg = str(e)
            db.commit()
        return TaskResultResponse(task_id=task_id, status="failed", error_msg=str(e))
    finally:
        db.close()


def _run_text2img(prompt, negative_prompt, steps, cfg_scale, seed, width, height, sampler, task_id):
    from inference.sdxl_pipeline import generate_text2img
    return generate_text2img(
        prompt=prompt, negative_prompt=negative_prompt,
        steps=steps, cfg_scale=cfg_scale, seed=seed,
        width=width, height=height, sampler=sampler, task_id=task_id,
    )


@router.post("/img2img", response_model=TaskResultResponse)
async def create_img2img(
    image: UploadFile = File(...),
    prompt: str = Form(...),
    denoising_strength: float = Form(0.75),
    steps: int = Form(20),
    cfg_scale: float = Form(7.0),
    seed: int = Form(-1),
):
    task_id = f"task_{uuid.uuid4().hex[:12]}"
    input_path = await save_upload_file(image, task_id)
    db = SessionLocal()
    try:
        task = Task(id=task_id, task_type="img2img", status="processing")
        db.add(task)
        db.commit()

        loop = asyncio.get_event_loop()
        output_path = await loop.run_in_executor(
            None,
            lambda: _run_img2img(
                input_path=str(input_path), prompt=prompt,
                denoising_strength=denoising_strength,
                steps=steps, cfg_scale=cfg_scale, seed=seed, task_id=task_id,
            ),
        )

        filename = output_path.replace("\\", "/").split("/")[-1]
        task.status = "completed"
        task.output_path = output_path
        db.commit()

        return TaskResultResponse(
            task_id=task_id,
            status="completed",
            result_url=f"/api/v1/files/{filename}",
        )
    except Exception as e:
        task = db.query(Task).filter(Task.id == task_id).first()
        if task:
            task.status = "failed"
            task.error_msg = str(e)
            db.commit()
        return TaskResultResponse(task_id=task_id, status="failed", error_msg=str(e))
    finally:
        db.close()


def _run_img2img(input_path, prompt, denoising_strength, steps, cfg_scale, seed, task_id):
    from inference.sdxl_pipeline import generate_img2img
    return generate_img2img(
        input_path=input_path, prompt=prompt,
        denoising_strength=denoising_strength,
        steps=steps, cfg_scale=cfg_scale, seed=seed, task_id=task_id,
    )
