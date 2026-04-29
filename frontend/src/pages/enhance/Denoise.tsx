import { useState, useCallback } from "react"
import { Link } from "react-router-dom"
import { Button } from "@/components/ui/button"
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { ImageUploader } from "@/components/ImageUploader"
import { enhanceApi } from "@/api"
import { useAppStore } from "@/store"
import { ArrowUpCircle, Download, ArrowLeft } from "lucide-react"

const STRENGTHS = [
  { value: "light", label: "轻度" },
  { value: "medium", label: "中度" },
  { value: "heavy", label: "重度" },
]

export function Denoise() {
  const [image, setImage] = useState<File | null>(null)
  const [preview, setPreview] = useState<string | null>(null)
  const [strength, setStrength] = useState("medium")
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<{ result_url?: string; error_msg?: string } | null>(null)
  const addRecentTask = useAppStore((s) => s.addRecentTask)

  const handleImageSelect = useCallback((file: File) => { setImage(file); setPreview(URL.createObjectURL(file)) }, [])

  const handleDenoise = useCallback(async () => {
    if (!image) return
    setLoading(true); setResult(null)
    const fd = new FormData(); fd.append("image", image); fd.append("strength", strength)
    try {
      const { data } = await enhanceApi.denoise(fd)
      setResult(data)
      if (data.result_url) addRecentTask({ id: data.task_id || "", type: "去噪", thumbnail: data.result_url, createdAt: new Date().toLocaleString("zh-CN") })
    } catch (err: any) { setResult({ error_msg: err.message || "去噪失败" }) }
    finally { setLoading(false) }
  }, [image, strength, addRecentTask])

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Link to="/enhance/super-resolution"><Button variant="ghost" size="icon"><ArrowLeft className="h-4 w-4" /></Button></Link>
        <div>
          <h2 className="text-2xl font-bold flex items-center gap-2"><ArrowUpCircle className="h-6 w-6 text-blue-500" />智能去噪</h2>
          <p className="text-muted-foreground mt-1">去除图片噪声，提升画质清晰度</p>
        </div>
      </div>
      <div className="grid grid-cols-3 gap-6">
        <div className="col-span-2 space-y-4">
          <ImageUploader onImageSelect={handleImageSelect} preview={preview} />
          {result?.error_msg && <Card className="border-destructive/30 bg-destructive/5"><CardContent className="p-4"><p className="text-sm text-destructive">{result.error_msg}</p></CardContent></Card>}
          {result?.result_url && (
            <Card><CardContent className="p-4">
              <div className="flex items-center justify-between mb-3">
                <span className="text-sm font-medium">去噪结果</span>
                <Button size="sm" onClick={() => { const a = document.createElement("a"); a.href = result.result_url!; a.download = `denoise_${Date.now()}.png`; a.click() }}><Download className="h-3 w-3 mr-1" />下载</Button>
              </div>
              <img src={result.result_url} alt="" className="w-full max-h-[400px] object-contain rounded-lg bg-muted" />
            </CardContent></Card>
          )}
        </div>
        <div className="space-y-4">
          <Card><CardHeader><CardTitle className="text-base">去噪强度</CardTitle></CardHeader>
            <CardContent>
              <div className="flex gap-2">
                {STRENGTHS.map((s) => (
                  <button key={s.value} onClick={() => setStrength(s.value)}
                    className={`flex-1 py-2 text-sm rounded-md border transition-colors ${strength === s.value ? "bg-primary text-primary-foreground" : "hover:bg-accent"}`}>{s.label}</button>
                ))}
              </div>
            </CardContent>
          </Card>
          <Button className="w-full" size="lg" onClick={handleDenoise} disabled={loading || !image}>
            {loading ? "处理中..." : <><ArrowUpCircle className="h-4 w-4 mr-2" />开始去噪</>}
          </Button>
          {loading && <Progress value={50} className="h-2" />}
        </div>
      </div>
    </div>
  )
}
