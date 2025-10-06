import { ref, computed, readonly } from 'vue'
import { defineStore } from 'pinia'
import { api, apiClient } from '@/api'
import type {
  CreateSessionByUserRequest,
  SessionVerifyRequest,
  SessionVerifyResult,
  Session,
  User,
} from '@/api'

interface VerifyingSession {
  id: string
  emailAddress: string
  expirationTime: string
}

export const useAuthStore = defineStore('auth', () => {
  // 状态
  const token = ref<string | null>(localStorage.getItem('auth_token'))
  const session = ref<Session | null>(JSON.parse(localStorage.getItem('auth_session') || 'null'))
  const currentUser = ref<User | null>(JSON.parse(localStorage.getItem('auth_user') || 'null'))
  const verifyingSession = ref<VerifyingSession | null>(null)
  const isLoading = ref(false)
  const error = ref<string | null>(null)

  // 计算属性
  const isAuthenticated = computed(() => !!token.value && !!session.value)
  const needsVerification = computed(() => !!verifyingSession.value)

  // 清空错误信息
  const clearError = () => {
    error.value = null
  }

  // 清除待验证会话
  const clearVerifyingSession = () => {
    verifyingSession.value = null
    error.value = null
  }

  // 保存认证信息到localStorage
  const saveAuthData = (tokenValue: string, sessionData: Session, userData?: User) => {
    token.value = tokenValue
    session.value = sessionData
    if (userData) {
      currentUser.value = userData
    }

    localStorage.setItem('auth_token', tokenValue)
    localStorage.setItem('auth_session', JSON.stringify(sessionData))
    if (userData) {
      localStorage.setItem('auth_user', JSON.stringify(userData))
    }

    // 更新API客户端token
    apiClient.setAuthToken(tokenValue)
  }

  // 清除认证信息
  const clearAuthData = () => {
    token.value = null
    session.value = null
    currentUser.value = null
    verifyingSession.value = null

    localStorage.removeItem('auth_token')
    localStorage.removeItem('auth_session')
    localStorage.removeItem('auth_user')

    // 清除API客户端token
    apiClient.clearAuth()
  }

  // 创建会话（发送验证码到邮箱）
  const createSession = async (emailAddress: string) => {
    try {
      isLoading.value = true
      error.value = null

      console.log('正在发送验证码到:', emailAddress)
      const request: CreateSessionByUserRequest = {
        emailAddress,
      }

      console.log('API请求参数:', request)
      console.log('API基础URL:', import.meta.env.VITE_API_BASE_URL)

      const response = await api.sessionsCreate(request)
      console.log('API响应:', response)

      const sessionData = response.data

      if (sessionData && sessionData.id) {
        verifyingSession.value = {
          id: sessionData.id,
          emailAddress,
          expirationTime: sessionData.expirationTime || '',
        }
        console.log('验证会话已创建:', verifyingSession.value)
      } else {
        console.warn('API响应中没有session ID:', sessionData)
        throw new Error('服务器响应格式错误')
      }

      return sessionData
    } catch (err: unknown) {
      console.error('发送验证码失败:', err)

      // 更详细的错误处理
      if (err && typeof err === 'object' && 'response' in err) {
        const apiError = err as { response?: { status?: number; data?: { message?: string } } }
        const status = apiError.response?.status
        const message = apiError.response?.data?.message

        console.error('HTTP状态码:', status)
        console.error('错误消息:', message)

        if (status === 404) {
          error.value = 'API接口未找到，请检查后端服务是否正常运行'
        } else if (status === 500) {
          error.value = '服务器内部错误，请稍后重试'
        } else if (status === 0 || !status) {
          error.value = '无法连接到服务器，请检查网络连接和后端服务'
        } else {
          error.value = message || `请求失败 (${status})`
        }
      } else if (err instanceof Error) {
        error.value = err.message
      } else {
        error.value = '发送验证码失败，请稍后重试'
      }

      throw err
    } finally {
      isLoading.value = false
    }
  }

  // 验证会话（验证验证码）
  const verifySession = async (verifyCode: string) => {
    try {
      if (!verifyingSession.value?.id) {
        throw new Error('没有待验证的会话')
      }

      isLoading.value = true
      error.value = null

      const request: SessionVerifyRequest = {
        verifyCode,
      }

      const response = await api.sessionsVerificationCreate(verifyingSession.value.id, request)
      const verifyResult: SessionVerifyResult = response.data

      // 验证成功后，获取完整的session信息
      // 注意：这里需要从verifyResult中提取token，根据实际API响应调整
      if (verifyResult.expiresAt) {
        // 获取当前用户信息
        try {
          const userResponse = await api.myUserList()
          const userData = userResponse.data

          const sessionResponse = await api.mySessionList()
          const sessionData = sessionResponse.data

          // 这里需要根据实际API响应获取token
          // 如果API返回token，从响应中获取；否则可能需要从headers或其他地方获取
          const authToken =
            response.headers?.authorization?.replace('Bearer ', '') ||
            sessionData.id || // 临时使用session id作为token
            'session_token_' + verifyingSession.value.id

          saveAuthData(authToken, sessionData, userData)
          verifyingSession.value = null

          return { success: true, session: sessionData, user: userData }
        } catch (userErr) {
          console.warn('获取用户信息失败，但登录成功', userErr)
          // 即使获取用户信息失败，也保存基本的认证信息
          const sessionId = verifyingSession.value?.id
          if (sessionId) {
            const basicSession: Session = {
              id: sessionId,
              expirationTime: verifyResult.expiresAt,
              role: 'user',
            }
            const authToken = 'session_token_' + sessionId
            saveAuthData(authToken, basicSession)
            verifyingSession.value = null

            return { success: true, session: basicSession }
          }
        }
      }

      throw new Error('验证失败')
    } catch (err: unknown) {
      const errorMessage = err instanceof Error ? err.message : 'Unknown error'
      const apiError = err as { response?: { data?: { message?: string } } }
      error.value = apiError.response?.data?.message || errorMessage || '验证失败，请检查验证码'
      throw err
    } finally {
      isLoading.value = false
    }
  }

  // 登出
  const logout = () => {
    clearAuthData()
  }

  // 检查token是否过期
  const checkTokenExpiry = () => {
    if (session.value?.expirationTime) {
      const expiryDate = new Date(session.value.expirationTime)
      const now = new Date()
      if (now >= expiryDate) {
        logout()
        return false
      }
    }
    return true
  }

  // 初始化认证状态
  const initAuth = () => {
    if (token.value) {
      // 检查token是否过期
      if (!checkTokenExpiry()) {
        return false
      }
      // 设置API客户端token
      apiClient.setAuthToken(token.value)
      return true
    }
    return false
  }

  return {
    // 状态
    token: readonly(token),
    session: readonly(session),
    currentUser: readonly(currentUser),
    verifyingSession: readonly(verifyingSession),
    isLoading: readonly(isLoading),
    error: readonly(error),

    // 计算属性
    isAuthenticated,
    needsVerification,

    // 方法
    createSession,
    verifySession,
    logout,
    clearError,
    clearVerifyingSession,
    checkTokenExpiry,
    initAuth,
  }
})
