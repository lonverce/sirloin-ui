import axios, { type AxiosInstance } from 'axios'

interface ValidationError {
  message?: string
  members?: string[]
}

export class ApiRequestError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message)
  }
}

export class BusinessError extends ApiRequestError {
  constructor(
    status: number,
    readonly code: string,
    readonly errorMessage: string,
    readonly validationErrors: ValidationError[] = [],
  ) {
    super(status, errorMessage || code || '请求失败，请稍后重试。')
  }
}

export const apiConfig = {
  baseURL: import.meta.env.VITE_API_BASE_URL,
  timeout: 30_000,
  format: 'json' as const,
  securityWorker: (token: string | null) =>
    token ? { headers: { Authorization: `Bearer ${token}` } } : {},
}

export function handleApiErrors(
  client: AxiosInstance,
  invalidate: (authorization: unknown) => void,
) {
  client.interceptors.response.use(undefined, (error: unknown) => {
    if (!axios.isAxiosError(error) || axios.isCancel(error)) throw error

    const response = error.response
    if (!response) throw new Error('未能请求到服务器，请检查网络连接。')

    if (response.status === 401) {
      invalidate(error.config?.headers.get('Authorization'))
    }

    const detail = response.data?.error
    if (detail && typeof detail === 'object') {
      const validationErrors = Array.isArray(detail.validationErrors) ? detail.validationErrors : []
      throw new BusinessError(
        response.status,
        detail.code || '',
        detail.message || '',
        validationErrors,
      )
    }

    const messages: Record<number, string> = {
      400: '提交的数据有误，请检查后重试。',
      401: '登录状态已失效，请重新登录。',
      403: '您没有权限执行此操作。',
      404: '请求的数据不存在或已被移除。',
    }
    throw new ApiRequestError(
      response.status,
      messages[response.status] || '请求失败，请稍后重试。',
    )
  })
}
