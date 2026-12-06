import { computed, readonly, ref } from 'vue'
import type { AxiosInstance } from 'axios'
import { handleApiErrors } from '@/api/authentication'
import type {
  SirloinSessionDto,
  SirloinSessionVerifyFailedResult,
  SirloinSessionVerifySuccessResult,
  SirloinUserDto,
  SirloinVerifyingSessionDto,
} from '@/api/generated/userApi'

export interface SessionAuthData {
  token: string
  session: SirloinSessionDto
  user: SirloinUserDto | null
}

interface SessionApi {
  createSessions: (
    body: { emailAddress: string },
    options: { secure: false },
  ) => Promise<SirloinVerifyingSessionDto>
  addSessionsVerification: (
    id: string,
    body: { verifyCode: string },
    options: { secure: false },
  ) => Promise<SirloinSessionVerifyFailedResult | SirloinSessionVerifySuccessResult>
}

export function readCachedAuth<T>(key: string): T | null {
  try {
    return JSON.parse(localStorage.getItem(key) || 'null') as T | null
  } catch {
    return null
  }
}

export function createSessionAuth(
  role: 'User' | 'Admin',
  client: { instance: AxiosInstance; setSecurityData: (token: string | null) => void },
  api: SessionApi,
  cached: SessionAuthData | null,
  saveCachedAuth: (data: SessionAuthData) => void,
  clearCachedAuth: (expectedToken: string) => void,
) {
  const auth = ref(cached?.token && cached.session?.role === role ? cached : null)
  const verifyingSession = ref<SirloinVerifyingSessionDto | null>(null)
  const isLoading = ref(false)
  const isAuthenticated = computed(() => !!auth.value)
  const session = computed(() => auth.value?.session ?? null)
  const currentUser = computed(() => auth.value?.user ?? null)
  const token = computed(() => auth.value?.token ?? null)
  let expiryTimer: number | undefined
  let onInvalidated: (() => void) | undefined
  let verificationAttempt = 0

  function clearVerifyingSession() {
    verificationAttempt++
    verifyingSession.value = null
    isLoading.value = false
  }

  function logout() {
    const previousToken = token.value
    window.clearTimeout(expiryTimer)
    auth.value = null
    client.setSecurityData(null)
    if (previousToken) clearCachedAuth(previousToken)
    clearVerifyingSession()
  }

  function invalidate() {
    logout()
    onInvalidated?.()
  }

  function initAuth() {
    window.clearTimeout(expiryTimer)
    if (!auth.value) return false

    const deadline = Date.parse(auth.value.session.expirationTime ?? '')
    const remaining = deadline - Date.now()
    if (!Number.isFinite(remaining) || remaining <= 0) {
      invalidate()
      return false
    }

    client.setSecurityData(auth.value.token)
    expiryTimer = window.setTimeout(initAuth, Math.min(remaining, 2_147_483_647))
    return true
  }

  handleApiErrors(client.instance, (authorization) => {
    if (token.value && authorization === `Bearer ${token.value}`) invalidate()
  })

  async function createSession(emailAddress: string) {
    const attempt = ++verificationAttempt
    isLoading.value = true
    try {
      const result = await api.createSessions({ emailAddress }, { secure: false })
      if (attempt !== verificationAttempt) return
      if (!result?.id) throw new Error('服务器未返回验证码会话，请重新发送。')
      verifyingSession.value = result
      return result
    } catch (error) {
      if (attempt === verificationAttempt) throw error
    } finally {
      if (attempt === verificationAttempt) isLoading.value = false
    }
  }

  async function verifySession(verifyCode: string) {
    const pending = verifyingSession.value
    if (!pending?.id) throw new Error('请先申请验证码。')
    const attempt = ++verificationAttempt
    isLoading.value = true
    try {
      const result = await api.addSessionsVerification(
        pending.id,
        { verifyCode },
        { secure: false },
      )
      if (attempt !== verificationAttempt) return

      if (result?.success === 'true' && 'token' in result) {
        const expiresAt = result.session?.expirationTime ?? result.expiresAt
        if (
          !result.token?.trim() ||
          result.session?.role !== role ||
          !(Date.parse(expiresAt ?? '') > Date.now())
        ) {
          throw new Error('登录会话无效，请返回后重新申请验证码。')
        }

        auth.value = {
          token: result.token,
          session: { ...result.session, expirationTime: expiresAt },
          user: result.user ?? null,
        }
        saveCachedAuth(auth.value)
        initAuth()
        clearVerifyingSession()
        return { success: true } as const
      }
      if (result?.success === 'false') {
        if (result.expiresAt) {
          verifyingSession.value = { ...pending, expirationTime: result.expiresAt }
        }
        return {
          success: false,
          allowRetryCount: 'allowRetryCount' in result ? (result.allowRetryCount ?? 0) : 0,
        } as const
      }
      throw new Error('服务器返回了无法识别的验证结果，请重试。')
    } catch (error) {
      if (attempt === verificationAttempt) throw error
    } finally {
      if (attempt === verificationAttempt) isLoading.value = false
    }
  }

  if (cached?.token && !auth.value) clearCachedAuth(cached.token)
  initAuth()

  return {
    token,
    session,
    currentUser,
    isAuthenticated,
    verifyingSession: readonly(verifyingSession),
    isLoading: readonly(isLoading),
    clearVerifyingSession,
    createSession,
    verifySession,
    logout,
    initAuth,
    setInvalidationHandler(handler: () => void) {
      onInvalidated = handler
    },
  }
}
