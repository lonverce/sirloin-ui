<template>
  <div class="d-flex flex-column" :style="{ height: '100vh' }">
    <v-toolbar class="px-2" flat>
      <template v-slot:prepend>
        <slot name="prepend"></slot>
      </template>
      <v-toolbar-title v-if="props.pageTitle">{{ props.pageTitle }}</v-toolbar-title>
      <template v-slot:append>
        <slot name="append"></slot>
      </template>
    </v-toolbar>
    <div class="d-flex flex-column flex-grow-1 overflow-y-auto">
      <div class="ma-4">
        <!-- 错误提示 -->
        <v-alert v-if="errorMessage" type="error" variant="tonal" class="mb-4" closable>
          <div>
            <div>{{ errorMessage.message }}</div>
            <div v-if="errorMessage.code" class="text-caption">
              错误码: <code>{{ errorMessage.code }}</code>
            </div>
          </div>
        </v-alert>
        <slot></slot>
      </div>
    </div>
    <div>
      <slot name="footer"></slot>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, defineProps } from 'vue'

import { BusinessError } from '@/api/apiClient'

interface ErrorMessage {
  message: string
  code?: string
}

const props = defineProps<{
  pageTitle?: string
  error?: unknown
}>()

const errorMessage = computed<ErrorMessage | undefined>(() => {
  if (!props.error) {
    return undefined
  }
  if (props.error instanceof BusinessError) {
    return {
      message: props.error.message,
      code: props.error.code,
    };
  }
  if (props.error instanceof Error) {
    return {
      message: props.error.message,
    }
  }

  return {
    message: String(props.error)
  }
})

</script>
