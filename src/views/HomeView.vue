<script setup lang="ts">
import { ref } from 'vue'

const message = ref('欢迎使用 Sirloin UI with Vuetify！')

</script>

<template>
  <div class="home-container">
    <!-- 欢迎卡片 -->
    <v-card class="mb-6 welcome-banner" elevation="4">
      <v-card-title class="text-h3 text-center py-8">
        <v-icon left size="48" color="primary" class="mr-4">mdi-rocket-launch</v-icon>
        {{ message }}
      </v-card-title>
      <v-card-text class="text-center pb-8">
        <p class="text-h5 mb-6 text-medium-emphasis">这是一个基于 Vue 3 + Vuetify 的现代化前端项目</p>
        <p class="text-h6 text-medium-emphasis">现在你可以使用所有 Vuetify 组件来构建漂亮的用户界面</p>
        <v-btn color="primary" size="large" class="mt-6 text-none" elevation="2" prepend-icon="mdi-play-circle">
          开始体验
        </v-btn>
      </v-card-text>
    </v-card>
  </div>
</template>

<style scoped>
.home-container {
  width: 100%;
  max-width: none;
}

.welcome-banner {
  background: linear-gradient(135deg, rgba(25, 118, 210, 0.1) 0%, rgba(156, 39, 176, 0.1) 100%);
  border: 1px solid rgba(25, 118, 210, 0.2);
}

.api-result {
  background-color: #f5f5f5;
  border: 1px solid #ddd;
  border-radius: 4px;
  padding: 16px;
  font-family: 'Consolas', 'Monaco', 'Courier New', monospace;
  font-size: 14px;
  line-height: 1.4;
  max-height: 300px;
  overflow-y: auto;
  white-space: pre-wrap;
  word-break: break-word;
}

.v-theme--dark .api-result {
  background-color: #2d2d2d;
  border-color: #555;
  color: #fff;
}

.v-theme--dark .welcome-banner {
  background: linear-gradient(135deg, rgba(25, 118, 210, 0.2) 0%, rgba(156, 39, 176, 0.2) 100%);
  border-color: rgba(25, 118, 210, 0.3);
}

/* 桌面端优化 */
@media (min-width: 1024px) {
  .welcome-banner .v-card-title {
    font-size: 2.5rem !important;
  }

  .welcome-banner .v-card-text {
    max-width: 800px;
    margin: 0 auto;
  }
}

/* 悬停效果 */
.v-card {
  transition: all 0.3s ease;
}

.v-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.12) !important;
}

.welcome-banner:hover {
  transform: translateY(-4px);
  box-shadow: 0 12px 32px rgba(0, 0, 0, 0.15) !important;
}
</style>
