import { Link } from "react-router-dom"
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card"
import { useAppStore } from "@/store"
import { Wand2, ArrowUpCircle, Paintbrush, Scissors, Clock, ImageIcon } from "lucide-react"
import { Badge } from "@/components/ui/badge"

const modules = [
  {
    to: "/generate/text2img",
    icon: Wand2,
    title: "图像生成",
    desc: "文生图、图生图，支持中文提示词智能增强",
    color: "text-violet-500",
    bg: "bg-violet-50",
  },
  {
    to: "/enhance/super-resolution",
    icon: ArrowUpCircle,
    title: "图像增强",
    desc: "超分辨率放大、智能去噪，提升图片清晰度",
    color: "text-blue-500",
    bg: "bg-blue-50",
  },
  {
    to: "/repair/inpaint",
    icon: Paintbrush,
    title: "图像修复",
    desc: "涂抹修复、智能去水印，AI自动补全区域",
    color: "text-emerald-500",
    bg: "bg-emerald-50",
  },
  {
    to: "/matting/auto",
    icon: Scissors,
    title: "智能抠图",
    desc: "一键抠图、背景替换，发丝级精准分割",
    color: "text-orange-500",
    bg: "bg-orange-50",
  },
]

export function Home() {
  const { recentTasks, systemStatus } = useAppStore()

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-bold">工作台</h2>
        <p className="text-muted-foreground mt-1">选择功能模块开始处理图像</p>
      </div>

      <div className="grid grid-cols-2 gap-6">
        {modules.map((m) => (
          <Link key={m.to} to={m.to}>
            <Card className="hover:shadow-md hover:border-primary/30 transition-all cursor-pointer h-full">
              <CardHeader>
                <div className="flex items-center gap-3">
                  <div className={`p-2.5 rounded-lg ${m.bg}`}>
                    <m.icon className={`h-5 w-5 ${m.color}`} />
                  </div>
                  <CardTitle className="text-lg">{m.title}</CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <CardDescription className="text-sm">{m.desc}</CardDescription>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>

      {recentTasks.length > 0 && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold flex items-center gap-2">
              <Clock className="h-4 w-4" />
              最近处理
            </h3>
            <button
              onClick={() => useAppStore.getState().clearRecentTasks()}
              className="text-xs text-muted-foreground hover:text-foreground"
            >
              清空记录
            </button>
          </div>
          <div className="grid grid-cols-5 gap-3">
            {recentTasks.map((task) => (
              <Card key={task.id} className="overflow-hidden">
                <div className="aspect-square bg-muted flex items-center justify-center">
                  {task.thumbnail ? (
                    <img src={task.thumbnail} alt="" className="w-full h-full object-cover" />
                  ) : (
                    <ImageIcon className="h-8 w-8 text-muted-foreground" />
                  )}
                </div>
                <div className="p-2">
                  <Badge variant="secondary" className="text-[10px]">
                    {task.type}
                  </Badge>
                  <p className="text-[10px] text-muted-foreground mt-1">{task.createdAt}</p>
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}

      {!systemStatus.online && (
        <Card className="border-destructive/30 bg-destructive/5">
          <CardContent className="p-4">
            <p className="text-sm text-destructive font-medium">
              后端服务未连接，请确保 FastAPI 服务已启动（端口 8000）
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
