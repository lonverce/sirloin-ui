<template>
  <v-container class="login-container" fluid>
    <v-row align="center" justify="center" class="fill-height">
      <v-col cols="12" sm="10" md="8" lg="6" xl="5">
        <v-card class="login-card elevation-8" rounded="lg">
          <v-card-title class="text-center pa-8">
            <div class="login-header">
              <v-icon size="48" color="primary" class="mb-4">mdi-account-circle</v-icon>
              <h1 class="text-h3 font-weight-bold text-primary mb-2">
                {{ heading }}
              </h1>
              <p v-if="!entryDestination" class="text-body-1 text-medium-emphasis">
                {{ needsVerification ? (isAdmin ? '请输入管理员邮箱收到的验证码' : '请输入您收到的验证码') : `欢迎使用${appName}` }}
              </p>
            </div>
          </v-card-title>

          <v-card-text class="pa-8">
            <!-- 错误提示 -->
            <v-alert v-if="errorMessage" type="error" variant="tonal" class="mb-6" role="alert">
              {{ errorMessage }}
            </v-alert>

            <div v-if="entryDestination">
              <v-progress-linear v-if="isEntering" color="primary" indeterminate aria-label="正在加载登录后的页面" />
              <v-btn v-else color="primary" block @click="retryEntry">重试进入{{ entryLabel }}</v-btn>
            </div>

            <!-- 第一步：输入邮箱 -->
            <div v-else-if="!needsVerification">

              <v-form @submit.prevent="sendCode" class="email-form">
                <v-text-field v-model="emailAddress" label="邮箱地址" type="email" variant="outlined" :rules="emailRules"
                  :disabled="auth.isLoading" prepend-inner-icon="mdi-email" size="large" required autocomplete="email"
                  placeholder="请输入您的邮箱地址" />

                <v-checkbox
                  v-model="isAdmin"
                  label="管理员入口"
                  density="compact"
                  hide-details
                  :disabled="auth.isLoading"
                  class="mb-4"
                />

                <v-btn type="submit" color="primary" size="x-large" block :loading="auth.isLoading"
                  :disabled="!emailAddress || !isEmailValid" class="text-none font-weight-medium" elevation="2">
                  <v-icon left>mdi-send</v-icon>
                  发送验证码
                </v-btn>
              </v-form>
            </div>

            <!-- 第二步：验证码验证 -->
            <div v-else>
              <div class="verification-info mb-6">
                <v-alert type="info" variant="tonal" icon="mdi-email-check" class="mb-4">
                  <div>
                    <strong>验证码已发送至：</strong>{{ emailAddress }}
                  </div>
                  <div class="text-body-2 mt-1">
                    请查收邮件并在下方输入6位验证码
                  </div>
                </v-alert>
              </div>

              <v-form @submit.prevent="handleVerifyCode" class="verify-form">
                <v-otp-input v-model="verifyCode" label="验证码" autofocus
                  :disabled="isVerifying || auth.isLoading" class="mb-6" autocomplete="one-time-code" />

                <v-row class="mb-4">
                  <v-col cols="5">
                    <v-btn color="secondary" size="x-large" block variant="outlined" :disabled="isVerifying || auth.isLoading"
                      @click="handleBackToEmail" class="text-none">
                      <v-icon left>mdi-arrow-left</v-icon>
                      返回
                    </v-btn>
                  </v-col>
                  <v-col cols="7">
                    <v-btn type="submit" color="primary" size="x-large" block :loading="isVerifying"
                      :disabled="!canVerify || auth.isLoading"
                      class="text-none font-weight-medium" elevation="2">
                      <v-icon left>mdi-check</v-icon>
                      验证登录
                    </v-btn>
                  </v-col>
                </v-row>
              </v-form>

              <!-- 重新发送验证码 -->
              <div class="text-center">
                <v-btn variant="text" color="primary" size="default" :disabled="isVerifying || auth.isLoading || countdown > 0"
                  @click="sendCode" class="text-none">
                  <v-icon left size="small">mdi-refresh</v-icon>
                  {{ countdown > 0 ? `${countdown}s 后可重新发送` : '重新发送验证码' }}
                </v-btn>
              </div>

              <!-- 过期时间提示 -->
              <div v-if="verifyingSession?.expirationTime" class="text-center mt-3">
                <v-chip size="small" variant="outlined" color="warning" prepend-icon="mdi-clock-outline">
                  {{ pendingExpired ? '验证码已过期，请重新发送' : `验证码有效至 ${expirationLabel}` }}
                </v-chip>
              </div>
            </div>
          </v-card-text>

          <!-- 底部信息 -->
          <v-card-actions class="pa-6 pt-0">
            <v-spacer></v-spacer>
            <SiteClaims />
            <v-spacer></v-spacer>
          </v-card-actions>
        </v-card>
      </v-col>
    </v-row>
  </v-container>
</template>

<script setup lang="ts">
import { ref, shallowRef, computed, onUnmounted, watch } from 'vue'
import { useRoute, useRouter, type RouteLocationRaw } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { useAdminAuthStore } from '@/stores/adminAuth'
import { signInDestination } from '@/router'
import { ApiRequestError, BusinessError } from '@/api/authentication'
import SiteClaims from '@/components/SiteClaims.vue'

const appName = import.meta.env.VITE_APP_NAME || 'Sirloin'
const router = useRouter()
const route = useRoute()
const userAuth = useAuthStore()
const adminAuth = useAdminAuthStore()
const isAdmin = ref(route.query.entry === 'admin')
const auth = computed(() => isAdmin.value ? adminAuth : userAuth)
const verifyingSession = computed(() => auth.value.verifyingSession)
const isVerifying = ref(false)
const isEntering = ref(false)
const entryDestination = shallowRef<RouteLocationRaw | null>(null)
const needsVerification = computed(() => isVerifying.value || !!verifyingSession.value)
const entryLabel = computed(() => isAdmin.value ? '管理端' : '用户端')
const heading = computed(() => {
  if (entryDestination.value) return isEntering.value ? `正在进入${entryLabel.value}` : '验证码已验证'
  if (needsVerification.value) return '验证邮箱'
  return isAdmin.value ? '管理员登录' : '用户登录'
})
const emailAddress = ref('')
const verifyCode = ref('')
const errorMessage = ref('')
const resendAt = ref(0)
const now = ref(Date.now())
let clock: number | undefined

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const emailRules = [
  (value: string) => !!value.trim() || '请输入邮箱地址',
  (value: string) => emailPattern.test(value.trim()) || '请输入有效的邮箱地址',
  (value: string) => value.trim().length <= 256 || '邮箱地址最多 256 个字符',
]
const isEmailValid = computed(() => emailRules.every((rule) => rule(emailAddress.value) === true))
const expiresAt = computed(() => Date.parse(verifyingSession.value?.expirationTime ?? ''))
const pendingExpired = computed(() => expiresAt.value <= now.value)
const expirationLabel = computed(() => Number.isFinite(expiresAt.value)
  ? new Date(expiresAt.value).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
  : '')
const countdown = computed(() => pendingExpired.value
  ? 0
  : Math.max(0, Math.ceil((resendAt.value - now.value) / 1000)))
const canVerify = computed(() => !pendingExpired.value && /^\d{6}$/.test(verifyCode.value))

function startClock() {
  now.value = Date.now()
  resendAt.value = now.value + 60_000
  if (clock === undefined) clock = window.setInterval(() => { now.value = Date.now() }, 1000)
}

function handleBackToEmail() {
  auth.value.clearVerifyingSession()
  verifyCode.value = ''
  errorMessage.value = ''
  resendAt.value = 0
  window.clearInterval(clock)
  clock = undefined
}

watch(() => route.query.entry, (entry) => {
  if (route.name !== 'login') return
  entryDestination.value = null
  handleBackToEmail()
  isAdmin.value = entry === 'admin'
})
watch(isAdmin, () => {
  userAuth.clearVerifyingSession()
  adminAuth.clearVerifyingSession()
  verifyCode.value = ''
  errorMessage.value = ''
})
onUnmounted(handleBackToEmail)

async function sendCode() {
  if (!isEmailValid.value || auth.value.isLoading || isVerifying.value || entryDestination.value) return

  errorMessage.value = ''
  const selectedAuth = auth.value
  try {
    const pending = await selectedAuth.createSession(emailAddress.value.trim())
    if (auth.value !== selectedAuth || !pending) return
    verifyCode.value = ''
    startClock()
  } catch (error) {
    errorMessage.value = error instanceof Error ? error.message : '发送失败，请重试。'
  }
}

const endedSessionCodes = new Set([
  'SE:InvalidSession',
  'SE:SessionExpired',
  'SE:VerifyExpired',
  'SE:SessionWrongStatus',
  'SE:MaxRetryCountExceeded',
])

async function handleVerifyCode() {
  if (!canVerify.value || auth.value.isLoading || isVerifying.value || entryDestination.value) return

  errorMessage.value = ''
  isVerifying.value = true
  const selectedAuth = auth.value
  const scope = isAdmin.value ? 'admin' : 'user'
  try {
    const result = await selectedAuth.verifySession(verifyCode.value)
    if (!result || auth.value !== selectedAuth) return
    if (result.success) {
      const destination = signInDestination(scope, route.query.redirect)
      entryDestination.value = destination
      await enterSite(destination)
      return
    }
    now.value = Date.now()
    if (pendingExpired.value || result.allowRetryCount <= 0) {
      handleBackToEmail()
      errorMessage.value = '验证码已过期或尝试次数已用完，请重新发送验证码。'
    } else {
      errorMessage.value = `验证码错误，还可以尝试 ${result.allowRetryCount} 次。`
    }
  } catch (error) {
    const ended = (error instanceof BusinessError && endedSessionCodes.has(error.code)) ||
      (error instanceof ApiRequestError && error.status === 404)
    if (ended) handleBackToEmail()
    const message = error instanceof Error ? error.message : '验证失败，请重试。'
    errorMessage.value = ended ? `${message} 请重新发送验证码。` : message
  } finally {
    isVerifying.value = false
  }
}

async function enterSite(destination: RouteLocationRaw) {
  isEntering.value = true
  try {
    const failure = await router.replace(destination)
    if (failure && entryDestination.value === destination) {
      errorMessage.value = '页面加载失败，请重试。'
    }
  } catch {
    if (entryDestination.value === destination) errorMessage.value = '页面加载失败，请重试。'
  } finally {
    isEntering.value = false
  }
}

function retryEntry() {
  if (!entryDestination.value || isEntering.value) return
  // 重新载入页面会重新请求导航失败时未能加载的模块。
  window.location.replace(router.resolve(entryDestination.value).href)
}
</script>

<style scoped>
.login-container {
  min-height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  padding: 20px;
}

.fill-height {
  min-height: 100vh;
}

.login-card {
  max-width: 600px !important;
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.2);
  margin: 0 auto;
}

.login-header {
  width: 100%;
}

.email-form .v-text-field {
  margin-bottom: 16px;
}

.verify-form .v-text-field {
  margin-bottom: 16px;
}

.text-h3 {
  color: rgb(var(--v-theme-primary));
}

.v-btn.v-btn--size-x-large {
  height: 56px;
  font-size: 1rem;
}

.verification-info {
  border-radius: 8px;
  overflow-wrap: anywhere;
}

/* 响应式调整 */
@media (min-width: 1440px) {
  .login-card {
    max-width: 700px !important;
  }

  .text-h3 {
    font-size: 2.2rem !important;
  }
}

@media (min-width: 1200px) {
  .login-card {
    max-width: 650px !important;
  }
}

@media (max-width: 960px) {
  .login-container {
    padding: 10px;
  }

  .text-h3 {
    font-size: 1.8rem !important;
  }
}

@media (max-width: 600px) {
  .pa-8 {
    padding: 24px !important;
  }

  .text-h3 {
    font-size: 1.6rem !important;
  }

  .v-btn.v-btn--size-x-large {
    height: 48px;
  }

  .verify-form :deep(.v-otp-input__content) {
    width: 100%;
    min-width: 0;
    gap: 4px;
    padding-inline: 0;
  }
}
</style>
