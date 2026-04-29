import { useCallback, useState } from "react"
import { cn } from "@/lib/utils"
import { Upload, X, ImageIcon } from "lucide-react"

interface ImageUploaderProps {
  onImageSelect: (file: File) => void
  accept?: string
  maxSize?: number
  preview?: string | null
  className?: string
}

export function ImageUploader({
  onImageSelect,
  accept = "image/jpeg,image/png,image/webp",
  maxSize = 10 * 1024 * 1024,
  preview,
  className,
}: ImageUploaderProps) {
  const [isDragging, setIsDragging] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleFile = useCallback(
    (file: File) => {
      setError(null)
      if (!file.type.match(/^image\/(jpeg|png|webp)$/)) {
        setError("仅支持 JPG、PNG、WebP 格式")
        return
      }
      if (file.size > maxSize) {
        setError("图片大小不能超过 10MB")
        return
      }
      onImageSelect(file)
    },
    [maxSize, onImageSelect],
  )

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault()
      setIsDragging(false)
      const file = e.dataTransfer.files[0]
      if (file) handleFile(file)
    },
    [handleFile],
  )

  return (
    <div className={cn("space-y-2", className)}>
      <div
        onDragOver={(e) => { e.preventDefault(); setIsDragging(true) }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={handleDrop}
        onClick={() => {
          const input = document.createElement("input")
          input.type = "file"
          input.accept = accept
          input.onchange = (e) => {
            const file = (e.target as HTMLInputElement).files?.[0]
            if (file) handleFile(file)
          }
          input.click()
        }}
        className={cn(
          "relative flex flex-col items-center justify-center h-64 border-2 border-dashed rounded-lg cursor-pointer transition-colors",
          isDragging ? "border-primary bg-primary/5" : "border-border hover:border-primary/50",
          preview && "border-solid border-primary/30",
        )}
      >
        {preview ? (
          <div className="relative w-full h-full p-2">
            <img src={preview} alt="预览" className="w-full h-full object-contain rounded" />
            <button
              onClick={(e) => {
                e.stopPropagation()
                onImageSelect(null as unknown as File)
              }}
              className="absolute top-1 right-1 p-1 bg-destructive text-destructive-foreground rounded-full"
            >
              <X className="h-3 w-3" />
            </button>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-2 text-muted-foreground">
            <Upload className="h-8 w-8" />
            <p className="text-sm font-medium">拖拽图片到此处或点击上传</p>
            <p className="text-xs">支持 JPG、PNG、WebP，最大 10MB</p>
          </div>
        )}
      </div>
      {error && (
        <p className="text-sm text-destructive flex items-center gap-1">
          <ImageIcon className="h-3 w-3" />
          {error}
        </p>
      )}
    </div>
  )
}
