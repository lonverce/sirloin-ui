<script setup lang="ts">
import type { SirloinAccountDto } from '@/api/generated/adminApi'

defineProps<{ account?: SirloinAccountDto | null }>()
</script>

<template>
  <v-chip
    size="small"
    variant="tonal"
    :color="!account ? 'grey-darken-2' : account.disabled ? 'error' : 'green-darken-3'"
  >
    {{ !account ? '未关联账户' : account.disabled ? '已停用' : '已启用' }}
  </v-chip>
</template>
