<template>
  <v-container class="login-container" fluid>
    <v-row align="center" justify="center" class="fill-height">
      <v-col cols="12" sm="10" md="8" lg="6" xl="5">
        <v-card class="login-card elevation-8" rounded="lg">
          <v-card-title class="text-center pa-8">
            <div class="login-header">
              <v-icon size="48" color="primary" class="mb-4">mdi-account-circle</v-icon>
              <h1 class="text-h3 font-weight-bold text-primary mb-2">
                {{ needsVerification ? '验证邮箱' : '用户登录' }}
              </h1>
              <p class="text-body-1 text-medium-emphasis">
                {{ needsVerification ? '请输入您收到的验证码' : '欢迎使用 Sirloin 系统' }}
              </p>
            </div>
          </v-card-title>

          <v-card-text class="pa-8">
            <!-- 错误提示 -->
            <v-alert v-if="errorMessage" type="error" variant="tonal" class="mb-6" closable>
              {{ errorMessage }}
            </v-alert>

            <!-- 第一步：输入邮箱 -->
            <div v-if="!needsVerification">

              <v-form ref="emailForm" @submit.prevent="handleSendCode" class="email-form">
                <v-text-field v-model="emailAddress" label="邮箱地址" type="email" variant="outlined" :rules="emailRules"
                  :disabled="authStore.isLoading" prepend-inner-icon="mdi-email" class="mb-6" size="large" required
                  placeholder="请输入您的邮箱地址" />

                <v-btn type="submit" color="primary" size="x-large" block :loading="authStore.isLoading"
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

              <v-form ref="verifyForm" @submit.prevent="handleVerifyCode" class="verify-form">
                <v-text-field v-model="verifyCode" label="验证码" variant="outlined" :rules="verifyCodeRules"
                  :disabled="authStore.isLoading" prepend-inner-icon="mdi-shield-key"
                  class="mb-6 verification-code-input" maxlength="6" size="large" required placeholder="请输入6位验证码" />

                <v-row class="mb-4">
                  <v-col cols="5">
                    <v-btn color="secondary" size="x-large" block variant="outlined" :disabled="authStore.isLoading"
                      @click="handleBackToEmail" class="text-none">
                      <v-icon left>mdi-arrow-left</v-icon>
                      返回
                    </v-btn>
                  </v-col>
                  <v-col cols="7">
                    <v-btn type="submit" color="primary" size="x-large" block :loading="authStore.isLoading"
                      :disabled="!verifyCodeRules.every(r => r(verifyCode) === true)" class="text-none font-weight-medium"
                      elevation="2">
                      <v-icon left>mdi-check</v-icon>
                      验证登录
                    </v-btn>
                  </v-col>
                </v-row>
              </v-form>

              <!-- 重新发送验证码 -->
              <div class="text-center">
                <v-btn variant="text" color="primary" size="default" :disabled="authStore.isLoading || countdown > 0"
                  @click="handleSendCode" class="text-none">
                  <v-icon left size="small">mdi-refresh</v-icon>
                  {{ countdown > 0 ? `${countdown}s 后可重新发送` : '重新发送验证码' }}
                </v-btn>
              </div>

              <!-- 过期时间提示 -->
              <div v-if="verifyingSession?.expirationTime" class="text-center mt-3">
                <v-chip size="small" variant="outlined" color="warning" prepend-icon="mdi-clock-outline">
                  验证码将在 {{ formatExpirationTime }} 过期
                </v-chip>
              </div>
            </div>
          </v-card-text>

          <!-- 底部信息 -->
          <v-card-actions class="pa-6 pt-0">
            <v-spacer></v-spacer>
            <div class="text-center">
              <p class="text-body-2 text-medium-emphasis">
                Powered by <strong>Sirloin System</strong>
              </p>
            </div>
            <v-spacer></v-spacer>
          </v-card-actions>
        </v-card>
      </v-col>
    </v-row>
  </v-container>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'
import { BusinessError } from '@/api/apiClient'
import type { SirloinSessionVerifyFailedResult } from '@/api/generated/userApi'

const router = useRouter()
const authStore = useAuthStore()

// 表单数据
const emailAddress = ref('')
const verifyCode = ref('')
const countdown = ref(0)
const errorMessage = ref('')

// 表单引用
const emailForm = ref()
const verifyForm = ref()

// 计算属性
const needsVerification = computed(() => authStore.needsVerification)
const verifyingSession = computed(() => authStore.verifyingSession)

// 邮箱验证规则
const emailRules = [
  (v: string) => !!v || '请输入邮箱地址',
  (v: string) => /.+@.+\..+/.test(v) || '请输入有效的邮箱地址',
]

// 验证码验证规则
const verifyCodeRules = [
  (v: string) => !!v || '请输入验证码',
  (v: string) => !!v.match(/\d{6}/) || '验证码为6位数字',
]

// 邮箱格式验证
const isEmailValid = computed(() => {
  return emailAddress.value && /.+@.+\..+/.test(emailAddress.value)
})

// 格式化过期时间
const formatExpirationTime = computed(() => {
  if (!verifyingSession.value?.expirationTime) return ''

  const expTime = new Date(verifyingSession.value.expirationTime)
  const now = new Date()
  const diff = Math.floor((expTime.getTime() - now.getTime()) / 1000 / 60)

  return diff > 0 ? `${diff} 分钟` : '已过期'
})

// 倒计时定时器
let countdownTimer: number | null = null

// 开始倒计时
const startCountdown = (seconds: number = 60) => {
  countdown.value = seconds
  countdownTimer = setInterval(() => {
    countdown.value--
    if (countdown.value <= 0) {
      clearCountdown()
    }
  }, 1000)
}

// 清除倒计时
const clearCountdown = () => {
  if (countdownTimer) {
    clearInterval(countdownTimer)
    countdownTimer = null
  }
  countdown.value = 0
}

// 发送验证码
const handleSendCode = async () => {
  if (!emailForm.value) return

  const { valid } = await emailForm.value.validate()
  if (!valid) return

  errorMessage.value = ''
  try {
    await authStore.createSession(emailAddress.value)
  } catch (error) {
    if(error instanceof BusinessError){
      errorMessage.value = error.errorMessage
    }
    else if(error instanceof Error){
      errorMessage.value = error.message
    }
    else{
      errorMessage.value = '请求异常'
    }
  }

  startCountdown()
}

// 验证验证码
const handleVerifyCode = async () => {
  if (!verifyForm.value) return

  const { valid } = await verifyForm.value.validate()
  if (!valid) return

  errorMessage.value = ''
  try {
    const result = await authStore.verifySession(verifyCode.value)
    if (result.success == 'true') {
      // 登录成功，跳转到首页
      router.push('/')
    }
    else if(result.success == 'false'){
      const failedResult = result as SirloinSessionVerifyFailedResult
      if(failedResult.allowRetryCount! > 0){
        errorMessage.value = `验证码错误，剩余可重试次数：${failedResult.allowRetryCount}`
      }
      else{
        handleBackToEmail()
      }
    }
    else{
      errorMessage.value = `无法识别的响应结果, success=${result.success}`
    }
  } catch (error) {
    if(error instanceof BusinessError){
      errorMessage.value = error.errorMessage
    }
    else if(error instanceof Error){
      errorMessage.value = error.message
    }
    else{
      errorMessage.value = '请求异常'
    }
  }
}

// 返回邮箱输入
const handleBackToEmail = () => {
  verifyCode.value = ''
  authStore.clearVerifyingSession()
}

// 组件挂载时检查登录状态
onMounted(() => {
  // 如果已经登录，直接跳转到首页
  if (authStore.isAuthenticated) {
    router.push('/')
    return
  }
})

// 组件卸载时清理定时器
onUnmounted(() => {
  clearCountdown()
})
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

.verification-code-input :deep(.v-input__control) {
  text-align: center;
}

.verification-code-input :deep(.v-field__input) {
  text-align: center;
  letter-spacing: 4px;
  font-size: 1.2em;
  font-weight: 600;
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
}
</style>
