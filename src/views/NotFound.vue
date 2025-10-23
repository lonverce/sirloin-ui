<template>
  <div>
    <v-empty-state icon="mdi-magnify" title="页面未找到" text="抱歉，您访问的页面不存在。请检查网址是否正确，或返回首页继续浏览。">
      <template #actions>
        <v-btn color="primary" variant="tonal" to="/">返回首页</v-btn>
      </template>
    </v-empty-state>
  </div>
</template>
<script setup lang="ts">
</script>