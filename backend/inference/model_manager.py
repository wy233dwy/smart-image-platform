import torch
import gc
from typing import Dict, Any
from app.config import settings


class ModelManager:
    _instance = None
    _models: Dict[str, Any] = {}

    def __new__(cls):
        if cls._instance is None:
            cls._instance = super().__new__(cls)
        return cls._instance

    @property
    def device(self):
        return torch.device("cuda" if torch.cuda.is_available() else "cpu")

    def get_free_vram_mb(self) -> int:
        if torch.cuda.is_available():
            return torch.cuda.mem_get_info()[0] // (1024 * 1024)
        return 0

    def load_sdxl(self):
        if "sdxl" not in self._models:
            from diffusers import DiffusionPipeline

            pipe = DiffusionPipeline.from_pretrained(
                settings.SDXL_MODEL_ID,
                torch_dtype=torch.float16,
                variant="fp16",
                use_safetensors=True,
            )
            if settings.SDXL_ENABLE_CPU_OFFLOAD:
                total_vram = torch.cuda.get_device_properties(0).total_mem // (1024 * 1024)
                if total_vram <= 8192:
                    pipe.enable_sequential_cpu_offload()
                else:
                    pipe.enable_model_cpu_offload()
            else:
                pipe.to(self.device)
            pipe.enable_vae_slicing()
            self._models["sdxl"] = pipe
        return self._models["sdxl"]

    def load_esrgan(self):
        if "esrgan" not in self._models:
            from realesrgan import RealESRGANer
            from basicsr.archs.rrdbnet_arch import RRDBNet

            model = RRDBNet(
                num_in_ch=3, num_out_ch=3, num_feat=64, num_block=23, num_grow_ch=32
            )
            upsampler = RealESRGANer(
                scale=4,
                model_path="https://github.com/xinntao/Real-ESRGAN/releases/download/v0.1.0/RealESRGAN_x4plus.pth",
                model=model,
                half=True,
                device=self.device,
            )
            self._models["esrgan"] = upsampler
        return self._models["esrgan"]

    def unload_esrgan(self):
        if "esrgan" in self._models:
            del self._models["esrgan"]
            torch.cuda.empty_cache()
            gc.collect()

    def load_lama(self):
        if "lama" not in self._models:
            from simple_lama_inpainting import SimpleLama

            self._models["lama"] = SimpleLama()
        return self._models["lama"]

    def unload_lama(self):
        if "lama" in self._models:
            del self._models["lama"]
            torch.cuda.empty_cache()
            gc.collect()

    def load_rembg(self):
        if "rembg" not in self._models:
            from rembg import new_session

            self._models["rembg"] = new_session("u2net")
        return self._models["rembg"]

    def unload_rembg(self):
        if "rembg" in self._models:
            del self._models["rembg"]
            torch.cuda.empty_cache()
            gc.collect()

    def unload_all_small_models(self):
        for key in list(self._models.keys()):
            if key != "sdxl":
                del self._models[key]
        torch.cuda.empty_cache()
        gc.collect()


model_manager = ModelManager()
