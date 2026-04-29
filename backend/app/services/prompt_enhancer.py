import hashlib
import random
import httpx

QUALITY_MODIFIERS = [
    "masterpiece",
    "best quality",
    "highly detailed",
    "sharp focus",
    "professional",
    "8k uhd",
]

NEGATIVE_PROMPT = (
    "low quality, blurry, deformed, ugly, bad anatomy, "
    "bad hands, missing fingers, extra digits, "
    "cropped, worst quality, jpeg artifacts, watermark"
)

PROFESSIONAL_TERMS = {
    "明暗对比": "chiaroscuro",
    "散景": "bokeh",
    "景深": "depth of field",
    "黄金时段": "golden hour",
    "逆光": "backlight",
    "伦勃朗光": "Rembrandt lighting",
}


class PromptEnhancer:
    def __init__(self, app_id: str = "", secret_key: str = ""):
        self.app_id = app_id
        self.secret_key = secret_key

    async def translate_zh_to_en(self, text: str) -> str:
        for zh, en in PROFESSIONAL_TERMS.items():
            text = text.replace(zh, en)

        if self.app_id and self.secret_key:
            return await self._baidu_translate(text)
        return text

    async def _baidu_translate(self, query: str) -> str:
        salt = str(random.randint(32768, 65536))
        sign_str = self.app_id + query + salt + self.secret_key
        sign = hashlib.md5(sign_str.encode()).hexdigest()

        async with httpx.AsyncClient() as client:
            resp = await client.get(
                "https://fanyi-api.baidu.com/api/trans/vip/translate",
                params={
                    "q": query,
                    "from": "zh",
                    "to": "en",
                    "appid": self.app_id,
                    "salt": salt,
                    "sign": sign,
                },
            )
            data = resp.json()
            if "trans_result" in data:
                return data["trans_result"][0]["dst"]
        return query

    def enhance(self, translated_prompt: str) -> tuple[str, str]:
        selected = random.sample(QUALITY_MODIFIERS, min(3, len(QUALITY_MODIFIERS)))
        enhanced = f"{translated_prompt}, {', '.join(selected)}"
        return enhanced, NEGATIVE_PROMPT

    async def process(self, prompt_zh: str) -> dict:
        translated = await self.translate_zh_to_en(prompt_zh)
        enhanced, negative = self.enhance(translated)
        return {
            "original": prompt_zh,
            "enhanced_en": enhanced,
            "negative_prompt": negative,
        }


prompt_enhancer = PromptEnhancer()
