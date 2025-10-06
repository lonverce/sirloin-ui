<template>
  <div>
    <v-card elevation="2">
      <v-card-title class="text-h4 text-center py-6">
        <v-icon left size="large" color="info">mdi-information</v-icon>
        关于页面
      </v-card-title>

      <v-card-text>
        <v-row>
          <v-col cols="12" md="8" class="mx-auto">
            <div class="text-center mb-6">
              <v-avatar size="120" color="primary">
                <v-icon size="60" color="white">mdi-rocket-launch</v-icon>
              </v-avatar>
            </div>

            <h2 class="text-h5 text-center mb-4">欢迎使用 Sirloin UI</h2>

            <p class="text-body-1 mb-4">
              这是一个基于 Vue 3 和 Vuetify 构建的现代化前端应用模板。
              该项目集成了最新的前端技术栈，为开发者提供了一个稳定、高效的开发起点。
            </p>

            <v-divider class="my-6"></v-divider>

            <h3 class="text-h6 mb-3">技术栈</h3>

            <v-row>
              <v-col cols="12" sm="6" md="4" v-for="tech in technologies" :key="tech.name">
                <v-card variant="outlined" class="text-center pa-4">
                  <v-icon :color="tech.color" size="40" class="mb-2">{{ tech.icon }}</v-icon>
                  <h4 class="mb-2">{{ tech.name }}</h4>
                  <p class="text-caption">{{ tech.version }}</p>
                </v-card>
              </v-col>
            </v-row>

            <v-divider class="my-6"></v-divider>

            <h3 class="text-h6 mb-3">功能特性</h3>

            <v-list>
              <v-list-item v-for="feature in features" :key="feature.title">
                <template v-slot:prepend>
                  <v-icon :color="feature.color">{{ feature.icon }}</v-icon>
                </template>
                <v-list-item-title>{{ feature.title }}</v-list-item-title>
                <v-list-item-subtitle>{{ feature.description }}</v-list-item-subtitle>
              </v-list-item>
            </v-list>

            <v-divider class="my-6"></v-divider>

            <div class="text-center">
              <h3 class="text-h6 mb-3">开始使用</h3>
              <p class="mb-4">现在你可以开始使用 Vuetify 的丰富组件来构建你的应用！</p>

              <v-btn color="primary" size="large" href="https://vuetifyjs.com" target="_blank">
                <v-icon left>mdi-open-in-new</v-icon>
                查看 Vuetify 文档
              </v-btn>
            </div>
          </v-col>
        </v-row>
      </v-card-text>
    </v-card>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'

const technologies = ref([
  {
    name: 'Vue 3',
    version: '^3.5.22',
    icon: 'mdi-vuejs',
    color: 'green'
  },
  {
    name: 'Vuetify',
    version: 'Latest',
    icon: 'mdi-vuetify',
    color: 'blue'
  },
  {
    name: 'TypeScript',
    version: '~5.9.0',
    icon: 'mdi-language-typescript',
    color: 'blue'
  },
  {
    name: 'Vite',
    version: '^7.1.7',
    icon: 'mdi-lightning-bolt',
    color: 'yellow'
  },
  {
    name: 'Pinia',
    version: '^3.0.3',
    icon: 'mdi-database',
    color: 'orange'
  },
  {
    name: 'Vue Router',
    version: '^4.5.1',
    icon: 'mdi-routes',
    color: 'green'
  }
])

const features = ref([
  {
    title: '响应式设计',
    description: '自动适配手机、平板和桌面设备',
    icon: 'mdi-responsive',
    color: 'blue'
  },
  {
    title: 'Material Design 3',
    description: '遵循谷歌最新设计规范',
    icon: 'mdi-material-design',
    color: 'green'
  },
  {
    title: '丰富组件',
    description: '超过 80 个精美的 UI 组件',
    icon: 'mdi-widgets',
    color: 'purple'
  },
  {
    title: '主题系统',
    description: '可自定义的深浅色主题',
    icon: 'mdi-palette',
    color: 'orange'
  },
  {
    title: 'TypeScript 支持',
    description: '完整的类型安全支持',
    icon: 'mdi-shield-check',
    color: 'red'
  },
  {
    title: '树摇优化',
    description: '只打包你使用的组件',
    icon: 'mdi-tree',
    color: 'teal'
  }
])
</script>
