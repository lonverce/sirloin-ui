<script setup lang="ts">
import { ref, h, onBeforeUnmount, onMounted } from 'vue'
import { apiClient } from '@/api'
import { useAuthStore } from '@/stores/auth'
import type { SirloinArrangementListDto } from '@/api/generated/userApi'
import { useDrawerStore } from '@/stores/drawer'
import ArrangementDetail from '@/components/ArrangementDetail.vue'
import ArrangementCard from '@/components/ArrangementCard.vue'
import UploadScheduleView from '@/components/UploadScheduleView.vue'
import ErrorAlert from '@/components/ErrorAlert.vue'
const drawerStore = useDrawerStore()
const authStore = useAuthStore()
const arrangements = ref<SirloinArrangementListDto[]>([]) // 这里可以替换为实际的班表数据
const loading = ref(true)
const error = ref<unknown>(null)
let active = true
onBeforeUnmount(() => { active = false })
onMounted(async () => {
  await loadItems()
})

async function loadItems() {
  loading.value = true
  error.value = null
  try {
    const allItems = await apiClient.userApi.getArrangements()
    arrangements.value = allItems!
  }
  catch (err) {
    error.value = err
  }
  finally {
    loading.value = false
  }
}

async function reloadArrangements() {
  loading.value = true
  error.value = null
  try {
    await apiClient.userApi.addArrangementsReload()
  }
  catch (err) {
    error.value = err
  }
  finally {
    loading.value = false
  }

  if (active && authStore.isAuthenticated) {
    await refreshCurrentArrangements()
  }
}

async function refreshCurrentArrangements() {
  await loadItems()
}

function editArrangement(id: string) {
  drawerStore.open(h(ArrangementDetail, {
    arrangementId: id, onClose: async (success: boolean) => {
      if (success) {
        console.log('成功保存')
        await refreshCurrentArrangements()
      }
      else {
        console.log('取消保存')
      }
    }
  }))
}

function uploadSchedule(item: SirloinArrangementListDto) {
  drawerStore.open(h(UploadScheduleView, {
    arrangement: item, onClose: async (success: boolean) => {
      if (success) {
        console.log('成功上传排班')
      }
      else {
        console.log('取消上传排班')
      }
    }
  }))
}

</script>

<template>
  <div class="home-container">
    <v-card variant="tonal" color="transparent">
      <template #title>
        <div class="text-h5 text-primary">我的门店</div>
      </template>
      <template #append>
        <div class="d-flex flex-warp ga-2">
          <v-btn prepend-icon="mdi-web-sync" text="一键同步" @click="reloadArrangements" :loading="loading" variant="flat"
            color="secondary">
          </v-btn>
        </div>
      </template>
    </v-card>

    <v-divider class="my-4"></v-divider>
    <ErrorAlert :error="error" class="mb-4"></ErrorAlert>
    <div v-if="arrangements && arrangements.length > 0" class="d-flex flex-wrap ga-2">
      <template v-for="item in arrangements" :key="item.id">
        <ArrangementCard :arrangement="item" @edit-clicked="editArrangement"
          @upload-clicked="() => uploadSchedule(item)" />
      </template>
    </div>
    <div v-else>
      <v-empty-state icon="mdi-magnify" text="如果您在中智平台上拥有门店数据，请点击上方的“一键同步”按钮进行同步。" title="您没有任何门店数据">
      </v-empty-state>
    </div>
  </div>
</template>

<style scoped>
.home-container {}

/* 桌面端优化 */
@media (min-width: 1024px) {
  .home-container {
    margin: 0rem 2rem;
  }
}

/* 桌面端优化 */
@media (min-width: 1800px) {
  .home-container {
    margin: 0rem 10rem;
  }
}
</style>
