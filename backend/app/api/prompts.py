from fastapi import APIRouter
from app.schemas import PromptEnhanceRequest, PromptEnhanceResponse
from app.services.prompt_enhancer import prompt_enhancer

router = APIRouter(prefix="/prompts", tags=["提示词"])


@router.post("/enhance", response_model=PromptEnhanceResponse)
async def enhance_prompt(req: PromptEnhanceRequest):
    result = await prompt_enhancer.process(req.prompt_zh)
    return PromptEnhanceResponse(**result)


@router.get("/templates")
async def get_prompt_templates():
    templates = [
        {
            "id": 1,
            "category": "portrait",
            "name": "写实人像",
            "prompt_zh": "一位优雅的女性，柔和光线，专业摄影，浅景深",
            "prompt_en": "an elegant woman, soft lighting, professional photography, shallow depth of field",
            "negative_prompt": "low quality, blurry, deformed, ugly, bad anatomy",
        },
        {
            "id": 2,
            "category": "portrait",
            "name": "动漫风格",
            "prompt_zh": "动漫女孩，精致五官，明亮色彩，日系风格",
            "prompt_en": "anime girl, detailed face, vibrant colors, Japanese anime style, masterpiece",
            "negative_prompt": "low quality, blurry, realistic, photo",
        },
        {
            "id": 3,
            "category": "landscape",
            "name": "自然风光",
            "prompt_zh": "壮丽山脉，金色日落，云海翻涌，史诗级风景",
            "prompt_en": "majestic mountains, golden sunset, sea of clouds, epic landscape, dramatic lighting",
            "negative_prompt": "low quality, blurry, urban, city",
        },
        {
            "id": 4,
            "category": "landscape",
            "name": "城市建筑",
            "prompt_zh": "现代城市天际线，霓虹灯光，夜景摄影，赛博朋克风格",
            "prompt_en": "modern city skyline, neon lights, night photography, cyberpunk style, cinematic",
            "negative_prompt": "low quality, blurry, daytime, rural",
        },
        {
            "id": 5,
            "category": "product",
            "name": "电商产品",
            "prompt_zh": "产品摄影，白色背景，专业灯光，高清细节",
            "prompt_en": "product photography, white background, professional studio lighting, high detail, commercial",
            "negative_prompt": "low quality, blurry, messy background, shadows",
        },
        {
            "id": 6,
            "category": "art",
            "name": "国风插画",
            "prompt_zh": "中国风水墨画，山水意境，留白构图，传统笔触",
            "prompt_en": "Chinese ink wash painting, mountain and water, negative space composition, traditional brushwork",
            "negative_prompt": "low quality, blurry, western style, realistic",
        },
        {
            "id": 7,
            "category": "art",
            "name": "水彩画",
            "prompt_zh": "水彩画风格，柔和色彩，晕染效果，艺术感",
            "prompt_en": "watercolor painting style, soft colors, bleeding effect, artistic, delicate",
            "negative_prompt": "low quality, blurry, digital art, photo",
        },
        {
            "id": 8,
            "category": "portrait",
            "name": "油画风格",
            "prompt_zh": "油画肖像，厚重笔触，明暗对比，古典风格",
            "prompt_en": "oil painting portrait, thick brushstrokes, chiaroscuro, classical style, Renaissance",
            "negative_prompt": "low quality, blurry, modern, digital",
        },
    ]
    return {"templates": templates}
