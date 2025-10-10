<template>
  <v-dialog width="400" height="250" :persistent="false">
    <template #activator="{ props }">
      <slot :props="props" name="activator"></slot>
    </template>
    <template #default="{ isActive }">
      <v-card v-bind="$attrs" :elevation="2">
        <v-card-title>创建休假项</v-card-title>
        <v-card-text>
          <v-form ref="form" @submit.prevent="async () => await save(isActive)">
            <div class="d-flex flex-column ga-1">
              <v-text-field
                v-model="item.name"
                label="名称"
                required
                :rules="[checkName]"
                maxlength="8"
                clearable
                counter
              ></v-text-field>
            </div>
          </v-form>
        </v-card-text>
        <v-card-actions>
          <v-spacer></v-spacer>
          <v-btn text @click="() => (isActive.value = false)">取消</v-btn>
          <v-btn color="primary" text @click="async () => await save(isActive)">保存</v-btn>
        </v-card-actions>
      </v-card>
    </template>
  </v-dialog>
</template>
<script lang="ts" setup>
import { ref, defineProps, defineEmits, defineOptions, type Ref } from 'vue'
import { type SirloinCreateOffItemDto } from '@/api/generated/userApi'

defineOptions({ inheritAttrs: false })

const emits = defineEmits<{
  (e: 'save', item: SirloinCreateOffItemDto): void
}>()

const item = ref<SirloinCreateOffItemDto>({
  $type: 'create',
  name: '',
})

const props = defineProps<{
  nameCheck?: (v: string) => boolean | string
}>()

const checkName = (v: string) => {
  if (!v || v.length === 0) {
    return '名称不能为空'
  }

  if (props.nameCheck) {
    return props.nameCheck(v)
  }
  return true
}

const form = ref()

async function save(isActive: Ref<boolean, boolean>) {
  const validationResult = await form.value.validate()
  if (validationResult.valid) {
    emits('save', item.value)
    isActive.value = false
    item.value = {
      $type: 'create',
      name: '',
    }
  }
}
</script>
