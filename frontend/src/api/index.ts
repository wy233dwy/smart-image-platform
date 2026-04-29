import { apiClient } from "./client"

export interface TaskResult {
  task_id: string
  status: "pending" | "processing" | "completed" | "failed"
  result_url?: string
  duration_ms?: number
  error_msg?: string
}

export interface SystemStatus {
  status: string
  gpu: {
    name: string
    memory_total_mb: number
    memory_used_mb: number
    memory_free_mb: number
  }
  queue_size: number
}

export interface PromptTemplate {
  id: number
  category: string
  name: string
  prompt_zh: string
  prompt_en: string
  negative_prompt: string
  thumbnail?: string
}

export const generateApi = {
  text2img: (params: {
    prompt: string
    negative_prompt?: string
    steps?: number
    cfg_scale?: number
    seed?: number
    width?: number
    height?: number
    sampler?: string
  }) => apiClient.post<TaskResult>("/generate/text2img", params, { timeout: 300000 }),

  img2img: (formData: FormData) =>
    apiClient.post<TaskResult>("/generate/img2img", formData, {
      headers: { "Content-Type": "multipart/form-data" },
      timeout: 300000,
    }),
}

export const enhanceApi = {
  superResolution: (formData: FormData) =>
    apiClient.post<TaskResult>("/enhance/super-resolution", formData, {
      headers: { "Content-Type": "multipart/form-data" },
      timeout: 300000,
    }),

  denoise: (formData: FormData) =>
    apiClient.post<TaskResult>("/enhance/denoise", formData, {
      headers: { "Content-Type": "multipart/form-data" },
      timeout: 300000,
    }),
}

export const repairApi = {
  inpaint: (formData: FormData) =>
    apiClient.post<TaskResult>("/repair/inpaint", formData, {
      headers: { "Content-Type": "multipart/form-data" },
      timeout: 300000,
    }),

  watermarkRemove: (formData: FormData) =>
    apiClient.post<TaskResult>("/repair/watermark-remove", formData, {
      headers: { "Content-Type": "multipart/form-data" },
      timeout: 300000,
    }),
}

export const mattingApi = {
  auto: (formData: FormData) =>
    apiClient.post<TaskResult>("/matting/auto", formData, {
      headers: { "Content-Type": "multipart/form-data" },
      timeout: 300000,
    }),

  replaceBackground: (formData: FormData) =>
    apiClient.post<TaskResult>("/matting/replace-background", formData, {
      headers: { "Content-Type": "multipart/form-data" },
      timeout: 300000,
    }),
}

export const systemApi = {
  getStatus: () => apiClient.get<SystemStatus>("/system/status"),
  getTask: (taskId: string) => apiClient.get<TaskResult>(`/task/${taskId}`),
  getPromptTemplates: () => apiClient.get<{ templates: PromptTemplate[] }>("/prompts/templates"),
  enhancePrompt: (promptZh: string) =>
    apiClient.post<{ original: string; enhanced_en: string; negative_prompt: string }>("/prompts/enhance", {
      prompt_zh: promptZh,
    }),
}
