<template>
  <DrawerView :page-title="preview ? '排班预览' : '上传排班'" :error="pageError">
    <template v-slot:prepend>
      <v-btn icon :disabled="uploading" :aria-label="preview ? '返回上传表单' : '返回'" @click="goBack">
        <v-icon>mdi-chevron-left</v-icon>
      </v-btn>
    </template>
    <template #default>
      <v-form v-if="!preview && !uploadResponse" :disabled="preparingPreview" @submit.prevent="preparePreview">
        <div class="d-flex flex-column ga-4">
          <StoreInfoChips :model-value="arrangement" />

          <div>
            <h5 class="text-warning">温馨提示：</h5>
            <ol style="list-style-type: none;" class="text-caption">
              <li>1. 请确保上传的排班文件符合模板格式要求。</li>
              <li>2. 上传前请确认门店员工的准确性，如门店近期有员工变动，请重新同步门店配置。</li>
              <li>3. 上传后请及时登录中智系统核对排班信息，确保无误。</li>
            </ol>

          </div>
          <v-divider></v-divider>
          <v-select label="排班月份" v-model="selectedMonth" :items="arrangingMonths" item-title="title" item-value="value"
            prepend-icon="mdi-calendar" required :rules="[(v) => !!v || '请选择排班月份']" :loading="loading" />

          <v-file-input label="排班文件" v-model="excelFile" prepend-icon="mdi-file-excel" accept=".xlsx,.xls"
            :rules="[(v) => !!v || '请选择文件']" :error-messages="fileError" outlined required
            :loading="loading"></v-file-input>

          <v-select label="排班表" v-model="selectedSheet" :items="sheetNames" prepend-icon="mdi-table"
            :loading="loading" required :rules="[(v) => !!v || '请选择排班表']" :disabled="!sheetNames.length">
          </v-select>

          <v-btn color="success" :loading="loading" :disabled="loading" type="submit">
            预览排班
          </v-btn>
        </div>
      </v-form>

      <section v-else-if="preview" aria-label="排班预览" class="schedule-preview">
        <dl class="mb-4">
          <div class="d-flex flex-wrap ga-2 mb-1">
            <dt class="text-medium-emphasis">门店</dt>
            <dd>{{ preview.storeName || preview.schedule.storeId }}</dd>
          </div>
          <div class="d-flex flex-wrap ga-2 mb-1">
            <dt class="text-medium-emphasis">排班月份</dt>
            <dd>{{ preview.schedule.year }}年{{ preview.schedule.month }}月</dd>
          </div>
          <div class="d-flex flex-wrap ga-2">
            <dt class="text-medium-emphasis">工作表</dt>
            <dd>{{ preview.sheetName }}</dd>
          </div>
        </dl>

        <template v-if="previewStaff.length">
          <p class="font-weight-medium mb-3">本次将上传 {{ previewStaff.length }} 名员工的排班</p>
          <v-expansion-panels v-model="expandedEmployee" variant="accordion">
            <v-expansion-panel v-for="(staff, index) in previewStaff" :key="index" :value="index">
              <v-expansion-panel-title @click="keepEmployeeVisible($event, index)">
                {{ staff.staffName }}
              </v-expansion-panel-title>
              <v-expansion-panel-text v-if="expandedEmployee === index">
                <SchedulePreviewCalendar
                  :year="preview.schedule.year"
                  :month="preview.schedule.month"
                  :days="preview.previewDays[index]!"
                />
              </v-expansion-panel-text>
            </v-expansion-panel>
          </v-expansion-panels>
        </template>
        <v-alert v-else type="warning" variant="tonal">未读取到员工排班（0 人）</v-alert>
      </section>

      <v-empty-state v-else icon="$success">
        <template v-slot:media>
          <v-icon color="success"></v-icon>
        </template>

        <template v-slot:headline>
          <div class="text-h5">
            上传成功
          </div>
        </template>

        <template v-slot:title>
          <div class="text-body-1">
            {{ uploadResponse?.storeName }}第{{ uploadResponse?.saveCount }}次上传
          </div>
        </template>

        <template v-slot:text>
          <div class="text-medium-emphasis text-caption">
            排班已成功上传到中智系统(<a
              :href="`https://dearhomie.lorealchina.com/roster/user/login?cid=${uploadResponse?.useStaffAccount}`"
              target="_blank">点击查看)</a>，您可以跳转访问以校对排班信息。
          </div>
        </template>

        <template v-slot:actions>
          <v-btn variant="tonal" @click="emit('close', true)">
            返回
          </v-btn>
        </template>
      </v-empty-state>
    </template>
    <template v-if="preview" #footer>
      <div class="schedule-preview-actions">
        <ErrorAlert v-if="uploadError" :error="uploadError" />
        <div class="d-flex justify-end flex-wrap ga-2">
          <v-btn :disabled="uploading" @click="goBack">返回修改</v-btn>
          <v-btn color="success" variant="flat" :loading="uploading" :disabled="uploading || !previewStaff.length"
            @click="confirmUpload">确认上传</v-btn>
        </div>
      </div>
    </template>
  </DrawerView>
</template>

<script lang="ts" setup>
import DrawerView from './DrawerView.vue'
import { computed, nextTick, onMounted, ref, shallowRef, watch } from 'vue'
import readXlsxFile, { readSheetNames } from 'read-excel-file'
import ErrorAlert from './ErrorAlert.vue'
import SchedulePreviewCalendar from './SchedulePreviewCalendar.vue'
import StoreInfoChips from './StoreInfoChips.vue'
import type {
  SirloinArrangementListDto,
  SirloinUploadWorkScheduleResponse,
} from '@/api/generated/userApi'
import { apiClient } from '@/api'
import { readWorkingSchedule } from '@/utils/LorealWorkingSchedule'

const props = defineProps<{
  arrangement: SirloinArrangementListDto
}>()

const pageError = ref<unknown>()
const uploadError = ref<unknown>()

const emit = defineEmits<{
  (e: 'close', b: boolean): void
}>()

const excelFile = ref<File | null>(null)
const fileError = ref('')
const readingFile = ref(false)
const preparingPreview = ref(false)
const uploading = ref(false)
const loading = computed(() => readingFile.value || preparingPreview.value || uploading.value)
const uploadResponse = ref<SirloinUploadWorkScheduleResponse | undefined>()
const preview = shallowRef<ReturnType<typeof readWorkingSchedule> & {
  storeName: string | null
  sheetName: string
}>()
const previewStaff = computed(() => preview.value?.schedule.personalSchedules ?? [])
const expandedEmployee = ref<number>()
const sheetNames = ref<string[]>([])
const selectedSheet = ref<string | null>(null)

const arrangingMonths = computed(() => {
  const { firstMonth, secondMonth } = generateTwoMonths()
  return [createItemForSelect(firstMonth), createItemForSelect(secondMonth)]
})

const selectedMonth = ref<Date>()
let previewRevision = 0

watch([excelFile, selectedSheet, selectedMonth, () => props.arrangement.id], () => {
  previewRevision++
  clearPreview()
  pageError.value = undefined
}, { flush: 'sync' })

onMounted(() => {
  // 默认选择第一个月份
  const arrangingMonthsValue = arrangingMonths.value
  if (arrangingMonthsValue.length > 0) {
    selectedMonth.value = arrangingMonthsValue[0]!.value
  }
})

watch(excelFile, async (file, _, onCleanup) => {
  let isCurrent = true
  onCleanup(() => {
    isCurrent = false
  })

  selectedSheet.value = null
  sheetNames.value = []
  fileError.value = ''
  readingFile.value = !!file
  if (!file) {
    return
  }

  try {
    const names = await readSheetNames(file)
    if (isCurrent) {
      sheetNames.value = names
      if (!names.length) {
        fileError.value = '此文件中没有找到工作表'
      }
    }
  } catch {
    if (isCurrent) {
      fileError.value = '无法读取文件，请选择正确的 Excel 文件'
    }
  } finally {
    if (isCurrent) {
      readingFile.value = false
    }
  }
}, { flush: 'sync' })

function clearPreview() {
  preview.value = undefined
  uploadError.value = undefined
}

function goBack() {
  if (uploading.value) return
  if (preview.value) {
    clearPreview()
    return
  }
  emit('close', !!uploadResponse.value)
}

async function keepEmployeeVisible(event: MouseEvent, index: number) {
  const title = event.currentTarget
  await nextTick()
  if (expandedEmployee.value === index && title instanceof HTMLElement) {
    title.scrollIntoView({ block: 'nearest' })
  }
}

async function preparePreview(validation: PromiseLike<{ valid: boolean }>) {
  if (loading.value || preview.value || fileError.value) {
    return
  }

  const file = excelFile.value
  const sheetName = selectedSheet.value
  const date = selectedMonth.value
  const arrangementId = props.arrangement.id!
  const revision = previewRevision
  pageError.value = undefined
  preparingPreview.value = true
  try {
    const { valid } = await validation
    if (!valid || !file || !sheetName || !date || revision !== previewRevision) {
      return
    }

    const rows = await readXlsxFile(file, { sheet: sheetName })
    const currentArrangement = await apiClient.userApi.getArrangementsById(arrangementId)
    if (revision !== previewRevision) {
      return
    }

    const parsed = readWorkingSchedule(currentArrangement, date.getFullYear(), date.getMonth() + 1, rows)
    expandedEmployee.value = parsed.schedule.personalSchedules.length ? 0 : undefined
    preview.value = {
      ...parsed,
      storeName: currentArrangement.storeName ?? props.arrangement.storeName,
      sheetName,
    }
  } catch (error) {
    if (revision === previewRevision) {
      pageError.value = error
    }
  } finally {
    preparingPreview.value = false
  }
}

async function confirmUpload() {
  const schedule = preview.value?.schedule
  if (uploading.value || !schedule?.personalSchedules?.length) {
    return
  }

  uploadError.value = undefined
  uploading.value = true
  try {
    uploadResponse.value = await apiClient.userApi.createSchedules(schedule)
    clearPreview()
  } catch (error) {
    if (preview.value?.schedule === schedule) {
      uploadError.value = error
    }
  } finally {
    uploading.value = false
  }
}

/**
 * 生成两个月份
 * 如果今天日期 >= 23，则从下个月开始算起
 * 否则从当月开始算起
 */
function generateTwoMonths(): { firstMonth: Date; secondMonth: Date } {
  const today = new Date()
  const currentDate = today.getDate()

  let firstMonth: Date
  let secondMonth: Date

  // 如果今天日期 >= 23，从下个月开始
  if (currentDate >= 23) {
    firstMonth = new Date(today.getFullYear(), today.getMonth() + 1, 1)
    secondMonth = new Date(today.getFullYear(), today.getMonth() + 2, 1)
  } else {
    // 否则从当月开始
    firstMonth = new Date(today.getFullYear(), today.getMonth(), 1)
    secondMonth = new Date(today.getFullYear(), today.getMonth() + 1, 1)
  }

  return { firstMonth, secondMonth }
}

function createItemForSelect(date: Date): { title: string; value: Date } {
  const year = date.getFullYear()
  const month = (date.getMonth() + 1).toString().padStart(2, '0')
  return {
    title: `${year}年${month}月`,
    value: date,
  }
}
</script>

<style scoped>
.schedule-preview,
.schedule-preview-actions {
  overflow-wrap: anywhere;
}

.schedule-preview :deep(.v-expansion-panel-text__wrapper) {
  padding: 0 0 0.5rem;
}

.schedule-preview-actions {
  padding: 0.75rem 1rem calc(0.75rem + env(safe-area-inset-bottom, 0px));
  border-top: thin solid rgba(var(--v-border-color), var(--v-border-opacity));
}
</style>
