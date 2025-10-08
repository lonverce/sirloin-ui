<template>
  <div class="detail-panel d-flex flex-column h-100">
    <v-toolbar class="px-2" >
      <template v-slot:prepend>
        <v-btn @click="emit('close', false)">
          取消
        </v-btn>
      </template>
      <v-toolbar-title align="center">
        配置详情
      </v-toolbar-title>
      <template v-slot:append>
        <v-btn color="success" :loading="isLoading" @click="emit('close', true)">
          保存
        </v-btn>
      </template>
    </v-toolbar>
    <div class="d-flex flex-column flex-grow-1 overflow-y-auto pa-4">
      <v-skeleton-loader :loading="isLoading" type="article">
        <div v-if="arrangement">
          <div class="d-flex flex-column ga-4">
            <div>当前门店：<span>{{ `${arrangement.brand}-${arrangement.storeName}` }}</span></div>
            <div>
              <v-data-table :hide-default-footer="true"
                :headers="[
                  {title: '名称', key: 'name', sortable: false, align: 'start', width: '100px'},
                  {title: '班次', key: 'baseItem', sortable: false, align: 'start'},
                  {title: '自动早加班', key: 'supportAutoAdd', sortable: false, align: 'center', width: '80px'},
                  {title: '自动晚加班', key: 'isAutoAddByPost', sortable: false, align: 'center', width: '80px'}]"
                density="compact"
                :items="mapItemModels"
                >
                <template v-slot:item="{ item }">
                  <tr v-if="item.operator.$type === 'create'">
                    <td class="text-start text-truncated">
                      {{ item.operator.name }}
                    </td>
                    <td>
                      <ArrangementBaseItemSelect
                        v-model="item.operator.baseItemId"
                        :items="arrangement.baseItems!"
                      />
                    </td>
                    <td><v-checkbox v-model="item.operator.supportAutoAdd" hide-details></v-checkbox></td>
                    <td><v-checkbox v-model="item.operator.isAutoAddByPost" hide-details></v-checkbox></td>
                  </tr>
                  <tr v-else-if="item.operator.$type === 'update'">
                    <td class="text-start text-truncated">
                      {{ item.original?.name }}
                    </td>
                    <td>
                      <ArrangementBaseItemSelect
                        v-model="item.operator.baseItemId"
                        :items="arrangement.baseItems!"
                      />
                    </td>
                    <td><v-checkbox v-model="item.operator.supportAutoAdd" hide-details></v-checkbox></td>
                    <td><v-checkbox v-model="item.operator.isAutoAddByPost" hide-details></v-checkbox></td>
                  </tr>
                  <tr v-else v-show="false"></tr>
                </template>
              </v-data-table>
            </div>
          </div>
        </div>
      </v-skeleton-loader>
    </div>
  </div>
</template>

<script setup lang="ts">
import { defineProps, onMounted, ref, defineEmits } from 'vue'
import { apiClient } from '@/api'
import type { SirloinArrangementDto, SirloinUpsertMapItemDto, SirloinUpdateMapItemDto, SirloinMapItemDto } from '@/api/generated/userApi';
import ArrangementBaseItemSelect from './ArrangementBaseItemSelect.vue';
const props = defineProps<{
  arrangementId: string
}>()

const emit = defineEmits<{
  (e: 'close', b: boolean): void
}>()

interface MapItemModel{
  original?: SirloinMapItemDto
  operator: SirloinUpsertMapItemDto
}

const isLoading = ref(true)
const arrangement = ref<SirloinArrangementDto | null>(null)
const mapItemModels = ref<MapItemModel[]>([])

onMounted(async () => {
  const id = props.arrangementId
  try{
    arrangement.value = await apiClient.userApi.getArrangementsById(id)

    mapItemModels.value = arrangement.value.mapItems!.map(item => {
      const operator : SirloinUpdateMapItemDto = {
        $type: 'update',
        id: item.id!,
        baseItemId: item.baseItemId,
        postOt: item.postOt,
        preOt: item.preOt,
        isAutoAddByPost: item.isAutoAddByPost,
        supportAutoAdd: item.supportAutoAdd,
      }
      return { original: item, operator } as MapItemModel
    })
  }
  finally {
    isLoading.value = false
  }
})

</script>
