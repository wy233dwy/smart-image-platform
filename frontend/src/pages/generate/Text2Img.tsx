import { useState, useCallback } from "react"
import { Link } from "react-router-dom"
import { Button } from "@/components/ui/button"
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card"
import { Slider } from "@/components/ui/slider"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { generateApi, systemApi } from "@/api"
import { useAppStore } from "@/store"
import { Wand2, Download, Sparkles, ArrowRight } from "lucide-react"

const SAMPLERS = ["Euler a", "DPM++ 2M Karras", "Euler"]
const SIZES = [
  { label: "512×512", w: 512, h: 512 },
  { label: "768×768", w: 768, h: 768 },
  { label: "1024×1024", w: 1024, h: 1024 },
]

const QUICK_TEMPLATES = [
  { zh: "一只在草地上奔跑的金毛犬，阳光明媚", en: "a golden retriever running on a grassy field, sunny day, masterpiece, best quality" },
  { zh: "壮丽山脉，金色日落，云海翻涌", en: "majestic mountains, golden sunset, sea of clouds, epic landscape, masterpiece" },
  { zh: "赛博朋克城市夜景，霓虹灯光", en: "cyberpunk city night, neon lights, cinematic, masterpiece, best quality" },
  { zh: "水彩画风格的花园，柔和色彩", en: "watercolor garden, soft colors, artistic, delicate, masterpiece" },
]

export function Text2Img() {
  const [prompt, setPrompt] = useState("")
  const [negativePrompt, setNegativePrompt] = useState("low quality, blurry, deformed")
  const [steps, setSteps] = useState(20)
  const [cfgScale, setCfgScale] = useState(7.0)
  const [seed, setSeed] = useState(-1)
  const [selectedSize, setSelectedSize] = useState(2)
  const [sampler, setSampler] = useState(0)
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<{ result_url?: string; error_msg?: string; task_id?: string } | null>(null)
  const [enhancing, setEnhancing] = useState(false)
  const addRecentTask = useAppStore((s) => s.addRecentTask)

  const handleEnhance = useCallback(async () => {
    if (!prompt.trim()) return
    setEnhancing(true)
    try {
      const { data } = await systemApi.enhancePrompt(prompt)
      setPrompt(data.enhanced_en)
      setNegativePrompt(data.negative_prompt)
    } catch (err) {
      console.error(err)
    } finally {
      setEnhancing(false)
    }
  }, [prompt])

  const handleGenerate = useCallback(async () => {
    if (!prompt.trim()) return
    setLoading(true)
    setResult(null)
    try {
      const size = SIZES[selectedSize]
      const { data } = await generateApi.text2img({
        prompt, negative_prompt: negativePrompt,
        steps, cfg_scale: cfgScale, seed,
        width: size.w, height: size.h,
        sampler: SAMPLERS[sampler],
      })
      setResult(data)
      if (data.result_url) {
        addRecentTask({
          id: data.task_id, type: "文生图",
          thumbnail: data.result_url,
          createdAt: new Date().toLocaleString("zh-CN"),
        })
      }
    } catch (err: any) {
      setResult({ error_msg: err.message || "生成失败" })
    } finally {
      setLoading(false)
    }
  }, [prompt, negativePrompt, steps, cfgScale, seed, selectedSize, sampler, addRecentTask])

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold flex items-center gap-2">
            <Wand2 className="h-6 w-6 text-violet-500" />文生图
          </h2>
          <p className="text-muted-foreground mt-1">输入文本描述，AI生成对应图像</p>
        </div>
        <Link to="/generate/img2img">
          <Button variant="outline" size="sm">图生图 <ArrowRight className="h-3 w-3 ml-1" /></Button>
        </Link>
      </div>

      <div className="grid grid-cols-3 gap-6">
        <div className="col-span-2 space-y-4">
          <Card>
            <CardHeader><CardTitle className="text-base">提示词</CardTitle></CardHeader>
            <CardContent className="space-y-3">
              <textarea
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="输入中文或英文描述，如：一只在草地上奔跑的金毛犬"
                className="w-full h-24 px-3 py-2 text-sm border rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-ring"
              />
              <Button size="sm" variant="outline" onClick={handleEnhance} disabled={enhancing || !prompt.trim()}>
                <Sparkles className="h-3 w-3 mr-1" />{enhancing ? "增强中..." : "智能增强"}
              </Button>
              <div>
                <label className="text-xs text-muted-foreground">负面提示词</label>
                <textarea
                  value={negativePrompt}
                  onChange={(e) => setNegativePrompt(e.target.value)}
                  className="w-full h-12 px-3 py-2 text-sm border rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-ring"
                />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle className="text-base">快捷模板</CardTitle></CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-2">
                {QUICK_TEMPLATES.map((t, i) => (
                  <button key={i} onClick={() => setPrompt(t.en)}
                    className="px-3 py-1.5 text-xs border rounded-full hover:bg-accent transition-colors">
                    {t.zh}
                  </button>
                ))}
              </div>
            </CardContent>
          </Card>

          {result?.error_msg && (
            <Card className="border-destructive/30 bg-destructive/5">
              <CardContent className="p-4">
                <p className="text-sm text-destructive">{result.error_msg}</p>
              </CardContent>
            </Card>
          )}

          {result?.result_url && (
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-sm font-medium">生成结果</span>
                  <Button size="sm" onClick={() => {
                    const a = document.createElement("a")
                    a.href = result.result_url!
                    a.download = `text2img_${Date.now()}.png`
                    a.click()
                  }}><Download className="h-3 w-3 mr-1" />下载</Button>
                </div>
                <img src={result.result_url} alt="生成结果"
                  className="w-full max-h-[500px] object-contain rounded-lg bg-muted" />
              </CardContent>
            </Card>
          )}
        </div>

        <div className="space-y-4">
          <Card>
            <CardHeader><CardTitle className="text-base">参数设置</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <div className="flex justify-between text-sm"><span>采样步数</span><Badge variant="secondary">{steps}</Badge></div>
                <Slider value={[steps]} min={10} max={50} step={1} onValueChange={([v]) => setSteps(v)} />
              </div>
              <div className="space-y-2">
                <div className="flex justify-between text-sm"><span>引导系数 (CFG)</span><Badge variant="secondary">{cfgScale.toFixed(1)}</Badge></div>
                <Slider value={[cfgScale]} min={1} max={20} step={0.5} onValueChange={([v]) => setCfgScale(v)} />
              </div>
              <div className="space-y-2">
                <div className="flex justify-between text-sm"><span>随机种子</span><Badge variant="secondary">{seed === -1 ? "随机" : seed}</Badge></div>
                <input type="number" value={seed} onChange={(e) => setSeed(Number(e.target.value))}
                  className="w-full h-9 px-3 text-sm border rounded-md focus:outline-none focus:ring-2 focus:ring-ring" />
              </div>
              <div className="space-y-2">
                <span className="text-sm">图像尺寸</span>
                <div className="flex gap-2">
                  {SIZES.map((s, i) => (
                    <button key={i} onClick={() => setSelectedSize(i)}
                      className={`flex-1 py-1.5 text-xs rounded-md border transition-colors ${selectedSize === i ? "bg-primary text-primary-foreground" : "hover:bg-accent"}`}>
                      {s.label}
                    </button>
                  ))}
                </div>
              </div>
              <div className="space-y-2">
                <span className="text-sm">采样器</span>
                <div className="flex gap-2">
                  {SAMPLERS.map((s, i) => (
                    <button key={i} onClick={() => setSampler(i)}
                      className={`flex-1 py-1.5 text-[10px] rounded-md border transition-colors ${sampler === i ? "bg-primary text-primary-foreground" : "hover:bg-accent"}`}>
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>

          <Button className="w-full" size="lg" onClick={handleGenerate} disabled={loading || !prompt.trim()}>
            {loading ? (<><Progress value={50} className="h-2 mr-2 w-20" />生成中...</>) : (<><Wand2 className="h-4 w-4 mr-2" />开始生成</>)}
          </Button>
        </div>
      </div>
    </div>
  )
}
