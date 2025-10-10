<template>
  <div class="d-flex flex-column" :style="{ height: '100vh' }">
    <v-toolbar class="px-2" flat>
      <template v-slot:prepend>
        <v-btn @click="emit('close', false)"> 取消 </v-btn>
      </template>
      <v-toolbar-title align="center"> 配置详情 </v-toolbar-title>
      <template v-slot:append>
        <v-btn variant="flat" color="success" :loading="isLoading" @click="saveArrangement">
          保存
        </v-btn>
      </template>
    </v-toolbar>
    <div class="d-flex flex-column flex-grow-1 overflow-y-auto">
      <div class="ma-4">
        <!-- 错误提示 -->
        <v-alert v-if="errorMessage" type="error" variant="tonal" class="mb-4" closable>
          {{ errorMessage }}
        </v-alert>
        <v-skeleton-loader :loading="isLoading" type="article">
          <div v-if="arrangement" class="d-flex flex-column ga-6">
            <div>
              <v-chip color="primary">{{ `${arrangement.brand}-${arrangement.storeName}` }}</v-chip>
            </div>
            <div>
              <v-data-table
                :hide-default-footer="true"
                :items-per-page="-1"
                :headers="[
                  {
                    title: '定义',
                    key: 'name',
                    sortable: false,
                    align: 'start',
                    width: '95px',
                    maxWidth: '120px',
                    minWidth: '85px',
                  },
                  {
                    title: '系统班次',
                    key: 'baseItem',
                    sortable: false,
                    align: 'start',
                  },
                  { title: '附加工时', key: 'supportAutoAdd', sortable: false, align: 'start' },
                  {
                    title: '操作',
                    key: 'actions',
                    sortable: false,
                    align: 'start',
                    width: '142px',
                  },
                ]"
                :items="mapItemModels"
              >
                <template v-slot:no-data>
                  <v-alert type="info" variant="outlined" width="300px" class="mx-auto mt-4">
                    当前还没有任何自定义班次。请点击右上方的“添加”按钮，添加自定义班次。
                  </v-alert>
                </template>
                <template v-slot:top>
                  <v-toolbar flat density="compact">
                    <v-toolbar-title class="text-body-1"> 自定义班次 </v-toolbar-title>
                    <v-dialog width="500" height="460">
                      <template v-slot:activator="{ props }">
                        <v-btn class="me-1" prepend-icon="mdi-plus" text="添加" v-bind="props">
                        </v-btn>
                      </template>
                      <template v-slot:default="{ isActive }">
                        <EditArrangementMapItemView
                          :baseItems="arrangement.baseItems || []"
                          @close="() => (isActive.value = false)"
                          @update:model-value="
                            (value) => {
                              if (value) {
                                mapItemModels.push({ operator: value } as MapItemModel)
                              }
                            }
                          "
                        >
                        </EditArrangementMapItemView>
                      </template>
                    </v-dialog>
                  </v-toolbar>
                </template>
                <template v-slot:item="{ item }">
                  <tr v-if="!item.operator">
                    <td class="text-start text-truncated">
                      {{ item.original!.name }}
                    </td>
                    <td>
                      <template
                        v-for="baseItem in arrangement.baseItems?.filter(
                          (b) => b.id == item.original!.baseItemId,
                        )"
                        :key="baseItem.id"
                      >
                        <div>
                          <div class="text-no-wrap text-truncated">{{ baseItem.name }}</div>
                          <div class="text-no-wrap text-truncated text-caption text-disabled">
                            {{ baseItem.from }}-{{ baseItem.to }}
                          </div>
                        </div>
                      </template>
                    </td>
                    <td>
                      <div class="d-flex ga-2">
                        <template v-if="item.original!.supportAutoAdd">
                          <template v-if="item.original!.isAutoAddByPost">
                            <v-chip density="compact" size="small" color="teal-lighten-1"
                              >+N</v-chip
                            >
                          </template>
                          <template v-else>
                            <v-chip density="compact" size="small" color="cyan-lighten-1"
                              >N+</v-chip
                            >
                          </template>
                        </template>
                        <template v-else>
                          <template v-if="item.original!.preOt">
                            <v-chip density="compact" size="small" color="blue-grey-lighten-1"
                              >{{ item.original!.preOt }}+</v-chip
                            >
                          </template>
                          <template v-if="item.original!.postOt">
                            <v-chip density="compact" size="small" color="blue-grey-lighten-1"
                              >+{{ item.original!.postOt }}</v-chip
                            >
                          </template>
                        </template>
                      </div>
                    </td>
                    <td>
                      <v-dialog width="500" height="450">
                        <template v-slot:activator="{ props }">
                          <v-btn
                            icon
                            size="default"
                            density="compact"
                            variant="plain"
                            v-bind="props"
                          >
                            <v-icon>mdi-playlist-edit</v-icon>
                          </v-btn>
                        </template>
                        <template v-slot:default="{ isActive }">
                          <EditArrangementMapItemView
                            :baseItems="arrangement.baseItems || []"
                            v-model="item.operator"
                            :original="item.original"
                            @close="() => (isActive.value = false)"
                            @delete="() => removeUpdatingItem(item)"
                          >
                          </EditArrangementMapItemView>
                        </template>
                      </v-dialog>
                    </td>
                  </tr>
                  <tr v-else-if="item.operator.$type === 'create'">
                    <td class="text-start text-truncated text-success">
                      {{ item.operator.name }}
                    </td>
                    <td>
                      <template
                        v-for="baseItem in arrangement.baseItems?.filter(
                          (b) => b.id == item.operator!.baseItemId,
                        )"
                        :key="baseItem.id"
                      >
                        <div>
                          <div class="text-no-wrap text-truncated">{{ baseItem.name }}</div>
                          <div class="text-no-wrap text-truncated text-caption text-disabled">
                            {{ baseItem.from }}-{{ baseItem.to }}
                          </div>
                        </div>
                      </template>
                    </td>
                    <td>
                      <div class="d-flex ga-2">
                        <template v-if="item.operator.supportAutoAdd">
                          <template v-if="item.operator.isAutoAddByPost">
                            <v-chip density="compact" size="small" color="teal-lighten-1"
                              >+N</v-chip
                            >
                          </template>
                          <template v-else>
                            <v-chip density="compact" size="small" color="cyan-lighten-1"
                              >N+</v-chip
                            >
                          </template>
                        </template>
                        <template v-else>
                          <template v-if="item.operator.preOt">
                            <v-chip density="compact" size="small" color="blue-grey-lighten-1"
                              >{{ item.operator.preOt }}+</v-chip
                            >
                          </template>
                          <template v-if="item.operator.postOt">
                            <v-chip density="compact" size="small" color="blue-grey-lighten-1"
                              >+{{ item.operator.postOt }}</v-chip
                            >
                          </template>
                        </template>
                      </div>
                    </td>
                    <td>
                      <v-dialog width="500" height="460">
                        <template v-slot:activator="{ props }">
                          <v-btn
                            icon
                            size="default"
                            density="compact"
                            variant="plain"
                            v-bind="props"
                          >
                            <v-icon>mdi-playlist-edit</v-icon>
                          </v-btn>
                        </template>
                        <template v-slot:default="{ isActive }">
                          <EditArrangementMapItemView
                            :baseItems="arrangement.baseItems || []"
                            v-model="item.operator"
                            @close="() => (isActive.value = false)"
                            @delete="() => removeCreatingItem(item)"
                          >
                          </EditArrangementMapItemView>
                        </template>
                      </v-dialog>
                    </td>
                  </tr>
                  <tr v-else-if="item.operator.$type === 'update'">
                    <td class="text-start text-truncated text-warning">
                      {{ item.original?.name }}
                    </td>
                    <td>
                      <template
                        v-for="baseItem in arrangement.baseItems?.filter(
                          (b) => b.id == item.operator!.baseItemId,
                        )"
                        :key="baseItem.id"
                      >
                        <div>
                          <div class="text-no-wrap text-truncated">{{ baseItem.name }}</div>
                          <div class="text-no-wrap text-truncated text-caption text-disabled">
                            {{ baseItem.from }}-{{ baseItem.to }}
                          </div>
                        </div>
                      </template>
                    </td>
                    <td>
                      <div class="d-flex ga-2">
                        <template v-if="item.operator.supportAutoAdd">
                          <template v-if="item.operator.isAutoAddByPost">
                            <v-chip density="compact" size="small" color="teal-lighten-1"
                              >+N</v-chip
                            >
                          </template>
                          <template v-else>
                            <v-chip density="compact" size="small" color="cyan-lighten-1"
                              >N+</v-chip
                            >
                          </template>
                        </template>
                        <template v-else>
                          <template v-if="item.operator.preOt">
                            <v-chip density="compact" size="small" color="blue-grey-lighten-1"
                              >{{ item.operator.preOt }}+</v-chip
                            >
                          </template>
                          <template v-if="item.operator.postOt">
                            <v-chip density="compact" size="small" color="blue-grey-lighten-1"
                              >+{{ item.operator.postOt }}</v-chip
                            >
                          </template>
                        </template>
                      </div>
                    </td>
                    <td>
                      <div class="d-flex ga-2">
                        <v-dialog width="500" height="450">
                          <template v-slot:activator="{ props }">
                            <v-btn
                              icon
                              size="default"
                              density="compact"
                              variant="plain"
                              v-bind="props"
                            >
                              <v-icon>mdi-playlist-edit</v-icon>
                            </v-btn>
                          </template>
                          <template v-slot:default="{ isActive }">
                            <EditArrangementMapItemView
                              :baseItems="arrangement.baseItems || []"
                              v-model="item.operator"
                              @close="() => (isActive.value = false)"
                              @delete="() => removeUpdatingItem(item)"
                            >
                            </EditArrangementMapItemView>
                          </template>
                        </v-dialog>
                        <v-btn
                          icon
                          size="default"
                          density="compact"
                          variant="plain"
                          @click="() => (item.operator = null)"
                        >
                          <v-icon>mdi-undo</v-icon>
                        </v-btn>
                      </div>
                    </td>
                  </tr>
                  <tr v-else-if="item.operator.$type === 'delete'" class="">
                    <td class="text-start text-truncated text-error text-decoration-line-through">
                      <span>{{ item.original?.name }}</span>
                    </td>
                    <td class="text-decoration-line-through text-disabled">
                      <template
                        v-for="baseItem in arrangement.baseItems?.filter(
                          (b) => b.id == item.operator!.baseItemId,
                        )"
                        :key="baseItem.id"
                      >
                        <div>
                          <div class="text-no-wrap text-truncated">{{ baseItem.name }}</div>
                          <div class="text-no-wrap text-truncated text-caption text-disabled">
                            {{ baseItem.from }}-{{ baseItem.to }}
                          </div>
                        </div>
                      </template>
                    </td>
                    <td class="text-decoration-line-through text-disabled">
                      <div class="d-flex ga-2">
                        <template v-if="item.operator.supportAutoAdd">
                          <template v-if="item.operator.isAutoAddByPost">
                            <v-chip density="compact" size="small">+N</v-chip>
                          </template>
                          <template v-else>
                            <v-chip density="compact" size="small">N+</v-chip>
                          </template>
                        </template>
                        <template v-else>
                          <template v-if="item.operator.preOt">
                            <v-chip density="compact" size="small"
                              >{{ item.operator.preOt }}+</v-chip
                            >
                          </template>
                          <template v-if="item.operator.postOt">
                            <v-chip density="compact" size="small"
                              >+{{ item.operator.postOt }}</v-chip
                            >
                          </template>
                        </template>
                      </div>
                    </td>
                    <td>
                      <v-btn
                        icon
                        size="default"
                        density="compact"
                        variant="plain"
                        @click="() => (item.operator = null)"
                      >
                        <v-icon>mdi-undo</v-icon>
                      </v-btn>
                    </td>
                  </tr>
                </template>
              </v-data-table>
              <v-divider></v-divider>
            </div>

            <div>
              <v-data-table
                :hide-default-footer="true"
                :items-per-page="-1"
                :headers="[
                  { title: '定义', key: 'name', sortable: false, align: 'start' },
                  { title: '操作', key: 'action', sortable: false, align: 'start', width: '142px' },
                ]"
                density="compact"
                :items="offItemModels"
              >
                <template v-slot:no-data>
                  <v-alert type="info" variant="outlined" width="300px" class="mx-auto mt-4">
                    当前还没有任何自定义休假项。请点击右上方的“添加”按钮，添加自定义休假项。
                  </v-alert>
                </template>
                <template v-slot:top>
                  <v-toolbar flat density="compact">
                    <v-toolbar-title class="text-body-1"> 自定义休假 </v-toolbar-title>
                    <CreateArrangementOffItemDialog
                      :name-check="checkOffItemName"
                      @save="(item) => offItemModels.push({ operator: item } as OffItemModel)"
                    >
                      <template #activator="{ props }">
                        <v-btn class="me-1" prepend-icon="mdi-plus" text="添加" v-bind="props">
                        </v-btn>
                      </template>
                    </CreateArrangementOffItemDialog>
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
                          <v-btn icon size="default" density="compact" variant="plain" @click="() => removeOffItem(item)">
                            <v-icon>mdi-close-circle-outline</v-icon>
                          </v-btn>
                        </td>
                      </tr>
                    </template>
                    <template v-else>
                      <tr>
                        <td
                          class="text-start text-truncated text-error text-decoration-line-through"
                        >
                          {{ item.operator.name }}
                        </td>
                        <td>
                          <v-btn
                            icon
                            size="default"
                            density="compact"
                            variant="plain"
                            @click="() => (item.operator = undefined)"
                          >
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
                        <v-btn icon size="default" density="compact" variant="plain" @click="() => removeOffItem(item)">
                          <v-icon>mdi-close-circle-outline</v-icon>
                        </v-btn>
                      </td>
                    </tr>
                  </template>
                </template>
              </v-data-table>
            </div>
          </div>
        </v-skeleton-loader>
      </div>
    </div>
  </div>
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
import EditArrangementMapItemView from './EditArrangementMapItemView.vue'
import { BusinessError } from '@/api/apiClient'
import CreateArrangementOffItemDialog from './CreateArrangementOffItemDialog.vue'

const props = defineProps<{
  arrangementId: string
}>()

const errorMessage = ref('')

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
  }
  catch (error) {
    if (error instanceof BusinessError) {
      errorMessage.value = `${error.message}. ${error.code}`
    } else if (error instanceof Error) {
      errorMessage.value = error.message
    } else {
      errorMessage.value = '请求异常'
    }
    return
  }
  finally {
    isLoading.value = false
  }
})

function removeCreatingItem(item: MapItemModel) {
  mapItemModels.value = mapItemModels.value.filter((i) => i != item)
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

function removeOffItem(item: OffItemModel) {
  //offItemModels.value = offItemModels.value.filter(i => i != item)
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

function checkOffItemName(name: string): boolean | string {
  if (offItemModels.value.some((i) => i.operator?.name === name || i.original?.name === name)) {
    return '名称已存在'
  }
  return true
}

async function saveArrangement() {
  if (!arrangement.value) return

  isLoading.value = true
  errorMessage.value = ''

  try {
    await apiClient.userApi.updateArrangementsById(arrangement.value.id!, {
      mapItems: mapItemModels.value
        .filter((i) => i.operator != null)
        .map((i) => i.operator! as SirloinUpsertMapItemDto),

      offItems: offItemModels.value.filter(i => i.operator != undefined).map(i => i.operator! as SirloinUpsertOffItemDto),
    } as SirloinUpdateArrangementRequest)
  } catch (error) {
    if (error instanceof BusinessError) {
      errorMessage.value = `${error.message}. ${error.code}`
    } else if (error instanceof Error) {
      errorMessage.value = error.message
    } else {
      errorMessage.value = '请求异常'
    }
    return
  } finally {
    isLoading.value = false
  }

  emit('close', true)
}
</script>
