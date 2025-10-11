<template>
  <v-card width="254" height="230" class="ma-4 d-flex flex-column" rounded="xl" :elevation="1">
    <v-card-title>
      <template #default>
        <div style="height: 90px;" class="d-flex flex-column">
          <div class="d-flex align-center">
            <v-avatar size="32" color="primary" density="comfortable">
              <v-icon size="23" color="indigo-lighten-5">mdi-store</v-icon>
            </v-avatar>
            <v-spacer></v-spacer>
            <v-chip v-if="props.arrangement.disabled" color="disabled" size="small"
              title="可能由于人事调动，已无法从中智系统上查到您关联此门店的信息">失效</v-chip>
            <v-chip v-else color="green" size="small">有效</v-chip>
          </div>
          <v-spacer></v-spacer>
          <div class="font-weight-bold text-nowrap text-truncate text-primary">{{ props.arrangement.storeName }}</div>
        </div>
      </template>
    </v-card-title>
    <v-card-text class="d-flex flex-column flex-grow-1">
      <template #default>
        <div>
          <v-chip size="small" prepend-icon="mdi-domain" color="primary" title="品牌" label>{{ props.arrangement.brand
            }}</v-chip>
        </div>
      </template>
    </v-card-text>
    <v-card-actions class="px-3">
      <template #default>
        <div class="text-caption text-disabled font-italic">{{ new Date(props.arrangement.lastModificationTime ||
          props.arrangement.creationTime).toLocaleString() }}</div>
        <v-spacer></v-spacer>
        <v-btn variant="tonal" icon size="30" color="grey-darken-1" title="设置"
          @click.prevent="() => emits('edit-clicked', props.arrangement.id!)">
          <v-icon>mdi-cog</v-icon>
        </v-btn>
        <v-btn variant="tonal" icon size="30" color="grey-darken-1" title="上传排班"
          @click.prevent="() => emits('upload-clicked', props.arrangement.id!)">
          <v-icon>mdi-upload</v-icon>
        </v-btn>
      </template>
    </v-card-actions>
  </v-card>
</template>
<script lang="ts" setup>
import { defineProps, defineEmits } from 'vue'
import type { SirloinArrangementListDto } from '@/api/generated/userApi'

const props = defineProps<{
  arrangement: SirloinArrangementListDto
}>()

const emits = defineEmits<{
  (e: 'edit-clicked', id: string): void
  (e: 'upload-clicked', id: string): void
}>()
</script>