<template>
  <div class="d-flex flex-wrap ga-2">
    <v-chip size="small" prepend-icon="mdi-store" color="primary" title="门店名称">{{ modelValue.storeName }}</v-chip>
    <v-chip size="small" prepend-icon="mdi-domain" color="primary" title="品牌">{{ modelValue.brand }}</v-chip>
    <template v-for="(staff, index) in modelValue.staffs" :key="staff.id ?? index">
      <v-chip size="small" prepend-icon="mdi-account" color="pink" :title="`员工:${staff.id}`">{{ staff.name }}</v-chip>
    </template>
  </div>
</template>
<script lang="ts" setup>
import type { SirloinArrangementDto, SirloinArrangementListDto } from '@/api/generated/userApi';

defineProps<{
  modelValue: SirloinArrangementDto|SirloinArrangementListDto
}>()
</script>
