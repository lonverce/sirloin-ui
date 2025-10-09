<template>
  <v-sheet>
    <v-toolbar class="px-2">
      <template v-slot:prepend>
        <v-btn @click="emit('close', false)">
          取消
        </v-btn>
      </template>
      <v-toolbar-title align="center">
        配置详情
      </v-toolbar-title>
      <template v-slot:append>
        <v-btn variant="flat" color="success" :loading="isLoading" @click="emit('close', true)">
          保存
        </v-btn>
      </template>
    </v-toolbar>
    <v-sheet class="pa-4">
      <v-skeleton-loader :loading="isLoading" type="article">
        <div v-if="arrangement">
          <div class="d-flex flex-column ga-4">
            <div><v-chip color="primary">{{ `${arrangement.brand}-${arrangement.storeName}` }}</v-chip></div>
            <div>
              <v-data-table :hide-default-footer="true" :headers="[
                { title: '名称', key: 'name', sortable: false, align: 'start', width: '120px', maxWidth: '150px', minWidth: '96px' },
                { title: '对应班次', key: 'baseItem', sortable: false, align: 'start', width: '180px', maxWidth: '200px', minWidth: '120px' },
                { title: '补充加班', key: 'supportAutoAdd', sortable: false, align: 'start' }]" density="compact"
                :items="mapItemModels">
                <template v-slot:top>
                  <v-toolbar flat density="compact">
                    <v-toolbar-title class="text-body-1">
                      <v-icon color="medium-emphasis" icon="mdi-book-multiple" size="x-small" start></v-icon>
                      映射项
                    </v-toolbar-title>
                    <v-btn class="me-1" prepend-icon="mdi-plus" text="添加"></v-btn>
                  </v-toolbar>
                </template>
                <template v-slot:item="{ item }">
                  <tr v-if="!item.operator">
                    <td class="text-start text-truncated">
                      <v-dialog width="500" height="450">
                        <template v-slot:activator="{ props }">
                          <a class="cursor-pointer" v-bind="props">
                            {{ item.original!.name }}
                          </a>
                        </template>
                        <template v-slot:default="{ isActive }">
                          <EditArrangementMapItemView :baseItems="arrangement.baseItems || []" v-model="item.operator"
                            :original="item.original" @close="() => isActive.value = false"
                            @delete="() => removeUpdatingItem(item)">
                          </EditArrangementMapItemView>
                        </template>
                      </v-dialog>
                    </td>
                    <td>
                      <template
                        v-for="baseItem in arrangement.baseItems?.filter(b => b.id == item.original!.baseItemId)"
                        :key="baseItem.id">
                        <div>{{ baseItem.name }}({{ baseItem.from }}-{{ baseItem.to }})</div>
                      </template>
                    </td>
                    <td>
                      <template v-if="item.original!.supportAutoAdd">
                        <template v-if="item.original!.isAutoAddByPost">
                          <v-chip density="compact" color="teal-lighten-1">自动识别晚加班</v-chip>
                        </template>
                        <template v-else>
                          <v-chip density="compact" color="cyan-lighten-1">自动识别早加班</v-chip>
                        </template>
                      </template>
                      <template v-else>
                        <div class="de-flex ga-2 flex-column">
                          <template v-if="item.original!.preOt">
                            <v-chip density="compact" color="blue-grey-lighten-1">早加班{{ item.original!.preOt
                            }}小时</v-chip>
                          </template>
                          <template v-if="item.original!.postOt">
                            <v-chip density="compact" color="blue-grey-lighten-1">晚加班{{
                              item.original!.postOt }}小时</v-chip>
                          </template>
                        </div>
                      </template>
                    </td>
                  </tr>
                  <tr v-else-if="item.operator.$type === 'create'">
                    <td class="text-start text-truncated">
                      <v-dialog>
                        <template v-slot:activator="{ props }">
                          <a class="cursor-pointer" v-bind="props">
                            {{ item.operator.name }}
                          </a>
                        </template>
                        <template v-slot:default="{ isActive }">
                          <EditArrangementMapItemView :baseItems="arrangement.baseItems || []" v-model="item.operator"
                            @close="() => isActive.value = false" @delete="() => removeCreatingItem(item)">
                          </EditArrangementMapItemView>
                        </template>
                      </v-dialog>
                    </td>
                    <td>
                      <template
                        v-for="baseItem in arrangement.baseItems?.filter(b => b.id == item.operator!.baseItemId)"
                        :key="baseItem.id">
                        <div>{{ baseItem.name }}({{ baseItem.from }}-{{ baseItem.to }})</div>
                      </template>
                    </td>
                    <td>
                      <template v-if="item.operator.supportAutoAdd">
                        <template v-if="item.operator.isAutoAddByPost">
                          <v-chip density="compact" color="teal-lighten-1">自动识别晚加班</v-chip>
                        </template>
                        <template v-else>
                          <v-chip density="compact" color="cyan-lighten-1">自动识别早加班</v-chip>
                        </template>
                      </template>
                      <template v-else>
                        <div class="de-flex ga-2 flex-column">
                          <template v-if="item.operator.preOt">
                            <v-chip density="compact" color="blue-grey-lighten-1">早加班{{ item.operator.preOt
                            }}小时</v-chip>
                          </template>
                          <template v-if="item.operator.postOt">
                            <v-chip density="compact" color="blue-grey-lighten-1">晚加班{{
                              item.operator.postOt }}小时</v-chip>
                          </template>
                        </div>
                      </template>
                    </td>
                  </tr>
                  <tr v-else-if="item.operator.$type === 'update'">
                    <td class="text-start text-truncated">
                      <v-dialog width="500" height="450">
                        <template v-slot:activator="{ props }">
                          <a class="cursor-pointer" v-bind="props">
                            {{ item.original?.name }}
                          </a>
                        </template>
                        <template v-slot:default="{ isActive }">
                          <EditArrangementMapItemView :baseItems="arrangement.baseItems || []" v-model="item.operator"
                            @close="() => isActive.value = false" @delete="() => removeUpdatingItem(item)">
                          </EditArrangementMapItemView>
                        </template>
                      </v-dialog>
                    </td>
                    <td>
                      <template
                        v-for="baseItem in arrangement.baseItems?.filter(b => b.id == item.operator!.baseItemId)"
                        :key="baseItem.id">
                        <div>{{ baseItem.name }}({{ baseItem.from }}-{{ baseItem.to }})</div>
                      </template>
                    </td>
                    <td>
                      <template v-if="item.operator.supportAutoAdd">
                        <template v-if="item.operator.isAutoAddByPost">
                          <v-chip density="compact" color="teal-lighten-1">自动识别晚加班</v-chip>
                        </template>
                        <template v-else>
                          <v-chip density="compact" color="cyan-lighten-1">自动识别早加班</v-chip>
                        </template>
                      </template>
                      <template v-else>
                        <div class="de-flex ga-2 flex-column">
                          <template v-if="item.operator.preOt">
                            <v-chip density="compact" color="blue-grey-lighten-1">早加班{{ item.operator.preOt
                            }}小时</v-chip>
                          </template>
                          <template v-if="item.operator.postOt">
                            <v-chip density="compact" color="blue-grey-lighten-1">晚加班{{
                              item.operator.postOt }}小时</v-chip>
                          </template>
                        </div>
                      </template>
                    </td>
                  </tr>
                  <tr v-else-if="item.operator.$type === 'delete'">
                    <td class="text-start text-truncated" style="text-decoration:line-through;">
                      {{ item.original?.name }}
                    </td>
                    <td>
                      <template
                        v-for="baseItem in arrangement.baseItems?.filter(b => b.id == item.operator!.baseItemId)"
                        :key="baseItem.id">
                        <div>{{ baseItem.name }}({{ baseItem.from }}-{{ baseItem.to }})</div>
                      </template>
                    </td>
                    <td>
                      <template v-if="item.operator.supportAutoAdd">
                        <template v-if="item.operator.isAutoAddByPost">
                          <v-chip density="compact">自动识别晚加班</v-chip>
                        </template>
                        <template v-else>
                          <v-chip density="compact">自动识别早加班</v-chip>
                        </template>
                      </template>
                      <template v-else>
                        <div class="de-flex ga-2 flex-column">
                          <template v-if="item.operator.preOt">
                            <v-chip density="compact">早加班{{ item.operator.preOt
                            }}小时</v-chip>
                          </template>
                          <template v-if="item.operator.postOt">
                            <v-chip density="compact">晚加班{{
                              item.operator.postOt }}小时</v-chip>
                          </template>
                        </div>
                      </template>
                    </td>
                  </tr>
                </template>
              </v-data-table>
            </div>
          </div>
        </div>
      </v-skeleton-loader>
    </v-sheet>
  </v-sheet>
</template>

<script setup lang="ts">
import { defineProps, onMounted, ref, defineEmits } from 'vue'
import { apiClient } from '@/api'
import type { SirloinArrangementDto, SirloinUpsertMapItemDto, SirloinMapItemDto } from '@/api/generated/userApi';
import EditArrangementMapItemView from './EditArrangementMapItemView.vue';

const props = defineProps<{
  arrangementId: string
}>()

const emit = defineEmits<{
  (e: 'close', b: boolean): void
}>()

interface MapItemModel {
  original?: SirloinMapItemDto
  operator: SirloinUpsertMapItemDto | null
}

const isLoading = ref(true)
const arrangement = ref<SirloinArrangementDto | null>(null)
const mapItemModels = ref<MapItemModel[]>([])

onMounted(async () => {
  const id = props.arrangementId
  try {
    arrangement.value = await apiClient.userApi.getArrangementsById(id)

    mapItemModels.value = arrangement.value.mapItems!.map(item => {
      return { original: item, operator: null } as MapItemModel
    })
  }
  finally {
    isLoading.value = false
  }
})

function removeCreatingItem(item: MapItemModel) {
  mapItemModels.value = mapItemModels.value.filter(i => i != item)
}

function removeUpdatingItem(item: MapItemModel) {
  //mapItemModels.value = mapItemModels.value.filter(i => i != item)
  item.operator = {
    $type: 'delete',
    id: item.original!.id!,
    baseItemId: item.original!.baseItemId,
    postOt: item.original!.postOt,
    preOt: item.original!.preOt,
    isAutoAddByPost: item.original!.isAutoAddByPost,
    supportAutoAdd: item.original!.supportAutoAdd,
  }
}

</script>
