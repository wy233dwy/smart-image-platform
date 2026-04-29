import { useState, useCallback } from "react"
import { Link } from "react-router-dom"
import { Button } from "@/components/ui/button"
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card"
import { ImageUploader } from "@/components/ImageUploader"
import { mattingApi } from "@/api"
import { useAppStore } from "@/store"
import { Scissors, Download, ArrowLeft, Upload } from "lucide-react"

const PRESET_BGS = [
  { value: "white", label: "白色", color: "#ffffff" },
  { value: "black", label: "黑色", color: "#000000" },
  { value: "gradient_blue", label: "渐变蓝", color: "linear-gradient(to bottom, #1e3a5f, #6495ed)" },
  { value: "gradient_gray", label: "渐变灰", color: "linear-gradient(to bottom, #c8c8c8, #646464)" },
  { value: "transparent", label: "透明", color: "repeating-conic-gradient(#e5e7eb 0% 25%, transparent 0% 50%) 50% / 10px 10px" },
]

export function BackgroundReplace() {
  const [foregroundUrl, setForegroundUrl] = useState<string | null>(null)
  const [foregroundFile, setForegroundFile] = useState<File | null>(null)
  const [bgImage, setBgImage] = useState<File | null>(null)
  const [presetBg, setPresetBg] = useState("white")
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<{ result_url?: string; error_msg?: string } | null>(null)
  const addRecentTask = useAppStore((s) => s.addRecentTask)

  const handleForegroundSelect = useCallback((file: File) => { setForegroundFile(file); setForegroundUrl(URL.createObjectURL(file)) }, [])

  const handleReplace = useCallback(async () => {
    if (!foregroundFile) return
    setLoading(true); setResult(null)
    const fd = new FormData(); fd.append("foreground", foregroundFile)
    if (bgImage) fd.append("background", bgImage)
    else fd.append("preset_bg", presetBg)
    try {
      const { data } = await mattingApi.replaceBackground(fd)
      setResult(data)
      if (data.result_url) addRecentTask({ id: data.task_id || "", type: "换背景", thumbnail: data.result_url, createdAt: new Date().toLocaleString("zh-CN") })
    } catch (err: any) { setResult({ error_msg: err.message || "替换失败" }) }
    finally { setLoading(false) }
  }, [foregroundFile, bgImage, presetBg, addRecentTask])

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Link to="/matting/auto"><Button variant="ghost" size="icon"><ArrowLeft className="h-4 w-4" /></Button></Link>
        <div><h2 className="text-2xl font-bold flex items-center gap-2"><Scissors className="h-6 w-6 text-orange-500" />背景替换</h2>
          <p className="text-muted-foreground mt-1">上传抠图结果，替换为新背景</p></div>
      </div>
      <div className="grid grid-cols-2 gap-6">
        <div className="space-y-4">
          <Card><CardHeader><CardTitle className="text-base">前景图（抠图结果）</CardTitle></CardHeader>
            <CardContent><ImageUploader onImageSelect={handleForegroundSelect} preview={foregroundUrl} /></CardContent></Card>
          <Card><CardHeader><CardTitle className="text-base">选择背景</CardTitle></CardHeader>
            <CardContent className="space-y-3">
              <div className="flex gap-2">
                {PRESET_BGS.map((bg) => (
                  <button key={bg.value} onClick={() => { setPresetBg(bg.value); setBgImage(null) }}
                    className={`w-12 h-12 rounded-lg border-2 transition-colors ${presetBg === bg.value && !bgImage ? "border-primary" : "border-border"}`}
                    style={{ background: bg.color }} title={bg.label} />
                ))}
              </div>
              <div className="flex items-center gap-2">
                <Button variant="outline" size="sm" onClick={() => {
                  const input = document.createElement("input"); input.type = "file"; input.accept = "image/*"
                  input.onchange = (e) => { const f = (e.target as HTMLInputElement).files?.[0]; if (f) setBgImage(f) }
                  input.click()
                }}><Upload className="h-3 w-3 mr-1" />自定义背景</Button>
                {bgImage && <span className="text-xs text-muted-foreground">{bgImage.name}</span>}
              </div>
            </CardContent></Card>
          <Button className="w-full" size="lg" onClick={handleReplace} disabled={loading || !foregroundFile}>
            {loading ? "替换中..." : <><Scissors className="h-4 w-4 mr-2" />替换背景</>}
          </Button>
        </div>
        <div>
          {result?.error_msg && <Card className="border-destructive/30 bg-destructive/5"><CardContent className="p-4"><p className="text-sm text-destructive">{result.error_msg}</p></CardContent></Card>}
          {result?.result_url ? (
            <Card><CardContent className="p-4">
              <div className="flex items-center justify-between mb-3"><span className="text-sm font-medium">合成结果</span>
                <Button size="sm" onClick={() => { const a = document.createElement("a"); a.href = result.result_url!; a.download = `bg_replaced_${Date.now()}.png`; a.click() }}><Download className="h-3 w-3 mr-1" />下载</Button></div>
              <img src={result.result_url} alt="" className="w-full max-h-[400px] object-contain rounded-lg bg-muted" />
            </CardContent></Card>
          ) : (
            <Card><CardContent className="p-8 flex flex-col items-center justify-center text-muted-foreground h-64">
              <Scissors className="h-12 w-12 mb-3 opacity-30" /><p className="text-sm">上传前景图后选择背景并替换</p>
            </CardContent></Card>
          )}
        </div>
      </div>
    </div>
  )
}
