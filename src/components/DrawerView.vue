<template>
  <div class="d-flex flex-column" :style="{ height: '100vh' }">
    <v-toolbar class="px-2" flat>
      <template v-slot:prepend>
        <slot name="prepend"></slot>
      </template>
      <v-toolbar-title align="center" v-if="props.pageTitle">{{ props.pageTitle }}</v-toolbar-title>
      <template v-slot:append>
        <slot name="append"></slot>
      </template>
    </v-toolbar>
    <div class="d-flex flex-column flex-grow-1 overflow-y-auto">
      <div class="ma-4">
        <!-- 错误提示 -->
        <v-alert v-if="errorMessage" type="error" variant="tonal" class="mb-4" closable>
          {{ errorMessage }}
        </v-alert>
        <slot></slot>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, defineProps } from 'vue'

import { BusinessError } from '@/api/apiClient'

const props = defineProps<{
  pageTitle?: string
  error?: unknown
}>()

const errorMessage = computed(() => {
  if (!props.error) {
    return ''
  }
  if (props.error instanceof BusinessError) {
    if (props.error.code) {
      return `${props.error.message}(${props.error.code})`
    }
    return props.error.message
  }
  if (props.error instanceof Error) {
    return props.error.message
  }

  return String(props.error)
})

</script>
