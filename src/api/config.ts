import axios from 'axios'
import type { AxiosInstance, AxiosResponse, InternalAxiosRequestConfig } from 'axios'

// API 基础配置
export interface ApiConfig {
  baseURL?: string
  timeout?: number
  headers?: Record<string, string>
}

// 默认配置
const defaultConfig: ApiConfig = {
  baseURL: import.meta.env.VITE_API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
}

// 创建 axios 实例
export const createApiClient = (config: ApiConfig = {}): AxiosInstance => {
  const mergedConfig = { ...defaultConfig, ...config }

  const client = axios.create({
    baseURL: mergedConfig.baseURL,
    timeout: mergedConfig.timeout,
    headers: mergedConfig.headers,
  })

  // 请求拦截器
  client.interceptors.request.use(
    (config: InternalAxiosRequestConfig) => {
      // 在这里添加认证 token 等
      const token = localStorage.getItem('auth_token')
      if (token && config.headers) {
        config.headers.Authorization = `Bearer ${token}`
      }

      console.log('API Request:', config.method?.toUpperCase(), config.url, config.data)
      return config
    },
    (error) => {
      console.error('Request Error:', error)
      return Promise.reject(error)
    },
  )

  // 响应拦截器
  client.interceptors.response.use(
    (response: AxiosResponse) => {
      console.log('API Response:', response.status, response.config.url, response.data)
      return response
    },
    (error) => {
      console.error(
        'Response Error:',
        error.response?.status,
        error.response?.data || error.message,
      )

      // 处理通用错误
      if (error.response?.status === 401) {
        // 未授权，可以在这里处理登录跳转
        localStorage.removeItem('auth_token')
        // router.push('/login')
      }

      return Promise.reject(error)
    },
  )

  return client
}

// 默认 API 客户端实例
export const apiClient = createApiClient()

// HTTP 请求方法封装
export const api = {
  get: <T = unknown>(url: string, config?: Record<string, unknown>) =>
    apiClient.get<T>(url, config),

  post: <T = unknown>(url: string, data?: unknown, config?: Record<string, unknown>) =>
    apiClient.post<T>(url, data, config),

  put: <T = unknown>(url: string, data?: unknown, config?: Record<string, unknown>) =>
    apiClient.put<T>(url, data, config),

  patch: <T = unknown>(url: string, data?: unknown, config?: Record<string, unknown>) =>
    apiClient.patch<T>(url, data, config),

  delete: <T = unknown>(url: string, config?: Record<string, unknown>) =>
    apiClient.delete<T>(url, config),
}

export default api
