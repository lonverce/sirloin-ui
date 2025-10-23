<template>
  <DrawerView :page-title="'配置详情'" :error="pageError">
    <template v-slot:prepend>
      <v-btn @click="emit('close', false)" icon>
        <v-icon>mdi-chevron-left</v-icon>
      </v-btn>
    </template>
    <template v-slot:append>
      <v-btn variant="flat" color="success" :loading="isLoading" @click="saveArrangement">
        保存
      </v-btn>
    </template>
    <template #default>
      <v-skeleton-loader :loading="isLoading" type="article">
        <div v-if="arrangement" class="d-flex flex-column ga-8">
          <!-- 门店信息 -->
          <StoreInfoChips :model-value="arrangement" />

          <div>
            <h5 class="text-warning">温馨提示：</h5>
            <ol style="list-style-type: none;" class="text-caption">
              <li>1. 如门店近期有员工变动，请重新同步门店配置。</li>
              <li>2. 如果系统班次与中智系统上显示的不一致，请重新同步门店配置。</li>
            </ol>
          </div>

          <!-- 自定义班次 -->
          <div>
            <v-data-table :hide-default-footer="true" :items-per-page="-1" :headers="[
              {
                title: '定义项',
                key: 'name',
                align: 'start',
                width: '95px',
                maxWidth: '120px',
                minWidth: '85px',
              },
              {
                title: '系统班次',
                key: 'baseItem',
                align: 'start',
              },
              { title: '加班', key: 'supportAutoAdd', align: 'start', minWidth: '70px' },
              {
                title: '操作',
                key: 'actions',
                align: 'start',
                width: '142px',
              },
            ]" :items="mapItemModels" :disable-sort="true">
              <template v-slot:no-data>
                <v-empty-state icon="mdi-magnify" size="50" text="请点击右上方的“添加”按钮，添加自定义班次。" title="没有任何自定义班次">
                </v-empty-state>
              </template>
              <template v-slot:top>
                <v-toolbar flat density="compact">
                  <v-toolbar-title class="text-body-1"> 自定义班次 </v-toolbar-title>
                  <v-dialog width="500">
                    <template v-slot:activator="{ props }">
                      <v-btn class="me-1" prepend-icon="mdi-plus" text="添加" v-bind="props" size="small">
                      </v-btn>
                    </template>
                    <template v-slot:default="{ isActive }">
                      <EditMapItemView :baseItems="arrangement.baseItems!" :name-check="(v) => checkMapItemName(v)"
                        @cancel="() => (isActive.value = false)" @update:model-value="
                          (value) => {
                            if (value) {
                              mapItemModels.push({ operator: value } as MapItemModel)
                            }
                            isActive.value = false
                          }
                        ">
                      </EditMapItemView>
                    </template>
                  </v-dialog>
                </v-toolbar>
              </template>
              <template v-slot:item="{ item }">
                <!-- 未操作 -->
                <tr v-if="!item.operator">
                  <td class="text-start text-truncated">
                    {{ item.original!.name }}
                  </td>
                  <td>
                    <BaseItemsFilterView :baseItems="arrangement.baseItems!" :target="item.original!.baseItemId!" />
                  </td>
                  <td>
                    <MapItemChipGroup :model-value="item.original!" />
                  </td>
                  <td>
                    <div class="d-flex ga-2">
                      <v-dialog width="500">
                        <template v-slot:activator="{ props }">
                          <v-btn icon size="default" density="compact" variant="plain" v-bind="props" title="编辑">
                            <v-icon>mdi-playlist-edit</v-icon>
                          </v-btn>
                        </template>
                        <template v-slot:default="{ isActive }">
                          <EditMapItemView :name-check="(v) => checkMapItemName(v, item)"
                            :baseItems="arrangement.baseItems!" v-model="item.operator" :original="item.original"
                            @cancel="() => (isActive.value = false)"
                            @update:model-value="() => (isActive.value = false)">
                          </EditMapItemView>
                        </template>
                      </v-dialog>
                      <v-btn icon size="default" density="compact" variant="plain" title="删除"
                        @click="() => removeUpdatingItem(item)">
                        <v-icon>mdi-close-circle-outline</v-icon>
                      </v-btn>
                    </div>
                  </td>
                </tr>
                <!-- 新增 -->
                <tr v-else-if="item.operator.$type === 'create'">
                  <td class="text-start text-truncated text-success">
                    {{ item.operator.name }}
                  </td>
                  <td>
                    <BaseItemsFilterView :baseItems="arrangement.baseItems!" :target="item.operator!.baseItemId!" />
                  </td>
                  <td>
                    <MapItemChipGroup :model-value="item.operator!" />
                  </td>
                  <td>
                    <div class="d-flex ga-2">
                      <v-dialog width="500">
                        <template v-slot:activator="{ props }">
                          <v-btn icon size="default" density="compact" variant="plain" v-bind="props" title="编辑">
                            <v-icon>mdi-playlist-edit</v-icon>
                          </v-btn>
                        </template>
                        <template v-slot:default="{ isActive }">
                          <EditMapItemView :name-check="(v) => checkMapItemName(v, item)"
                            :baseItems="arrangement.baseItems!" v-model="item.operator"
                            @cancel="() => (isActive.value = false)"
                            @update:model-value="() => (isActive.value = false)">
                          </EditMapItemView>
                        </template>
                      </v-dialog>
                      <v-btn icon size="default" density="compact" variant="plain" title="删除"
                        @click="() => removeCreatingItem(item)">
                        <v-icon>mdi-close-circle-outline</v-icon>
                      </v-btn>
                    </div>
                  </td>
                </tr>
                <!-- 修改 -->
                <tr v-else-if="item.operator.$type === 'update'">
                  <td class="text-start text-truncated text-warning">
                    {{ item.original?.name }}
                  </td>
                  <td>
                    <BaseItemsFilterView :baseItems="arrangement.baseItems!" :target="item.operator!.baseItemId!" />
                  </td>
                  <td>
                    <MapItemChipGroup :model-value="item.operator!" />
                  </td>
                  <td>
                    <div class="d-flex ga-2">
                      <v-dialog width="500">
                        <template v-slot:activator="{ props }">
                          <v-btn icon size="default" density="compact" variant="plain" v-bind="props" title="编辑">
                            <v-icon>mdi-playlist-edit</v-icon>
                          </v-btn>
                        </template>
                        <template v-slot:default="{ isActive }">
                          <EditMapItemView :baseItems="arrangement.baseItems!" :original="item.original"
                            v-model="item.operator" @cancel="() => (isActive.value = false)"
                            @update:model-value="() => (isActive.value = false)">
                          </EditMapItemView>
                        </template>
                      </v-dialog>
                      <v-btn icon size="default" density="compact" variant="plain" title="撤销修改"
                        @click="() => (item.operator = null)">
                        <v-icon>mdi-undo</v-icon>
                      </v-btn>
                    </div>
                  </td>
                </tr>
                <!-- 删除 -->
                <tr v-else-if="item.operator.$type === 'delete'">
                  <td class="text-start text-truncated text-error text-decoration-line-through">
                    <span>{{ item.original?.name }}</span>
                  </td>
                  <td class="text-decoration-line-through text-disabled">
                    <BaseItemsFilterView :baseItems="arrangement.baseItems!" :target="item.original!.baseItemId!" />
                  </td>
                  <td class="text-decoration-line-through text-disabled">
                    <MapItemChipGroup :model-value="item.original!" :color="null" />
                  </td>
                  <td>
                    <v-btn icon size="default" density="compact" variant="plain" title="撤销删除"
                      @click="() => (item.operator = null)">
                      <v-icon>mdi-undo</v-icon>
                    </v-btn>
                  </td>
                </tr>
              </template>
            </v-data-table>
            <v-divider></v-divider>
          </div>
          <!-- 自定义休假 -->
          <div>
            <v-data-table :hide-default-footer="true" :items-per-page="-1" :headers="[
              { title: '定义', key: 'name', sortable: false, align: 'start' },
              { title: '操作', key: 'action', sortable: false, align: 'start', width: '142px' },
            ]" density="compact" :items="offItemModels">
              <template v-slot:no-data>
                <v-empty-state icon="mdi-magnify" size="50" text="请点击右上方的“添加”按钮，添加自定义休假项。" title="没有任何自定义休假项">
                </v-empty-state>
              </template>
              <template v-slot:top>
                <v-toolbar flat density="compact">
                  <v-toolbar-title class="text-body-1"> 自定义休假 </v-toolbar-title>
                  <v-dialog width="400" height="250" :persistent="false">
                    <template #activator="{ props }">
                      <v-btn class="me-1" prepend-icon="mdi-plus" text="添加" v-bind="props" size="small">
                      </v-btn>
                    </template>
                    <template #default="{ isActive }">
                      <CreateOffItemView @cancel="() => (isActive.value = false)" @save="
                        (item) => (
                          offItemModels.push({ operator: item } as OffItemModel),
                          (isActive.value = false)
                        )
                      " :name-check="checkOffItemName">
                      </CreateOffItemView>
                    </template>
                  </v-dialog>
                </v-toolbar>
              </template>
              <template v-slot:item="{ item }">
                <template v-if="item.operator">
                  <template v-if="item.operator.$type === 'create'">
                    <tr>
                      <td class="text-start text-truncated text-success">
                        {{ item.operator.name }}
                      </td>
                      <td>
                        <v-btn icon size="default" density="compact" variant="plain" title="删除"
                          @click="() => removeOffItem(item)">
                          <v-icon>mdi-close-circle-outline</v-icon>
                        </v-btn>
                      </td>
                    </tr>
                  </template>
                  <template v-else>
                    <tr>
                      <td class="text-start text-truncated text-error text-decoration-line-through">
                        {{ item.operator.name }}
                      </td>
                      <td>
                        <v-btn icon size="default" density="compact" variant="plain" title="撤销删除"
                          @click="() => (item.operator = undefined)">
                          <v-icon>mdi-undo</v-icon>
                        </v-btn>
                      </td>
                    </tr>
                  </template>
                </template>
                <template v-else-if="item.original">
                  <tr>
                    <td class="text-start text-truncated">
                      {{ item.original.name }}
                    </td>
                    <td>
                      <v-btn icon size="default" density="compact" variant="plain" title="删除"
                        @click="() => removeOffItem(item)">
                        <v-icon>mdi-close-circle-outline</v-icon>
                      </v-btn>
                    </td>
                  </tr>
                </template>
              </template>
            </v-data-table>
            <v-divider></v-divider>
          </div>
          <v-spacer></v-spacer>

          <v-dialog width="400">
            <template #activator="{ props }">
              <v-btn variant="text" color="error" v-bind="props">删除这份配置</v-btn>
            </template>
            <template #default="{ isActive }">
              <v-card :elevation="1">
                <v-card-title class="text-h6">删除配置</v-card-title>
                <v-card-text>
                  确认删除这份配置？此操作不可撤销。
                </v-card-text>
                <v-card-actions>
                  <v-spacer></v-spacer>
                  <v-btn text @click="isActive.value = false">取消</v-btn>
                  <v-btn text color="error" @click="deleteArrangement">确认删除</v-btn>
                </v-card-actions>
              </v-card>
            </template>
          </v-dialog>
        </div>
      </v-skeleton-loader>
    </template>
  </DrawerView>
</template>

<script setup lang="ts">
import { defineProps, onMounted, ref, defineEmits } from 'vue'
import { apiClient } from '@/api'
import type {
  SirloinArrangementDto,
  SirloinUpsertMapItemDto,
  SirloinMapItemDto,
  SirloinUpdateArrangementRequest,
  SirloinOffItemDto,
  SirloinUpsertOffItemDto,
} from '@/api/generated/userApi'
import EditMapItemView from './EditMapItemView.vue'
import CreateOffItemView from './CreateOffItemView.vue'
import BaseItemsFilterView from './BaseItemsFilterView.vue'
import MapItemChipGroup from './MapItemChipGroup.vue'
import DrawerView from './DrawerView.vue'
import StoreInfoChips from './StoreInfoChips.vue'

const props = defineProps<{
  arrangementId: string
}>()

const pageError = ref<unknown>()

const emit = defineEmits<{
  (e: 'close', b: boolean): void
}>()

interface MapItemModel {
  original?: SirloinMapItemDto
  operator: SirloinUpsertMapItemDto | null
}

interface OffItemModel {
  original?: SirloinOffItemDto
  operator?: SirloinUpsertOffItemDto
}

const isLoading = ref(true)
const arrangement = ref<SirloinArrangementDto | null>(null)
const mapItemModels = ref<MapItemModel[]>([])
const offItemModels = ref<OffItemModel[]>([])

onMounted(async () => {
  const id = props.arrangementId
  try {
    arrangement.value = await apiClient.userApi.getArrangementsById(id)

    mapItemModels.value = arrangement.value.mapItems!.map((item) => {
      return { original: item, operator: null } as MapItemModel
    })

    offItemModels.value = arrangement.value.offItems!.map((item) => {
      return { original: item } as OffItemModel
    })
  } catch (error) {
    pageError.value = error
    return
  } finally {
    isLoading.value = false
  }
})

function removeCreatingItem(item: MapItemModel) {
  mapItemModels.value = mapItemModels.value.filter((i) => i != item)
}

function removeUpdatingItem(item: MapItemModel) {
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

function removeOffItem(item: OffItemModel) {
  if (item.original) {
    item.operator = {
      $type: 'delete',
      id: item.original.id!,
      name: item.original.name,
    }
  } else {
    offItemModels.value = offItemModels.value.filter((i) => i != item)
  }
}

function checkMapItemName(name: string, excludeItem?: MapItemModel): boolean | string {
  if (
    mapItemModels.value
      .filter(i => i != excludeItem)
      .some(i => {
        if (i.original) {
          return i.original.name === name
        } else if (i.operator?.$type == 'create') {
          return i.operator.name === name
        }
        return false
      })
  ) {
    return '定义项已存在'
  }

  return true
}

function checkOffItemName(name: string): boolean | string {
  if (offItemModels.value.some((i) => i.operator?.name === name || i.original?.name === name)) {
    return '名称已存在'
  }
  return true
}

async function deleteArrangement() {
  if (!arrangement.value) return

  isLoading.value = true
  pageError.value = null

  try {
    await apiClient.userApi.deleteArrangementsById(arrangement.value.id!)
  } catch (error) {
    pageError.value = error
    return
  } finally {
    isLoading.value = false
  }

  emit('close', true)
}

async function saveArrangement() {
  if (!arrangement.value) return

  isLoading.value = true
  pageError.value = null

  try {
    await apiClient.userApi.updateArrangementsById(arrangement.value.id!, {
      mapItems: mapItemModels.value
        .filter((i) => i.operator != null)
        .map((i) => i.operator! as SirloinUpsertMapItemDto),

      offItems: offItemModels.value
        .filter((i) => i.operator != undefined)
        .map((i) => i.operator! as SirloinUpsertOffItemDto),
    } as SirloinUpdateArrangementRequest)
  } catch (error) {
    pageError.value = error
    return
  } finally {
    isLoading.value = false
  }

  emit('close', true)
}
</script>
