<script setup lang="ts">
import { computed, nextTick, onMounted, onUnmounted, ref } from 'vue'
import { adminApiClient } from '@/api/adminApiClient'
import { ApiRequestError } from '@/api/authentication'
import type { SirloinAccountDto, SirloinAdminUserDetailDto } from '@/api/generated/adminApi'
import DrawerView from '@/components/DrawerView.vue'
import AccountStatus from './AccountStatus.vue'

defineOptions({ inheritAttrs: false })

const props = defineProps<{ userId: string }>()
const emit = defineEmits<{
  dismiss: []
  accountUpdated: [userId: string, account: SirloinAccountDto | null]
}>()
const api = adminApiClient.adminApi
const controller = new AbortController()
const closeButton = ref<{ $el: HTMLElement } | null>(null)
const statusButton = ref<{ $el: HTMLElement } | null>(null)
const user = ref<SirloinAdminUserDetailDto | null>(null)
const loading = ref(true)
const refreshing = ref(false)
const saving = ref(false)
const confirmOpen = ref(false)
const error = ref<unknown>(null)
const accountId = computed(() => (user.value?.account ? user.value.sirloinAccountId : undefined))
const action = computed(() => (user.value?.account?.disabled ? '启用' : '停用'))
const actionColor = computed(() => (action.value === '停用' ? 'error' : 'primary'))
const lastLogin = computed(() =>
  user.value?.lastLoginTime ? new Date(user.value.lastLoginTime).toLocaleString() : '从未登录',
)

async function loadUser() {
  loading.value = true
  error.value = null
  try {
    const result = await api.getUsersById(encodeURIComponent(props.userId), {
      signal: controller.signal,
    })
    if (controller.signal.aborted) return
    if (!result) throw new ApiRequestError(404, '此用户不存在或已被移除。')
    user.value = result
  } catch (cause) {
    if (!controller.signal.aborted) error.value = cause
  } finally {
    loading.value = false
  }
}

function updateAccount(account: SirloinAccountDto | null) {
  if (!user.value || controller.signal.aborted) return
  user.value = { ...user.value, account }
  emit('accountUpdated', props.userId, account)
  if (!account) void nextTick(() => closeButton.value?.$el.focus())
}

async function refreshAccount() {
  if (!accountId.value || refreshing.value || saving.value) return
  refreshing.value = true
  error.value = null
  try {
    const account = await api.getAccountsById(accountId.value, { signal: controller.signal })
    updateAccount(account || null)
  } catch (cause) {
    if (cause instanceof ApiRequestError && cause.status === 404) updateAccount(null)
    else if (!controller.signal.aborted) error.value = cause
  } finally {
    refreshing.value = false
  }
}

async function changeAccountStatus() {
  if (!accountId.value || saving.value || refreshing.value || !confirmOpen.value) return
  saving.value = true
  error.value = null
  try {
    const change = user.value?.account?.disabled ? api.addAccountsEnable : api.addAccountsDisable
    const result = await change(accountId.value, { signal: controller.signal })
    if (typeof result?.disabled !== 'boolean')
      throw new Error('服务器未返回账户状态，请刷新后重试。')
    updateAccount(result)
  } catch (cause) {
    if (!controller.signal.aborted) error.value = cause
  } finally {
    saving.value = false
    confirmOpen.value = false
  }
}

function dismiss() {
  if (confirmOpen.value) return
  emit('dismiss')
}

onMounted(() => {
  closeButton.value?.$el.focus()
  void loadUser()
})

onUnmounted(() => controller.abort())
</script>

<template>
  <DrawerView page-title="用户详情" :error="error" @keydown.esc.stop="dismiss">
    <template #prepend>
      <v-btn ref="closeButton" icon="mdi-arrow-left" aria-label="返回用户列表" @click="dismiss" />
    </template>

    <v-progress-linear v-if="loading" indeterminate color="primary" aria-label="正在读取用户详情" />

    <v-btn v-else-if="!user" variant="tonal" color="primary" @click="loadUser">重试</v-btn>

    <div v-else class="d-flex flex-column ga-4">
      <v-card rounded="lg" variant="outlined">
        <v-card-title class="text-primary text-wrap">{{
          user.displayName || '未填写昵称'
        }}</v-card-title>
        <v-card-text>
          <dl class="details">
            <dt>中智员工账号</dt>
            <dd>{{ user.staffAccount || '未填写' }}</dd>
            <dt>最近登录</dt>
            <dd>{{ lastLogin }}</dd>
          </dl>
        </v-card-text>
      </v-card>

      <v-card rounded="lg" variant="outlined">
        <div class="d-flex align-center justify-space-between flex-wrap px-4 pt-3 ga-2">
          <h2 class="text-subtitle-1 font-weight-medium">登录账户</h2>
          <AccountStatus :account="user.account" />
        </div>
        <v-card-text v-if="user.account">
          <dl class="details">
            <dt>账户名</dt>
            <dd>{{ user.account.name || '未填写' }}</dd>
            <dt>邮箱</dt>
            <dd>{{ user.account.emailAddress || '未填写' }}</dd>
          </dl>
          <v-btn
            v-if="accountId"
            class="mt-4"
            color="primary"
            variant="text"
            prepend-icon="mdi-refresh"
            :loading="refreshing"
            :disabled="saving"
            @click="refreshAccount"
          >
            刷新账户状态
          </v-btn>
        </v-card-text>
        <v-card-text v-else>该用户当前未关联登录账户。</v-card-text>
      </v-card>
    </div>

    <template v-if="accountId" #footer>
      <div class="d-flex justify-end border-t pa-4">
        <v-btn ref="statusButton" :color="actionColor" :disabled="refreshing" :loading="saving">
          {{ action }}账户
        </v-btn>
      </div>
    </template>
  </DrawerView>

  <v-dialog
    v-model="confirmOpen"
    max-width="400"
    :persistent="saving"
    :activator="statusButton?.$el"
    aria-label="确认账户操作"
  >
    <v-card rounded="lg">
      <v-card-title>{{ action }}账户</v-card-title>
      <v-card-text class="account-confirmation">
        <p class="mb-2">确认{{ action }}账户「{{ user?.account?.name || user?.displayName }}」？</p>
        <p v-if="action === '停用'">停用后无法再登录，已签发的登录令牌在原有效期内仍可使用。</p>
        <p v-else>启用后，此账户可以重新通过邮箱验证码登录。</p>
      </v-card-text>
      <v-card-actions>
        <v-spacer />
        <v-btn :disabled="saving" @click="confirmOpen = false">取消</v-btn>
        <v-btn :color="actionColor" :loading="saving" @click="changeAccountStatus"
          >确认{{ action }}</v-btn
        >
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>

<style scoped>
.details {
  display: grid;
  gap: 4px;
  overflow-wrap: anywhere;
}

.details dt {
  color: rgba(var(--v-theme-on-surface), var(--v-medium-emphasis-opacity));
}

.details dd + dt {
  margin-top: 8px;
}

.account-confirmation {
  overflow-wrap: anywhere;
}
</style>
