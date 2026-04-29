import { useState, useCallback, useRef, useEffect } from "react"
import { Link } from "react-router-dom"
import { Button } from "@/components/ui/button"
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card"
import { Slider } from "@/components/ui/slider"
import { Progress } from "@/components/ui/progress"
import { ImageUploader } from "@/components/ImageUploader"
import { repairApi } from "@/api"
import { useAppStore } from "@/store"
import { Paintbrush, Download, ArrowLeft, Eraser } from "lucide-react"

export function WatermarkRemove() {
  const [image, setImage] = useState<File | null>(null)
  const [preview, setPreview] = useState<string | null>(null)
  const [brushSize, setBrushSize] = useState(30)
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<{ result_url?: string; error_msg?: string } | null>(null)
  const addRecentTask = useAppStore((s) => s.addRecentTask)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const maskCanvasRef = useRef<HTMLCanvasElement | null>(null)
  const isDrawingRef = useRef(false)

  useEffect(() => {
    if (!preview || !canvasRef.current) return
    const canvas = canvasRef.current; const ctx = canvas.getContext("2d")!
    const img = new Image()
    img.onload = () => { canvas.width = img.width; canvas.height = img.height; ctx.drawImage(img, 0, 0) }
    img.src = preview
    if (!maskCanvasRef.current) maskCanvasRef.current = document.createElement("canvas")
    maskCanvasRef.current.width = canvas.width; maskCanvasRef.current.height = canvas.height
    const maskCtx = maskCanvasRef.current.getContext("2d")!
    maskCtx.fillStyle = "black"; maskCtx.fillRect(0, 0, maskCanvasRef.current.width, maskCanvasRef.current.height)
  }, [preview])

  const handleImageSelect = useCallback((file: File) => { setImage(file); setPreview(URL.createObjectURL(file)) }, [])
  const startDraw = useCallback((e: React.MouseEvent<HTMLCanvasElement>) => { isDrawingRef.current = true; draw(e) }, [])
  const stopDraw = useCallback(() => { isDrawingRef.current = false }, [])
  const draw = useCallback((e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!isDrawingRef.current || !canvasRef.current || !maskCanvasRef.current) return
    const rect = canvasRef.current.getBoundingClientRect()
    const x = (e.clientX - rect.left) * (canvasRef.current.width / rect.width)
    const y = (e.clientY - rect.top) * (canvasRef.current.height / rect.height)
    canvasRef.current.getContext("2d")!.globalAlpha = 0.4; canvasRef.current.getContext("2d")!.fillStyle = "red"
    canvasRef.current.getContext("2d")!.beginPath(); canvasRef.current.getContext("2d")!.arc(x, y, brushSize, 0, Math.PI * 2); canvasRef.current.getContext("2d")!.fill()
    maskCanvasRef.current.getContext("2d")!.fillStyle = "white"
    maskCanvasRef.current.getContext("2d")!.beginPath(); maskCanvasRef.current.getContext("2d")!.arc(x, y, brushSize, 0, Math.PI * 2); maskCanvasRef.current.getContext("2d")!.fill()
  }, [brushSize])

  const clearMask = useCallback(() => {
    if (!canvasRef.current || !maskCanvasRef.current || !preview) return
    const ctx = canvasRef.current.getContext("2d")!; const img = new Image()
    img.onload = () => { ctx.clearRect(0, 0, canvasRef.current!.width, canvasRef.current!.height); ctx.drawImage(img, 0, 0) }
    img.src = preview
    const maskCtx = maskCanvasRef.current.getContext("2d")!
    maskCtx.fillStyle = "black"; maskCtx.fillRect(0, 0, maskCanvasRef.current!.width, maskCanvasRef.current!.height)
  }, [preview])

  const handleRemove = useCallback(async () => {
    if (!image || !maskCanvasRef.current) return
    setLoading(true); setResult(null)
    const fd = new FormData(); fd.append("image", image)
    await new Promise<void>((resolve) => {
      maskCanvasRef.current!.toBlob((blob) => { if (blob) fd.append("mask", blob, "mask.png"); resolve() }, "image/png")
    })
    try {
      const { data } = await repairApi.watermarkRemove(fd)
      setResult(data)
      if (data.result_url) addRecentTask({ id: data.task_id || "", type: "去水印", thumbnail: data.result_url, createdAt: new Date().toLocaleString("zh-CN") })
    } catch (err: any) { setResult({ error_msg: err.message || "去除失败" }) }
    finally { setLoading(false) }
  }, [image, addRecentTask])

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Link to="/repair/inpaint"><Button variant="ghost" size="icon"><ArrowLeft className="h-4 w-4" /></Button></Link>
        <div><h2 className="text-2xl font-bold flex items-center gap-2"><Paintbrush className="h-6 w-6 text-emerald-500" />智能去水印</h2>
          <p className="text-muted-foreground mt-1">涂抹标记水印区域，AI自动去除</p></div>
      </div>
      <div className="grid grid-cols-3 gap-6">
        <div className="col-span-2 space-y-4">
          {!preview ? <ImageUploader onImageSelect={handleImageSelect} /> : (
            <Card><CardContent className="p-4"><div className="border rounded-lg overflow-hidden bg-muted">
              <canvas ref={canvasRef} onMouseDown={startDraw} onMouseMove={draw} onMouseUp={stopDraw} onMouseLeave={stopDraw} className="w-full cursor-crosshair" style={{ maxHeight: "500px" }} />
            </div></CardContent></Card>
          )}
          {result?.error_msg && <Card className="border-destructive/30 bg-destructive/5"><CardContent className="p-4"><p className="text-sm text-destructive">{result.error_msg}</p></CardContent></Card>}
          {result?.result_url && (
            <Card><CardContent className="p-4">
              <div className="flex items-center justify-between mb-3"><span className="text-sm font-medium">去水印结果</span>
                <Button size="sm" onClick={() => { const a = document.createElement("a"); a.href = result.result_url!; a.download = `watermark_removed_${Date.now()}.png`; a.click() }}><Download className="h-3 w-3 mr-1" />下载</Button></div>
              <img src={result.result_url} alt="" className="w-full max-h-[400px] object-contain rounded-lg bg-muted" />
            </CardContent></Card>
          )}
        </div>
        <div className="space-y-4">
          <Card><CardHeader><CardTitle className="text-base">画笔工具</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2"><div className="flex justify-between text-sm"><span>画笔大小</span><span>{brushSize}px</span></div>
                <Slider value={[brushSize]} min={5} max={100} step={1} onValueChange={([v]) => setBrushSize(v)} /></div>
              <Button variant="outline" size="sm" className="w-full" onClick={clearMask}><Eraser className="h-3 w-3 mr-1" />清除标记</Button>
            </CardContent></Card>
          <Button className="w-full" size="lg" onClick={handleRemove} disabled={loading || !image}>
            {loading ? "处理中..." : <><Paintbrush className="h-4 w-4 mr-2" />去除水印</>}</Button>
          {loading && <Progress value={50} className="h-2" />}
        </div>
      </div>
    </div>
  )
}
