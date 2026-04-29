import axios from "axios"

export const apiClient = axios.create({
  baseURL: "/api/v1",
  timeout: 30000,
})

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    const message = error.response?.data?.detail || error.message || "请求失败"
    return Promise.reject(new Error(message))
  },
)
