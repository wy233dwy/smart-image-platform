import torch
from diffusers import (
    EulerAncestralDiscreteScheduler,
    DPMSolverMultistepScheduler,
    EulerDiscreteScheduler,
)
from inference.model_manager import model_manager
from app.services.file_manager import get_output_path

SAMPLER_MAP = {
    "Euler a": EulerAncestralDiscreteScheduler,
    "DPM++ 2M Karras": DPMSolverMultistepScheduler,
    "Euler": EulerDiscreteScheduler,
}


def generate_text2img(
    prompt: str,
    negative_prompt: str = "",
    steps: int = 20,
    cfg_scale: float = 7.0,
    seed: int = -1,
    width: int = 1024,
    height: int = 1024,
    sampler: str = "Euler a",
    task_id: str = "",
) -> str:
    pipe = model_manager.load_sdxl()

    if sampler in SAMPLER_MAP:
        pipe.scheduler = SAMPLER_MAP[sampler].from_config(pipe.scheduler.config)

    generator = torch.Generator("cuda").manual_seed(seed) if seed >= 0 else None

    image = pipe(
        prompt=prompt,
        negative_prompt=negative_prompt,
        num_inference_steps=steps,
        guidance_scale=cfg_scale,
        width=width,
        height=height,
        generator=generator,
    ).images[0]

    output_path = get_output_path(task_id)
    image.save(str(output_path))
    return str(output_path)


def generate_img2img(
    input_path: str,
    prompt: str,
    negative_prompt: str = "",
    denoising_strength: float = 0.75,
    steps: int = 20,
    cfg_scale: float = 7.0,
    seed: int = -1,
    task_id: str = "",
) -> str:
    from PIL import Image

    pipe = model_manager.load_sdxl()
    init_image = Image.open(input_path).convert("RGB")
    init_image = init_image.resize((1024, 1024))

    generator = torch.Generator("cuda").manual_seed(seed) if seed >= 0 else None

    image = pipe(
        prompt=prompt,
        negative_prompt=negative_prompt,
        image=init_image,
        strength=denoising_strength,
        num_inference_steps=steps,
        guidance_scale=cfg_scale,
        generator=generator,
    ).images[0]

    output_path = get_output_path(task_id)
    image.save(str(output_path))
    return str(output_path)
