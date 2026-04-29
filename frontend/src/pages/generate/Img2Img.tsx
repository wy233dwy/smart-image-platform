import { useState, useCallback } from "react"
import { Link } from "react-router-dom"
import { Button } from "@/components/ui/button"
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card"
import { Slider } from "@/components/ui/slider"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { ImageUploader } from "@/components/ImageUploader"
import { generateApi } from "@/api"
import { useAppStore } from "@/store"
import { Wand2, Download, ArrowLeft } from "lucide-react"

export function Img2Img() {
  const [image, setImage] = useState<File | null>(null)
  const [preview, setPreview] = useState<string | null>(null)
  const [prompt, setPrompt] = useState("")
  const [strength, setStrength] = useState(0.75)
  const [steps, setSteps] = useState(20)
  const [cfgScale, setCfgScale] = useState(7.0)
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<{ result_url?: string; error_msg?: string } | null>(null)
  const addRecentTask = useAppStore((s) => s.addRecentTask)

  const handleImageSelect = useCallback((file: File) => {
    setImage(file)
    setPreview(URL.createObjectURL(file))
  }, [])

  const handleGenerate = useCallback(async () => {
    if (!image || !prompt.trim()) return
    setLoading(true)
    setResult(null)
    const fd = new FormData()
    fd.append("image", image)
    fd.append("prompt", prompt)
    fd.append("denoising_strength", String(strength))
    fd.append("steps", String(steps))
    fd.append("cfg_scale", String(cfgScale))
    try {
      const { data } = await generateApi.img2img(fd)
      setResult(data)
      if (data.result_url) addRecentTask({ id: data.task_id || "", type: "图生图", thumbnail: data.result_url, createdAt: new Date().toLocaleString("zh-CN") })
    } catch (err: any) {
      setResult({ error_msg: err.message || "生成失败" })
    } finally {
      setLoading(false)
    }
  }, [image, prompt, strength, steps, cfgScale, addRecentTask])

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Link to="/generate/text2img"><Button variant="ghost" size="icon"><ArrowLeft className="h-4 w-4" /></Button></Link>
        <div>
          <h2 className="text-2xl font-bold flex items-center gap-2"><Wand2 className="h-6 w-6 text-violet-500" />图生图</h2>
          <p className="text-muted-foreground mt-1">上传参考图，输入描述生成新图像</p>
        </div>
      </div>
      <div className="grid grid-cols-3 gap-6">
        <div className="col-span-2 space-y-4">
          <ImageUploader onImageSelect={handleImageSelect} preview={preview} />
          <Card><CardContent className="p-4">
            <textarea value={prompt} onChange={(e) => setPrompt(e.target.value)}
              placeholder="输入描述，如：将背景改为海滩"
              className="w-full h-20 px-3 py-2 text-sm border rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-ring" />
          </CardContent></Card>
          {result?.error_msg && <Card className="border-destructive/30 bg-destructive/5"><CardContent className="p-4"><p className="text-sm text-destructive">{result.error_msg}</p></CardContent></Card>}
          {result?.result_url && (
            <Card><CardContent className="p-4">
              <div className="flex items-center justify-between mb-3">
                <span className="text-sm font-medium">生成结果</span>
                <Button size="sm" onClick={() => { const a = document.createElement("a"); a.href = result.result_url!; a.download = `img2img_${Date.now()}.png`; a.click() }}><Download className="h-3 w-3 mr-1" />下载</Button>
              </div>
              <img src={result.result_url} alt="" className="w-full max-h-[400px] object-contain rounded-lg bg-muted" />
            </CardContent></Card>
          )}
        </div>
        <div className="space-y-4">
          <Card><CardHeader><CardTitle className="text-base">参数设置</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2"><div className="flex justify-between text-sm"><span>重绘幅度</span><Badge variant="secondary">{strength.toFixed(2)}</Badge></div><Slider value={[strength]} min={0} max={1} step={0.05} onValueChange={([v]) => setStrength(v)} /></div>
              <div className="space-y-2"><div className="flex justify-between text-sm"><span>采样步数</span><Badge variant="secondary">{steps}</Badge></div><Slider value={[steps]} min={10} max={50} step={1} onValueChange={([v]) => setSteps(v)} /></div>
              <div className="space-y-2"><div className="flex justify-between text-sm"><span>引导系数</span><Badge variant="secondary">{cfgScale.toFixed(1)}</Badge></div><Slider value={[cfgScale]} min={1} max={20} step={0.5} onValueChange={([v]) => setCfgScale(v)} /></div>
            </CardContent>
          </Card>
          <Button className="w-full" size="lg" onClick={handleGenerate} disabled={loading || !image || !prompt.trim()}>
            {loading ? "生成中..." : <><Wand2 className="h-4 w-4 mr-2" />开始生成</>}
          </Button>
          {loading && <Progress value={50} className="h-2" />}
        </div>
      </div>
    </div>
  )
}
