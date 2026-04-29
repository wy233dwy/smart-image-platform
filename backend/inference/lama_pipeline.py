from PIL import Image
from inference.model_manager import model_manager
from app.services.file_manager import get_output_path


def repair_inpaint(image_path: str, mask_path: str, task_id: str = "") -> str:
    simple_lama = model_manager.load_lama()
    image = Image.open(image_path).convert("RGB")
    mask = Image.open(mask_path).convert("L")
    result = simple_lama(image, mask)
    output_path = get_output_path(task_id)
    result.save(str(output_path))
    model_manager.unload_lama()
    return str(output_path)
