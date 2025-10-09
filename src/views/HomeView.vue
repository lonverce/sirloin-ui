<script setup lang="ts">
import { ref, h } from 'vue'
import { apiClient } from '@/api'
import type { SirloinArrangementListDto } from '@/api/generated/userApi'
import { useDrawerStore } from '@/stores/drawer'
import ArrangementDetail from '@/components/ArrangementDetail.vue'

const drawerStore = useDrawerStore()
const arrangements = ref<SirloinArrangementListDto[]>([]) // 这里可以替换为实际的班表数据
const page = ref(1)
const itemsPerPage = ref(5)
type Header = {
  title: string
  key: string
  align?: 'start' | 'end' | 'center'
  sortable: boolean
  width?: string
  minWidth?: string,
  fixed?: boolean
}

const headers = ref<Header[]>([
  { title: '名称', key: 'store', align: 'start', sortable: false, width: '400px', minWidth: '200px' },
  { title: '配置创建时间', key: 'creationTime', align: 'start', sortable: false, width: '250px', minWidth: '170px' },
  {
    title: '配置最后更新',
    key: 'lastModificationTime',
    align: 'start',
    sortable: false,
    width: '250px',
    minWidth: '170px'
  },
  { title: '操作', key: 'actions', align: 'start', minWidth: '150px', sortable: false },
])

const loading = ref(true)
const totalItems = ref(0)

async function loadItems({
  page,
  itemsPerPage,
}: {
  page: number
  itemsPerPage: number
  sortBy?: string
}) {
  loading.value = true

  try {
    const pageResult = await apiClient.userApi.getArrangements({
      SkipCount: (page - 1) * itemsPerPage,
      MaxResultCount: itemsPerPage,
    })

    arrangements.value = pageResult.items!
    totalItems.value = pageResult.totalCount!
  } finally {
    loading.value = false
  }
}

async function reloadArrangements() {
  loading.value = true
  try {
    await apiClient.userApi.addArrangementsReload()
  }
  finally {
    loading.value = false
  }

  await refreshCurrentArrangements()
}

async function refreshCurrentArrangements() {
  await loadItems({ page: page.value, itemsPerPage: itemsPerPage.value })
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

async function deleteArrangement(id: string) {
  loading.value = true
  try{
    await apiClient.userApi.deleteArrangementsById(id)
  }
  finally {
    loading.value = false
  }
  await refreshCurrentArrangements()
}
</script>

<template>
  <v-layout>
    <v-main>
      <v-data-table-server v-model:items-per-page="itemsPerPage" :headers="headers" :page="page" :items="arrangements"
        :items-length="totalItems" :hide-default-footer="arrangements.length < 5" :loading="loading" item-value="id"
        @update:options="loadItems">
        <template v-slot:top>
          <v-toolbar flat>
            <v-toolbar-title>
              <span>我的门店</span>
            </v-toolbar-title>
            <v-btn class="me-2" prepend-icon="mdi-cloud-sync-outline" text="一键同步" @click="reloadArrangements"
              :loading="loading" color="primary">
            </v-btn>
          </v-toolbar>
        </template>
        <template v-slot:item="{ item }">
          <tr>
            <td class="text-start text-truncated font-weight-bold">
              {{ item.brand }}-{{ item.storeName }}
            </td>

            <td class="text-start">{{ new Date(item.creationTime).toLocaleString() }}</td>
            <td class="text-start" v-if="item.lastModificationTime">
              {{ new Date(item.lastModificationTime).toLocaleString() }}
            </td>
            <td class="text-start" v-else>--</td>
            <td class="text-start">
              <div class="d-flex ga-4 align-center">
                <a class="cursor-pointer" @click="editArrangement(item.id!)">排班配置</a>
                <a v-if="!item.disabled" class="cursor-pointer text-error" @click="deleteArrangement(item.id!)">删除</a>
              </div>
            </td>
          </tr>
        </template>
        <template v-slot:no-data>
          <v-alert type="warning" variant="outlined" width="300px" class="mx-auto mt-4">
            您当前没有任何门店。请点击右上方的按钮“一键同步”你的门店。
          </v-alert>
        </template>
      </v-data-table-server>
    </v-main>
  </v-layout>
</template>

<style scoped>
.home-container {
  width: 100%;
  max-width: none;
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
</style>
