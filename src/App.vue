<script setup lang="ts">
import { RouterView, useRoute, useRouter } from 'vue-router'
import { ref, computed, watch } from 'vue'
import { useAuthStore } from '@/stores/auth'
import { useAdminAuthStore } from '@/stores/adminAuth'
import { loginLocation } from '@/router'
import { useDisplay } from 'vuetify'
import { useDrawerStore } from './stores/drawer'
import SiteClaims from './components/SiteClaims.vue'
import AdminSessionDialog from './components/admin/AdminSessionDialog.vue'

const authStore = useAuthStore()
const adminAuthStore = useAdminAuthStore()
const route = useRoute()
const router = useRouter()
const drawerStore = useDrawerStore()
const { width: viewportWidth } = useDisplay()
const drawerWidth = computed(() => Math.min(550, viewportWidth.value))
const appName = import.meta.env.VITE_APP_NAME || 'Sirloin'

const userMenuOpen = ref(false)
const sessionDialogOpen = ref(false)
const isAdmin = computed(() => route.meta.authScope === 'admin')
const auth = computed(() => isAdmin.value ? adminAuthStore : authStore)
const isAuthenticated = computed(() => !!route.meta.authScope && auth.value.isAuthenticated)
const canShowRoute = computed(() => !route.meta.authScope || isAuthenticated.value)
const currentUser = computed(() => auth.value.currentUser)
const userDisplayName = computed(() => currentUser.value?.displayName ||
  (isAdmin.value ? '管理员' : authStore.session?.role || '用户'))
const adminDrawerOpen = computed(() => isAdmin.value && drawerStore.isOpen)
const adminDrawerLabel = computed(() => route.name === 'admin-user-new' ? '新建用户' : '用户详情')

function handleLogout() {
  auth.value.logout()
  if (drawerStore.isOpen) drawerStore.close()
  void router.push(loginLocation(isAdmin.value ? 'admin' : 'user'))
}

watch(() => route.meta.authScope, () => {
  userMenuOpen.value = false
  sessionDialogOpen.value = false
})
</script>

<template>
  <v-app>
    <v-navigation-drawer v-model="drawerStore.isOpen" temporary location="right" :width="drawerWidth"
      :elevation="1" :touchless="isAdmin" :disable-route-watcher="isAdmin" persistent
      :role="adminDrawerOpen ? 'dialog' : undefined"
      :aria-modal="adminDrawerOpen || undefined"
      :aria-label="adminDrawerOpen ? adminDrawerLabel : undefined">
      <component :is="drawerStore.content" @close="drawerStore.close" />
    </v-navigation-drawer>
    <!-- 顶部导航栏（仅在登录后显示） -->
    <v-app-bar v-if="isAuthenticated" :inert="adminDrawerOpen" color="primary" dark app elevation="1" height="64">
      <template #prepend>
        <v-app-bar-nav-icon>
          <v-avatar image="/icons8-schedule-flat-circular-32.png" width="32" height="32"></v-avatar>
        </v-app-bar-nav-icon>
      </template>
      <v-app-bar-title class="font-weight-bold" :class="isAdmin ? 'text-subtitle-1 text-sm-h5' : 'text-h5'">
        {{ isAdmin ? `${appName} 管理端` : appName }}
      </v-app-bar-title>

      <template #append>
        <!-- 用户菜单 -->
        <v-menu v-model="userMenuOpen">
          <template v-slot:activator="{ props }">
            <v-chip v-bind="props" role="button" variant="text" prepend-icon="mdi-account"
              :class="{ 'admin-menu-chip': isAdmin }">
              <span class="text-truncate">{{ userDisplayName }}</span>
            </v-chip>
          </template>

          <v-list>
            <v-list-item v-if="isAdmin" prepend-icon="mdi-clock-outline" title="当前会话"
              @click="sessionDialogOpen = true" />
            <v-list-item v-else>
              <template #prepend>
                <v-icon size="24">mdi-identifier</v-icon>
              </template>
              <v-list-item-title class="font-weight-medium">
                {{ currentUser?.staffAccount }}
              </v-list-item-title>
            </v-list-item>
            <v-divider v-if="!isAdmin"></v-divider>
            <v-list-item v-if="!isAdmin" :href="`https://dearhomie.lorealchina.com/roster/user/login?cid=${currentUser?.staffAccount}`"
              target="_blank">
              <template #prepend>
                <v-icon size="24" color="primary">mdi-web</v-icon>
              </template>
              <v-list-item-title>
                前往中智系统
              </v-list-item-title>
            </v-list-item>
            <v-list-item @click="handleLogout">
              <template #prepend>
                <v-icon size="24" color="error">mdi-logout</v-icon>
              </template>
              <v-list-item-title>
                退出登录
              </v-list-item-title>
            </v-list-item>
          </v-list>
        </v-menu>
      </template>
    </v-app-bar>

    <AdminSessionDialog v-if="isAdmin" v-model="sessionDialogOpen" />

    <!-- 主内容区域 -->
    <v-main :inert="adminDrawerOpen">
      <div v-if="canShowRoute"
        :class="{ 'main-content': isAuthenticated, 'admin-content': isAdmin }">
        <RouterView />
      </div>
    </v-main>

    <!-- 底部（仅在登录后显示） -->
    <v-footer v-if="isAuthenticated" :inert="adminDrawerOpen" class="d-flex justify-center" app height="60"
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

.admin-menu-chip {
  max-width: clamp(100px, 34vw, 240px);
}

@media (width < 600px) {
  .admin-content {
    padding: 12px;
  }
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
