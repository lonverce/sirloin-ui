import router from '@/router'
import { UserApi } from './generated/userApi'
import type { AxiosRequestConfig } from 'axios'

export class BusinessError extends Error {
  code: string
  errorMessage: string

  constructor(code: string, errorMessage: string) {
    super(errorMessage || code || 'Business Error')
    this.code = code
    this.errorMessage = errorMessage
    Object.setPrototypeOf(this, BusinessError.prototype)
  }
}

/**
 * API 客户端实例
 * 整合生成的 API 类与项目的 HTTP 配置
 */
export class ApiClient extends UserApi<string> {
  constructor() {
    super({
      // 使用项目的 axios 实例配置
      baseURL: import.meta.env.VITE_API_BASE_URL,
      // 30 秒超时
      timeout: 1000 * 30,
      // 安全工作器 - 自动添加认证信息
      securityWorker: (token: string | null): AxiosRequestConfig => {
        if (token) {
          return {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        }
        return {}
      },
      // 默认启用安全模式
      secure: true,
      // 默认响应格式
      format: 'json',
    })

    // 设置初始安全数据（从 localStorage 获取 token）
    const token = localStorage.getItem('auth_token')
    this.setSecurityData(token)

    this.instance.interceptors.response.use(
        (response) => {
          return response
        },
        (error) => {
          console.error(
            'Response Error:',
            error.response?.status,
            error.response?.data || error.message,
          )

          const response = error.response

          if (!response) {
            // 网络错误或请求未发出
            return Promise.reject(new Error('Network Error or No Response'))
          }

          // 处理通用错误
          if (response.status === 401) {
            // 未授权，可以在这里处理登录跳转
            localStorage.removeItem('auth_token')
            router.push({ name: 'login', query: { redirect: router.currentRoute.value.fullPath } })
            return Promise.reject(error)
          }

          if (response.headers['_abperrorformat'] === 'true') {
            const errorData = response.data.error

            console.error('GOT ABP Error', errorData)

            // 处理 ABP 错误格式
            if(errorData){
              const code = errorData.code
              const message = errorData.message
              return Promise.reject(new BusinessError(code, message))
            }
          }

          return Promise.reject(error)
        },
      ) // use
  }

  /**
   * 更新认证 token
   */
  setAuthToken(token: string | null) {
    if (token) {
      localStorage.setItem('auth_token', token)
    } else {
      localStorage.removeItem('auth_token')
    }
    this.setSecurityData(token)
  }

  /**
   * 获取当前认证 token
   */
  getAuthToken(): string | null {
    return localStorage.getItem('auth_token')
  }

  /**
   * 清除认证信息
   */
  clearAuth() {
    localStorage.removeItem('auth_token')
    this.setSecurityData(null)
  }
}

// 导出单例实例
export const sirloinApiClient = new ApiClient()
