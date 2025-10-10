<template>
  <div v-if="props.modelValue">
    <div class="text-no-wrap text-truncated">{{ props.modelValue.name }}</div>
    <div class="text-no-wrap text-truncated text-caption text-disabled">
      {{ props.modelValue.from }}-{{ props.modelValue.to }}
    </div>
  </div>
</template>

<script lang="ts" setup>
import { defineProps } from 'vue'
import type { SirloinBaseItemDto } from '@/api/generated/userApi'

const props = defineProps<{
  modelValue?: SirloinBaseItemDto
}>()

</script>
