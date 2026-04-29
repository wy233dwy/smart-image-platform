import cv2
from inference.model_manager import model_manager
from app.services.file_manager import get_output_path


def enhance_super_resolution(input_path: str, scale: int = 4, task_id: str = "") -> str:
    upsampler = model_manager.load_esrgan()
    img = cv2.imread(input_path, cv2.IMREAD_UNCHANGED)
    output, _ = upsampler.enhance(img, outscale=scale)
    output_path = get_output_path(task_id)
    cv2.imwrite(str(output_path), output)
    model_manager.unload_esrgan()
    return str(output_path)


def enhance_denoise(input_path: str, strength: str = "medium", task_id: str = "") -> str:
    upsampler = model_manager.load_esrgan()
    img = cv2.imread(input_path, cv2.IMREAD_UNCHANGED)
    denoise_scale = {"light": 2, "medium": 4, "heavy": 4}[strength]
    output, _ = upsampler.enhance(img, outscale=denoise_scale)
    if strength == "light":
        h, w = img.shape[:2]
        output = cv2.resize(output, (w, h))
    output_path = get_output_path(task_id)
    cv2.imwrite(str(output_path), output)
    model_manager.unload_esrgan()
    return str(output_path)
