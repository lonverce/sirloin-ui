import { Api } from './generated/api'
import { apiClient as httpClient } from './config'
import type { AxiosRequestConfig } from 'axios'

/**
 * API 客户端实例
 * 整合生成的 API 类与项目的 HTTP 配置
 */
export class ApiClient extends Api<string> {
  constructor() {
    super({
      // 使用项目的 axios 实例配置
      baseURL: httpClient.defaults.baseURL,
      timeout: httpClient.defaults.timeout,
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

// 导出 API 实例的 userApi 对象，方便直接调用
export const api = sirloinApiClient.userApi

// 导出所有生成的类型
export * from './generated/api'
