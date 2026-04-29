# 智能图像处理平台

基于深度学习的智能图像处理Web平台，支持图像生成、图像增强、图像修复和智能抠图四大核心功能。

![Python](https://img.shields.io/badge/Python-3.11+-blue.svg)
![React](https://img.shields.io/badge/React-19-61dafb.svg)
![FastAPI](https://img.shields.io/badge/FastAPI-0.115-green.svg)
![License](https://img.shields.io/badge/License-MIT-yellow.svg)

## 功能特性

### 🖼️ 图像生成
- **文生图**：输入文本描述，AI生成对应图像
- **图生图**：上传参考图片，基于描述生成新图像
- **中文提示词增强**：自动翻译和优化中文提示词
- **快捷模板库**：内置多种场景提示词模板

### ✨ 图像增强
- **超分辨率放大**：2x/4x 放大，保持清晰度
- **智能去噪**：轻度/中度/重度去噪调节

### 🎨 图像修复
- **涂抹修复**：涂抹标记区域，AI自动补全
- **智能去水印**：自动去除水印并补全背景

### ✂️ 智能抠图
- **一键抠图**：AI自动识别前景主体，精准去除背景
- **背景替换**：多种预设背景 + 自定义上传

## 技术栈

### 前端
- React 19 + TypeScript
- Vite 8 (构建工具)
- TailwindCSS 4 (样式)
- shadcn/ui (UI组件)
- Zustand (状态管理)
- React Router (路由)

### 后端
- FastAPI (Web框架)
- Python 3.11+
- SQLAlchemy (ORM)
- PyTorch 2.x (深度学习)
- Diffusers (SDXL推理)
- Real-ESRGAN (超分辨率)
- Rembg (抠图)
- LaMa (图像修复)

### 模型
- Stable Diffusion XL (图像生成)
- Real-ESRGAN x4plus (超分辨率)
- U²-Net / RMBG (抠图)
- LaMa (图像修复)

## 项目结构

```
smart-image-platform/
├── frontend/                 # 前端项目
│   ├── src/
│   │   ├── api/            # API请求封装
│   │   ├── components/     # UI组件
│   │   ├── pages/         # 页面组件
│   │   ├── hooks/          # 自定义Hooks
│   │   ├── store/          # Zustand状态
│   │   └── lib/            # 工具函数
│   └── package.json
│
├── backend/                 # 后端项目
│   ├── app/
│   │   ├── api/            # API路由
│   │   ├── models/         # 数据库模型
│   │   ├── schemas/         # Pydantic模型
│   │   ├── services/       # 业务逻辑
│   │   └── core/           # 核心模块
│   ├── inference/           # 模型推理封装
│   ├── tasks/              # Celery任务(预留)
│   ├── requirements.txt
│   └── pyproject.toml
│
└── README.md
```

## 快速开始

### 环境要求

- Python 3.11+
- Node.js 20+
- NVIDIA GPU (RTX 3060 8GB+ 推荐)
- CUDA 12.1+

### 1. 克隆项目

```bash
git clone https://github.com/wy233dwy/smart-image-platform.git
cd smart-image-platform
```

### 2. 安装后端依赖

```bash
cd backend
pip install -r requirements.txt

# 安装AI推理库(首次会自动下载模型)
pip install diffusers transformers accelerate safetensors
pip install realesrgan basicsr rembg[gpu] simple-lama-inpainting
```

### 3. 安装前端依赖

```bash
cd frontend
npm install
```

### 4. 启动服务

```bash
# 终端1: 启动后端
cd backend
python -m uvicorn app.main:app --host 0.0.0.0 --port 8000

# 终端2: 启动前端
cd frontend
npm run dev
```

### 5. 访问

- 前端: http://localhost:5173
- 后端API: http://localhost:8000
- API文档: http://localhost:8000/api/docs

## 模型下载

首次运行会自动下载所需模型。如需手动下载：

| 模型 | 大小 | 下载地址 |
|------|------|----------|
| Stable Diffusion XL | ~6.5GB | [HuggingFace](https://huggingface.co/stabilityai/stable-diffusion-xl-base-1.0) |
| Real-ESRGAN | 17MB | [GitHub](https://github.com/xinntao/Real-ESRGAN/releases/download/v0.1.0/RealESRGAN_x4plus.pth) |
| U²-Net (Rembg) | 176MB | [GitHub](https://github.com/danielgatis/rembg/releases/download/v0.0.0/u2net.onnx) |

## 配置说明

### 后端环境变量 (.env)

```env
PROJECT_NAME=智能图像处理平台
VERSION=0.1.0
DATABASE_URL=sqlite:///./data/platform.db
SDXL_MODEL_ID=stabilityai/stable-diffusion-xl-base-1.0
SDXL_ENABLE_CPU_OFFLOAD=true
```

### 前端代理配置

前端默认代理到 `http://localhost:8000`，如有修改请更新 `vite.config.ts`。

## 开发说明

### 前端开发

```bash
cd frontend
npm run dev      # 开发模式
npm run build    # 生产构建
npm run preview  # 预览构建
```

### 后端开发

```bash
cd backend
python -m uvicorn app.main:app --reload --port 8000
```

## 显存说明

| GPU | 显存 | 推荐配置 |
|-----|------|----------|
| RTX 3060 | 8GB | 使用 `enable_sequential_cpu_offload()` |
| RTX 4060 | 12GB | 使用 `enable_model_cpu_offload()` |
| RTX 4080+ | 16GB+ | 可使用完整GPU加载 |

## 团队成员

- 魏浩斌
- 毛延颖
- 郝炳成
- 高先泽
- 张凯

**指导教师**: 张月娟 副教授

**依托项目**: 甘肃农业大学大学生创新创业训练计划（SIETP）

## License

MIT License
