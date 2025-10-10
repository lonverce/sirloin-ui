<template>
  <div class="d-flex ga-2">
    <template v-if="props.modelValue.supportAutoAdd">
      <template v-if="props.modelValue.isAutoAddByPost">
        <v-chip v-bind="$attrs" density="compact" size="small" color="teal-lighten-1">+N</v-chip>
      </template>
      <template v-else>
        <v-chip v-bind="$attrs" density="compact" size="small" color="cyan-lighten-1">N+</v-chip>
      </template>
    </template>
    <template v-else>
      <template  v-if="props.modelValue.preOt">
        <v-chip v-bind="$attrs" density="compact" size="small" color="blue-grey-lighten-1"
          >{{ props.modelValue.preOt }}+</v-chip
        >
      </template>
      <template v-if="props.modelValue.postOt">
        <v-chip v-bind="$attrs" density="compact" size="small" color="blue-grey-lighten-1"
          >+{{ props.modelValue.postOt }}</v-chip
        >
      </template>
    </template>
  </div>
</template>

<script lang="ts" setup>
import { defineProps, defineOptions } from 'vue'
import { type SirloinMapItemDto, type SirloinUpsertMapItemDto } from '@/api/generated/userApi'

defineOptions({ inheritAttrs: false })

const props = defineProps<{
  modelValue: SirloinMapItemDto | SirloinUpsertMapItemDto
}>()
</script>
