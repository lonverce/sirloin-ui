<script setup lang="ts">
import { ref, watch } from 'vue'
import { adminApiClient } from '@/api/adminApiClient'
import type { SirloinSessionDto } from '@/api/generated/adminApi'
import ErrorAlert from '@/components/ErrorAlert.vue'

const open = defineModel<boolean>({ required: true })
const session = ref<SirloinSessionDto | null>(null)
const error = ref<unknown>(null)
const loading = ref(false)
const revision = ref(0)

watch([open, revision], async ([visible], _, onCleanup) => {
  if (!visible) return

  const controller = new AbortController()
  const { signal } = controller
  onCleanup(() => controller.abort())
  session.value = null
  error.value = null
  loading.value = true
  try {
    const result = await adminApiClient.adminApi.getMySession({ signal })
    if (signal.aborted) return
    if (result?.role !== 'Admin') throw new Error('未能确认管理员会话，请重新登录。')
    session.value = result
  } catch (cause) {
    if (!signal.aborted) error.value = cause
  } finally {
    if (!signal.aborted) loading.value = false
  }
})
</script>

<template>
  <v-dialog v-model="open" max-width="400" aria-label="当前会话">
    <v-card rounded="lg" title="当前会话">
      <v-card-text>
        <v-progress-linear
          v-if="loading"
          indeterminate
          color="primary"
          aria-label="正在读取当前会话"
        />
        <template v-else-if="session">
          <p>角色：管理员（{{ session.role }}）</p>
          <p>
            到期时间：{{
              session.expirationTime ? new Date(session.expirationTime).toLocaleString() : '未提供'
            }}
          </p>
        </template>
        <ErrorAlert :error="error" />
      </v-card-text>
      <v-card-actions>
        <v-spacer />
        <v-btn v-if="error" color="primary" @click="revision++">重试</v-btn>
        <v-btn @click="open = false">关闭</v-btn>
      </v-card-actions>
    </v-card>
  </v-dialog>
</template>
