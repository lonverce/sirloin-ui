import { ref, computed, readonly } from 'vue'
import { defineStore } from 'pinia'
import { apiClient } from '@/api'

import type {
  SirloinCreateSessionByUserRequest,
  SirloinSessionDto,
  SirloinUserDto,
  SirloinSessionVerifySuccessResult,
  SirloinVerifyingSessionDto
} from '@/api/generated/userApi'

export const useAuthStore = defineStore('auth', () => {
  // 状态
  const token = ref<string | null>(localStorage.getItem('auth_token'))
  const session = ref<SirloinSessionDto | null>(JSON.parse(localStorage.getItem('auth_session') || 'null'))
  const currentUser = ref<SirloinUserDto | null>(JSON.parse(localStorage.getItem('auth_user') || 'null'))
  const verifyingSession = ref<SirloinVerifyingSessionDto | null>(null)
  const isLoading = ref(false)

  // 计算属性
  const isAuthenticated = computed(() => !!token.value && !!session.value)
  const needsVerification = computed(() => !!verifyingSession.value)

  // 清除待验证会话
  const clearVerifyingSession = () => {
    verifyingSession.value = null
  }

  // 保存认证信息到localStorage
  const saveAuthToken = (tokenValue: string,sessionData: SirloinSessionDto, userData: SirloinUserDto) => {
    token.value = tokenValue

    localStorage.setItem('auth_token', tokenValue)

    // 更新API客户端token
    apiClient.setAuthToken(tokenValue)

    session.value = sessionData
    if (userData) {
      currentUser.value = userData
    }

    localStorage.setItem('auth_session', JSON.stringify(sessionData))
    if (userData) {
      localStorage.setItem('auth_user', JSON.stringify(userData))
    }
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

      const request: SirloinCreateSessionByUserRequest = {
        emailAddress,
      }

      const sessionData =  await apiClient.userApi.createSessions(request)

      verifyingSession.value = sessionData
      console.log('验证会话已创建:', verifyingSession.value)
      return sessionData
    }finally {
      isLoading.value = false
    }
  }

  // 验证会话（验证验证码）
  const verifySession = async (verifyCode: string) => {
    try {
      const session = verifyingSession.value;

      if (!session) {
        throw new Error('没有待验证的会话')
      }

      isLoading.value = true

      const verifyResult = await apiClient.userApi.addSessionsVerification(session.id!, {
        verifyCode,
      })

      // 验证成功后，获取完整的session信息
      // 注意：这里需要从verifyResult中提取token，根据实际API响应调整
      if (verifyResult.success == 'true') {

        const successResult = verifyResult as SirloinSessionVerifySuccessResult;

        // 这里需要根据实际API响应获取token
        // 如果API返回token，从响应中获取；否则可能需要从headers或其他地方获取
        const authToken = successResult.token!;

        saveAuthToken(authToken, successResult.session, successResult.user)
        verifyingSession.value = null
      }

      return verifyResult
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

    // 计算属性
    isAuthenticated,
    needsVerification,

    // 方法
    createSession,
    verifySession,
    logout,
    clearVerifyingSession,
    checkTokenExpiry,
    initAuth,
  }
})
