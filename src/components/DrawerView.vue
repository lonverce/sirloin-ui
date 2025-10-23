<template>
  <div class="d-flex flex-column" :style="{ height: '100vh' }">
    <v-toolbar class="pr-4 pl-0" flat>
      <template v-slot:prepend>
        <slot name="prepend"></slot>
      </template>
      <v-toolbar-title v-if="props.pageTitle" style="margin-inline-start: 2px;">{{
        props.pageTitle }}</v-toolbar-title>
      <template v-slot:append>
        <slot name="append"></slot>
      </template>
    </v-toolbar>
    <div class="d-flex flex-column flex-grow-1 overflow-y-auto">
      <div class="ma-4">
        <!-- 错误提示 -->
        <ErrorAlert :error="props.error" />
        <slot></slot>
      </div>
    </div>
    <div>
      <slot name="footer"></slot>
    </div>
  </div>
</template>

<script setup lang="ts">
import ErrorAlert from './ErrorAlert.vue';

const props = defineProps<{
  pageTitle?: string
  error?: unknown
}>()

</script>
