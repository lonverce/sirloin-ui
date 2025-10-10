<template>
  <template
    v-for="baseItem in props.baseItems!.filter((b) => b.id == props.target).slice(0, 1)"
    :key="baseItem.id"
  >
    <BaseItemView :modelValue="baseItem" />
  </template>
</template>

<script lang="ts" setup>
import { defineProps } from 'vue'
import { type SirloinBaseItemDto } from '@/api/generated/userApi'
import BaseItemView from './BaseItemView.vue'

const props = defineProps<{
  baseItems: SirloinBaseItemDto[]
  target: string
}>()
</script>
