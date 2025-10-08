<template>
  <v-select :items="baseItems"
    :model-value="selectedItemId"
    hide-details
    @update:model-value="updateModelValue"
    :max-width="150"
    density="compact">
  </v-select>
</template>

<script setup lang="ts">
import { computed, defineProps, ref, defineEmits, watch } from 'vue'
import type { SirloinBaseItemDto } from '@/api/generated/userApi'

const props = defineProps<{
  modelValue: string | undefined
  items: SirloinBaseItemDto[]
}>()

const emit = defineEmits<{
  (e: 'update:modelValue', value: string | undefined): void
}>()

const baseItems = computed(() => {
  return props.items.map(item => ({
    title: item.name!,
    value: item.id!,
    props:{
      subtitle: `${item.from}-${item.to}`
    }
  }))
})

const selectedItemId = ref(props.modelValue)

function updateModelValue(value: string) {
  selectedItemId.value = value
  emit('update:modelValue', value)
}

watch(() => props.modelValue, (newVal) => {
  selectedItemId.value = newVal
})
</script>
