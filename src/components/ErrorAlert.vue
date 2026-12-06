<template>
  <v-alert v-if="errorMessage" type="error" variant="tonal" class="mb-4" closable>
    <div>
      <div>{{ errorMessage.message }}</div>
      <div v-if="errorMessage.code" class="text-caption">
        错误码: <code>{{ errorMessage.code }}</code>
      </div>
    </div>
  </v-alert>
</template>
<script setup lang="ts">
import { BusinessError } from '@/api/authentication';
import { computed } from 'vue';

const props = defineProps<{
  error: unknown
}>()

interface ErrorMessage {
  message: string
  code?: string
}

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