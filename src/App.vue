<script setup lang="ts">
import { RouterView } from 'vue-router'
import { ref, computed, onMounted } from 'vue'
import { useAuthStore } from '@/stores/auth'
import { useRouter } from 'vue-router'
import { useDrawerStore } from './stores/drawer'
import SiteClaims from './components/SiteClaims.vue'

const authStore = useAuthStore()
const router = useRouter()
const drawerStore = useDrawerStore()
const appName = import.meta.env.VITE_APP_NAME || 'Sirloin'

// 导航菜单
const navigation = ref([
  { text: '首页', to: '/', icon: 'mdi-home' }
])

// 用户菜单
const userMenuOpen = ref(false)

// 计算属性
const isAuthenticated = computed(() => authStore.isAuthenticated)
const currentUser = computed(() => authStore.currentUser)
const userDisplayName = computed(() => {
  if (currentUser.value?.displayName) {
    return currentUser.value.displayName
  }
  if (authStore.session?.role) {
    return authStore.session.role
  }
  return '用户'
})

// 登出
const handleLogout = () => {
  authStore.logout()
  router.push('/login')
  userMenuOpen.value = false
}

// 组件挂载时初始化认证状态
onMounted(() => {
  authStore.initAuth()
})
</script>

<template>
  <v-app>
    <v-navigation-drawer v-model="drawerStore.isOpen" temporary location="right" width="550" :elevation="1" persistent>
      <component :is="drawerStore.content" @close="drawerStore.close" />
    </v-navigation-drawer>
    <!-- 顶部导航栏（仅在登录后显示） -->
    <v-app-bar v-if="isAuthenticated" color="primary" dark app elevation="1" height="64">
      <v-app-bar-title class="text-h5 font-weight-bold ml-2">
        <v-avatar image="/icons8-schedule-flat-circular-32.png" width="32" height="32"></v-avatar>
        {{ appName }}
      </v-app-bar-title>

      <v-spacer></v-spacer>

      <!-- 导航菜单 -->
      <div class="d-flex align-center">
        <v-btn v-for="link in navigation" :key="link.to" :to="link.to" text class="mx-1 text-none" size="default">
          <v-icon left size="20">{{ link.icon }}</v-icon>
          {{ link.text }}
        </v-btn>
      </div>

      <!-- 用户菜单 -->
      <v-menu v-model="userMenuOpen" offset-y min-width="200">
        <template v-slot:activator="{ props }">
          <v-chip v-bind="props" class="mr-4 ml-4" variant="text" prepend-icon="mdi-account">
            {{ userDisplayName }}
          </v-chip>
        </template>

        <v-list>
          <v-list-item class="py-3">
            <v-list-item-title class="font-weight-medium">
              员工账号：{{ currentUser?.staffAccount }}
            </v-list-item-title>
          </v-list-item>
          <v-list-item class="py-3"
            :href="`https://dearhomie.lorealchina.com/roster/user/login?cid=${currentUser?.staffAccount}`"
            target="_blank">
            <v-list-item-title>
              <v-icon left class="mr-2" color="primary">mdi-web</v-icon>
              前往中智系统
            </v-list-item-title>
          </v-list-item>
          <v-divider></v-divider>

          <v-list-item @click="handleLogout" class="py-2">
            <v-list-item-title>
              <v-icon left class="mr-2" color="error">mdi-logout</v-icon>
              退出登录
            </v-list-item-title>
          </v-list-item>
        </v-list>
      </v-menu>
    </v-app-bar>

    <!-- 主内容区域 -->
    <v-main>
      <!-- 登录后的主内容 -->
      <div v-if="isAuthenticated" class="main-content">
        <RouterView />
      </div>

      <!-- 登录页面全屏显示 -->
      <div v-else>
        <RouterView />
      </div>
    </v-main>

    <!-- 底部（仅在登录后显示） -->
    <v-footer v-if="isAuthenticated" class="d-flex justify-center" app height="60"
      style="background-color: rgba(81, 69, 246, 0.05);">
      <SiteClaims></SiteClaims>
    </v-footer>
  </v-app>
</template>

<style scoped>
.main-content {
  width: 100% !important;
  min-height: calc(100vh - 64px - 60px);
  /* 减去顶部导航栏和底部的高度 */
  padding: 24px;
  max-width: none !important;
  background-color: rgba(81, 69, 246, 0.05);
}

/* 登录页面时不需要内边距 */
.v-main>div:not(.main-content) {
  padding: 0;
}
</style>

<style>
/* 全局样式，确保 Vuetify 应用占用全屏宽 */
.v-application {
  width: 100% !important;
  max-width: none !important;
}

.v-main {
  width: 100% !important;
  max-width: none !important;
}

.v-container {
  max-width: none !important;
  width: 100% !important;
}

/* 确保根容器全宽 */
#app {
  width: 100% !important;
  max-width: none !important;
}

html,
body {
  width: 100% !important;
  overflow-x: auto !important;
}
</style>
