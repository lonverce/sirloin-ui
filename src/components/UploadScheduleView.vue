<template>
  <DrawerView page-title="上传排班" :error="pageError">
    <template v-slot:prepend>
      <v-btn @click="emit('close', !!uploadResponse)" icon :loading="loading">
        <v-icon>mdi-chevron-left</v-icon>
      </v-btn>
    </template>
    <template v-if="!uploadResponse" #default>

      <v-form ref="form" @submit.prevent="handleSubmit">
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
            :rules="[checkFileAvailable]" @update:model-value="handleFileChanged" outlined required
            :loading="loading"></v-file-input>

          <v-select label="排班表" v-model="sheetInfo.selectedSheet" :items="sheetInfo.sheetNames" prepend-icon="mdi-table"
            :loading="loading" required :rules="[(v) => !!v || '请选择排班表']" :disabled="!sheetInfo.canSelectSheet">
          </v-select>

          <v-btn color="success" :loading="loading" type="submit">
            开始上传
          </v-btn>
        </div>
      </v-form>
    </template>
    <template v-else #default>
      <v-empty-state icon="$success">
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
  </DrawerView>
</template>

<script lang="ts" setup>
import DrawerView from './DrawerView.vue'
import { computed, onMounted, ref } from 'vue'
import readXlsxFile from 'read-excel-file'
import { readSheetNames } from 'read-excel-file'
import StoreInfoChips from './StoreInfoChips.vue'
import type { SirloinArrangementListDto, SirloinUploadWorkScheduleResponse } from '@/api/generated/userApi'
import { apiClient } from '@/api'
import { readWorkingSchedule } from '@/utils/LorealWorkingSchedule'

const props = defineProps<{
  arrangement: SirloinArrangementListDto
}>()

const pageError = ref<unknown>()

const emit = defineEmits<{
  (e: 'close', b: boolean): void
}>()

const excelFile = ref(null)
const loading = ref(false)
const uploadResponse = ref<SirloinUploadWorkScheduleResponse | undefined>()
const sheetInfo = ref<{
  sheetNames: string[]
  selectedSheet?: string
  canSelectSheet: boolean
}>({
  sheetNames: [],
  canSelectSheet: false,
})

const arrangingMonths = computed(() => {
  const { firstMonth, secondMonth } = generateTwoMonths()
  return [createItemForSelect(firstMonth), createItemForSelect(secondMonth)]
})

const selectedMonth = ref<Date>()

const form = ref()

onMounted(() => {
  // 默认选择第一个月份
  const arrangingMonthsValue = arrangingMonths.value
  if (arrangingMonthsValue.length > 0) {
    selectedMonth.value = arrangingMonthsValue[0]!.value
  }
})

// eslint-disable-next-line @typescript-eslint/no-explicit-any
async function checkFileAvailable(file: any) {
  if (!file) {
    return '请选择文件'
  }

  loading.value = true
  try {
    // 获取所有工作表信息
    const sheetNames = await readSheetNames(file)

    if (sheetNames.length === 0) {
      return '此文件中没有找到工作表'
    }

    return true
  } catch (error) {
    console.error('readSheetNames error', error)
    return '无法读取文件，请选择正确的Excel文件'
  } finally {
    loading.value = false
  }
}

async function handleFileChanged() {
  console.log('file changed', excelFile.value)

  const file = excelFile.value
  if (!file) {
    sheetInfo.value = {
      sheetNames: [],
      canSelectSheet: false,
    }
    return
  }

  loading.value = true
  // 获取所有工作表信息
  const sheetNames = await readSheetNames(file)

  sheetInfo.value = {
    sheetNames,
    canSelectSheet: true,
  }
  loading.value = false
}

async function handleSubmit() {
  if (!form.value) {
    return
  }

  const validationResult = await form.value.validate()
  if (!validationResult.valid) {
    return
  }

  if (!selectedMonth.value) {
    pageError.value = '请选择排班月份'
    return
  }

  const year = selectedMonth.value.getFullYear()
  const month = selectedMonth.value.getMonth() + 1

  pageError.value = null
  loading.value = true
  try {
    // 读取选中的工作表内容
    const rows = await readXlsxFile(excelFile.value!, { sheet: sheetInfo.value.selectedSheet! })
    console.log('读取到的行数', rows.length)

    const currentArrangement = await apiClient.userApi.getArrangementsById(props.arrangement.id!)
    const schedule = readWorkingSchedule(currentArrangement, year, month, rows)
    console.log('解析得到的排班数据', schedule)

    uploadResponse.value = await apiClient.userApi.createSchedules(schedule)
  }
  catch (error) {
    console.error('handleSubmit error', error)
    pageError.value = error
  } finally {
    loading.value = false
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
