<template>
  <v-card title="编辑映射项" :elevation="1">
    <template v-slot:append>
      <v-btn variant="flat" @click="emit('close', false)">取消</v-btn>
    </template>
    <v-card-text>
      <v-form ref="form" @submit.prevent="() => save()">
        <div class="d-flex flex-column ga-1">
          <template v-if="operator.$type === 'create'">
            <v-text-field
              v-model="currentName"
              label="名称"
              required
              maxlength="8"
              clearable
              counter
              autofocus
              :rules="[checkItemName]"
            ></v-text-field>
          </template>
          <ArrangementBaseItemSelect
            :items="baseItems"
            v-model="operator.baseItemId"
            label="对应系统班次"
            required
          >
          </ArrangementBaseItemSelect>
          <v-switch
            v-model="operator.supportAutoAdd"
            label="自动识别加班"
            density="compact"
            :rules="[checkSupportAutoAdd]"
          ></v-switch>
          <template v-if="operator.supportAutoAdd">
            <v-radio-group
              v-model="operator.isAutoAddByPost"
              inline
              density="compact"
              label="将‘+’后的数字识别为"
            >
              <v-radio label="早加班" :value="false" density="compact" class="mr-2"></v-radio>
              <v-radio label="晚加班" :value="true" density="compact"></v-radio>
            </v-radio-group>
          </template>
          <template v-else>
            <v-row>
              <v-col cols="6">
                <v-select
                  v-model="operator.preOt"
                  :items="overTimes"
                  label="早加班(小时)"
                  clearable
                  density="compact"
                ></v-select>
              </v-col>
              <v-col cols="6">
                <v-select
                  v-model="operator.postOt"
                  :items="overTimes"
                  label="晚加班(小时)"
                  clearable
                  density="compact"
                ></v-select>
              </v-col>
            </v-row>
          </template>
        </div>
      </v-form>
    </v-card-text>
    <v-card-actions class="ga-2">
      <v-btn color="error" variant="plain" v-if="!firstCreate" @click="remove"> 删除 </v-btn>
      <v-spacer></v-spacer>
      <v-btn variant="text" color="success" @click="save">保存</v-btn>
    </v-card-actions>
  </v-card>
</template>

<script setup lang="ts">
import type {
  SirloinBaseItemDto,
  SirloinCreateMapItemDto,
  SirloinUpdateMapItemDto,
  SirloinMapItemDto,
} from '@/api/generated/userApi'
import { ref, defineEmits, computed, onMounted } from 'vue'
import ArrangementBaseItemSelect from './ArrangementBaseItemSelect.vue'
import _ from 'lodash'

const props = defineProps<{
  modelValue?: SirloinCreateMapItemDto | SirloinUpdateMapItemDto | null
  baseItems: SirloinBaseItemDto[]
  original?: SirloinMapItemDto
}>()
const form = ref()

const operator = ref<SirloinUpdateMapItemDto | SirloinCreateMapItemDto>({
  $type: 'create',
  name: '',
  baseItemId: '',
  supportAutoAdd: false,
  isAutoAddByPost: false,
  preOt: null,
  postOt: null,
} as SirloinCreateMapItemDto)

const overTimes = [0.5, 1, 1.5, 2, 2.5, 3, 3.5, 4, 4.5, 5, 5.5, 6, 6.5, 7, 7.5]

const firstCreate = ref(false)

onMounted(() => {
  operator.value = createOperator()
})

function createOperator(): SirloinUpdateMapItemDto | SirloinCreateMapItemDto {
  if (props.modelValue == null) {
    if (props.original) {
      return {
        $type: 'update',
        id: props.original!.id,
        baseItemId: props.original!.baseItemId,
        supportAutoAdd: props.original!.supportAutoAdd,
        isAutoAddByPost: props.original!.isAutoAddByPost,
        preOt: props.original!.preOt,
        postOt: props.original!.postOt,
      } as SirloinUpdateMapItemDto
    } else {
      firstCreate.value = true
      return {
        $type: 'create',
        name: '',
        baseItemId: props.baseItems[0]!.id,
        supportAutoAdd: false,
        isAutoAddByPost: false,
        preOt: null,
        postOt: null,
      } as SirloinCreateMapItemDto
    }
  } else {
    return _.cloneDeep(props.modelValue)
  }
}

const emit = defineEmits<{
  (e: 'update:modelValue', value: SirloinCreateMapItemDto | SirloinUpdateMapItemDto): void
  (e: 'close', ok: boolean): void
  (
    e: 'delete',
    value: SirloinCreateMapItemDto | SirloinUpdateMapItemDto,
    fromModelValue: boolean,
  ): void
}>()

async function save() {
  const validateResult = await form.value.validate()
  if (validateResult.valid) {
    emit('update:modelValue', operator.value)
    emit('close', true)
  }
}

function remove() {
  if (!props.modelValue) {
    if (!firstCreate.value) {
      emit('delete', operator.value, false)
    }
  } else {
    emit('delete', operator.value, true)
  }

  emit('close', true)
}

function checkItemName(value: string | null): boolean | string {
  if (!value) {
    return '必填'
  }

  if (operator.value.supportAutoAdd) {
    if (value.indexOf('+') >= 0) {
      return '自动识别加班时，名称不能包含‘+’号'
    }
  }

  if (value.length > 8) {
    return '名称不能超过8个字符'
  }

  return true
}

const currentName = computed({
  get: () => {
    if (operator.value.$type == 'create') {
      return (operator.value as SirloinCreateMapItemDto).name
    } else {
      return props.original?.name
    }
  },
  set: (val: string | undefined) => {
    if (operator.value.$type == 'create') {
      ;(operator.value as SirloinCreateMapItemDto).name = val!
    } else {
      throw new Error('不能修改已存在映射项的名称')
    }
  },
})

function checkSupportAutoAdd(value: boolean) {
  if (value === true) {
    if (currentName.value) {
      if (currentName.value.indexOf('+') >= 0) {
        return '自动识别加班时，名称不能包含‘+’号'
      }
    }
  }
  return true
}
</script>
