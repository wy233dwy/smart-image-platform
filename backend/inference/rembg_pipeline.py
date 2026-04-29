from PIL import Image
import numpy as np
from rembg import remove
from inference.model_manager import model_manager
from app.services.file_manager import get_output_path


def matting_auto(input_path: str, task_id: str = "") -> str:
    session = model_manager.load_rembg()
    input_img = Image.open(input_path)
    output_img = remove(input_img, session=session)
    output_path = get_output_path(task_id)
    output_img.save(str(output_path))
    model_manager.unload_rembg()
    return str(output_path)


def replace_background(
    foreground_path: str,
    background_path: str = None,
    preset_bg: str = "white",
    task_id: str = "",
) -> str:
    foreground = Image.open(foreground_path).convert("RGBA")

    if background_path:
        background = Image.open(background_path).convert("RGBA")
        background = background.resize(foreground.size, Image.LANCZOS)
    else:
        presets = {
            "white": (255, 255, 255, 255),
            "black": (0, 0, 0, 255),
            "transparent": (0, 0, 0, 0),
        }
        color = presets.get(preset_bg, (255, 255, 255, 255))
        if color:
            background = Image.new("RGBA", foreground.size, color)
        else:
            background = _create_gradient(foreground.size, preset_bg)

    composite = Image.alpha_composite(background, foreground)
    output_path = get_output_path(task_id)
    composite.save(str(output_path))
    return str(output_path)


def _create_gradient(size, preset):
    w, h = size
    arr = np.zeros((h, w, 4), dtype=np.uint8)
    if preset == "gradient_blue":
        for y in range(h):
            r = int(30 + (100 - 30) * y / h)
            g = int(60 + (150 - 60) * y / h)
            b = int(150 + (255 - 150) * y / h)
            arr[y, :] = [r, g, b, 255]
    elif preset == "gradient_gray":
        for y in range(h):
            v = int(200 + (100 - 200) * y / h)
            arr[y, :] = [v, v, v, 255]
    return Image.fromarray(arr, "RGBA")
