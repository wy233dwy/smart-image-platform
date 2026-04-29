import { useState, useEffect, useCallback } from "react"
import { systemApi, type TaskResult } from "@/api"

export function useTaskPolling(taskId: string | null, interval = 2000) {
  const [result, setResult] = useState<TaskResult | null>(null)
  const [isPolling, setIsPolling] = useState(false)

  const startPolling = useCallback(() => {
    if (!taskId) return
    setIsPolling(true)
  }, [taskId])

  useEffect(() => {
    if (!taskId || !isPolling) return

    const poll = async () => {
      try {
        const { data } = await systemApi.getTask(taskId)
        setResult(data)
        if (data.status === "completed" || data.status === "failed") {
          setIsPolling(false)
          return
        }
      } catch {
        setIsPolling(false)
        return
      }
    }

    poll()
    const timer = setInterval(poll, interval)
    return () => clearInterval(timer)
  }, [taskId, isPolling, interval])

  return { result, isPolling, startPolling }
}
