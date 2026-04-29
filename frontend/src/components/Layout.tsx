import { NavLink, Outlet } from "react-router-dom"
import { cn } from "@/lib/utils"
import {
  Wand2,
  ArrowUpCircle,
  Paintbrush,
  Scissors,
  Home,
  Cpu,
} from "lucide-react"
import { useAppStore } from "@/store"
import { Badge } from "@/components/ui/badge"
import { useEffect } from "react"
import { systemApi } from "@/api"

const navItems = [
  { to: "/", icon: Home, label: "工作台" },
  { to: "/generate/text2img", icon: Wand2, label: "图像生成" },
  { to: "/enhance/super-resolution", icon: ArrowUpCircle, label: "图像增强" },
  { to: "/repair/inpaint", icon: Paintbrush, label: "图像修复" },
  { to: "/matting/auto", icon: Scissors, label: "智能抠图" },
]

export function Layout() {
  const { systemStatus, setSystemStatus } = useAppStore()

  useEffect(() => {
    const checkStatus = async () => {
      try {
        const { data } = await systemApi.getStatus()
        setSystemStatus({
          online: true,
          gpuName: data.gpu.name,
          gpuMemoryUsed: data.gpu.memory_used_mb,
          gpuMemoryTotal: data.gpu.memory_total_mb,
          queueSize: data.queue_size,
        })
      } catch {
        setSystemStatus({ online: false })
      }
    }
    checkStatus()
    const timer = setInterval(checkStatus, 10000)
    return () => clearInterval(timer)
  }, [setSystemStatus])

  const gpuPercent = systemStatus.gpuMemoryTotal > 0
    ? Math.round((systemStatus.gpuMemoryUsed / systemStatus.gpuMemoryTotal) * 100)
    : 0

  return (
    <div className="flex h-screen bg-background">
      <aside className="w-64 border-r bg-card flex flex-col">
        <div className="p-6 border-b">
          <h1 className="text-xl font-bold text-primary">智能图像处理平台</h1>
          <p className="text-xs text-muted-foreground mt-1">基于深度学习的AI图像处理</p>
        </div>

        <nav className="flex-1 p-4 space-y-1">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === "/"}
              className={({ isActive }) =>
                cn(
                  "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors",
                  isActive
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover:bg-accent hover:text-accent-foreground",
                )
              }
            >
              <item.icon className="h-4 w-4" />
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="p-4 border-t space-y-3">
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <Cpu className="h-3.5 w-3.5" />
            <span>GPU: {systemStatus.gpuName}</span>
          </div>
          <div className="space-y-1">
            <div className="flex items-center justify-between text-xs">
              <span className="text-muted-foreground">显存</span>
              <span>{systemStatus.gpuMemoryUsed}MB / {systemStatus.gpuMemoryTotal}MB</span>
            </div>
            <div className="h-1.5 bg-secondary rounded-full overflow-hidden">
              <div
                className="h-full bg-primary transition-all"
                style={{ width: `${gpuPercent}%` }}
              />
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant={systemStatus.online ? "default" : "destructive"}>
              {systemStatus.online ? "在线" : "离线"}
            </Badge>
            {systemStatus.queueSize > 0 && (
              <Badge variant="secondary">排队: {systemStatus.queueSize}</Badge>
            )}
          </div>
        </div>
      </aside>

      <main className="flex-1 overflow-auto">
        <div className="max-w-6xl mx-auto p-8">
          <Outlet />
        </div>
      </main>
    </div>
  )
}
