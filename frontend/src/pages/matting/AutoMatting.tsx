import { useState, useCallback } from "react"
import { Link } from "react-router-dom"
import { Button } from "@/components/ui/button"
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card"
import { Progress } from "@/components/ui/progress"
import { ImageUploader } from "@/components/ImageUploader"
import { mattingApi } from "@/api"
import { useAppStore } from "@/store"
import { Scissors, Download, ArrowRight } from "lucide-react"

export function AutoMatting() {
  const [image, setImage] = useState<File | null>(null)
  const [preview, setPreview] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<{ result_url?: string; error_msg?: string } | null>(null)
  const addRecentTask = useAppStore((s) => s.addRecentTask)

  const handleImageSelect = useCallback((file: File) => { setImage(file); setPreview(URL.createObjectURL(file)) }, [])

  const handleMatting = useCallback(async () => {
    if (!image) return
    setLoading(true); setResult(null)
    const fd = new FormData(); fd.append("image", image)
    try {
      const { data } = await mattingApi.auto(fd)
      setResult(data)
      if (data.result_url) addRecentTask({ id: data.task_id || "", type: "抠图", thumbnail: data.result_url, createdAt: new Date().toLocaleString("zh-CN") })
    } catch (err: any) { setResult({ error_msg: err.message || "抠图失败" }) }
    finally { setLoading(false) }
  }, [image, addRecentTask])

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold flex items-center gap-2"><Scissors className="h-6 w-6 text-orange-500" />一键抠图</h2>
          <p className="text-muted-foreground mt-1">AI自动识别前景主体，精准去除背景</p>
        </div>
        <Link to="/matting/background"><Button variant="outline" size="sm">背景替换 <ArrowRight className="h-3 w-3 ml-1" /></Button></Link>
      </div>
      <div className="grid grid-cols-2 gap-6">
        <div className="space-y-4">
          <ImageUploader onImageSelect={handleImageSelect} preview={preview} />
        </div>
        <div className="space-y-4">
          {result?.error_msg && <Card className="border-destructive/30 bg-destructive/5"><CardContent className="p-4"><p className="text-sm text-destructive">{result.error_msg}</p></CardContent></Card>}
          {result?.result_url ? (
            <Card><CardContent className="p-4">
              <div className="flex items-center justify-between mb-3">
                <span className="text-sm font-medium">抠图结果</span>
                <Button size="sm" onClick={() => { const a = document.createElement("a"); a.href = result.result_url!; a.download = `matting_${Date.now()}.png`; a.click() }}><Download className="h-3 w-3 mr-1" />下载PNG</Button>
              </div>
              <div className="border rounded-lg overflow-hidden" style={{ background: "repeating-conic-gradient(#e5e7eb 0% 25%, transparent 0% 50%) 50% / 20px 20px" }}>
                <img src={result.result_url} alt="" className="w-full max-h-[400px] object-contain" />
              </div>
            </CardContent></Card>
          ) : (
            <Card><CardContent className="p-8 flex flex-col items-center justify-center text-muted-foreground h-64">
              <Scissors className="h-12 w-12 mb-3 opacity-30" /><p className="text-sm">上传图片后点击"一键抠图"</p>
            </CardContent></Card>
          )}
          <Button className="w-full" size="lg" onClick={handleMatting} disabled={loading || !image}>
            {loading ? "处理中..." : <><Scissors className="h-4 w-4 mr-2" />一键抠图</>}
          </Button>
          {loading && <Progress value={50} className="h-2" />}
        </div>
      </div>
    </div>
  )
}
