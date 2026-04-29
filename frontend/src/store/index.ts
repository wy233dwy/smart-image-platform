import { create } from "zustand"

interface SystemStatus {
  online: boolean
  gpuName: string
  gpuMemoryUsed: number
  gpuMemoryTotal: number
  queueSize: number
}

interface RecentTask {
  id: string
  type: string
  thumbnail: string
  createdAt: string
}

interface AppState {
  systemStatus: SystemStatus
  recentTasks: RecentTask[]
  setSystemStatus: (status: Partial<SystemStatus>) => void
  addRecentTask: (task: RecentTask) => void
  clearRecentTasks: () => void
}

export const useAppStore = create<AppState>((set) => ({
  systemStatus: {
    online: false,
    gpuName: "N/A",
    gpuMemoryUsed: 0,
    gpuMemoryTotal: 12288,
    queueSize: 0,
  },
  recentTasks: (() => {
    try {
      return JSON.parse(localStorage.getItem("recentTasks") || "[]")
    } catch {
      return []
    }
  })(),
  setSystemStatus: (status) =>
    set((state) => ({
      systemStatus: { ...state.systemStatus, ...status },
    })),
  addRecentTask: (task) =>
    set((state) => {
      const updated = [task, ...state.recentTasks].slice(0, 10)
      localStorage.setItem("recentTasks", JSON.stringify(updated))
      return { recentTasks: updated }
    }),
  clearRecentTasks: () => {
    localStorage.removeItem("recentTasks")
    set({ recentTasks: [] })
  },
}))
