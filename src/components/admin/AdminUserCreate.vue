<script setup lang="ts">
import { onMounted, onUnmounted, reactive, ref } from 'vue'
import { BusinessError } from '@/api/authentication'
import type { SirloinCreateUserRequest } from '@/api/generated/adminApi'
import DrawerView from '@/components/DrawerView.vue'

const props = defineProps<{ createUser: (data: SirloinCreateUserRequest) => Promise<void> }>()
const emit = defineEmits<{ dismiss: [] }>()
const values: Record<keyof SirloinCreateUserRequest, string> = reactive({
  accountName: '',
  emailAddress: '',
  userDisplayName: '',
  staffAccount: '',
})
type Field = keyof typeof values

const fields: { key: Field; label: string; rule: (value: string) => string | true }[] = [
  {
    key: 'accountName',
    label: '账户名',
    rule: (value) => value.length <= 50 || '账户名最多 50 个字符。',
  },
  {
    key: 'emailAddress',
    label: '邮箱地址',
    rule: (value) =>
      (value.length <= 256 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) ||
      '请输入有效的邮箱地址，最多 256 个字符。',
  },
  {
    key: 'userDisplayName',
    label: '展示昵称',
    rule: (value) => value.length <= 10 || '展示昵称最多 10 个字符。',
  },
  {
    key: 'staffAccount',
    label: '中智员工账号',
    rule: (value) => /^[A-Z0-9]{9}$/.test(value) || '中智员工账号须为 9 位大写英文字母或数字。',
  },
]

const conflicts: Partial<Record<string, { field: Field; message: string }>> = {
  'SE:AccountNameInUsed': { field: 'accountName', message: '该账户名已被使用。' },
  'SE:EmailAddressInUsed': { field: 'emailAddress', message: '该邮箱已被使用。' },
  'SE:UserDisplayNameInUsed': { field: 'userDisplayName', message: '该展示昵称已被使用。' },
  'SE:UserStaffAccountInUsed': { field: 'staffAccount', message: '该中智员工账号已被绑定。' },
}

const fieldErrors = reactive<Partial<Record<Field, string[]>>>({})
const error = ref<unknown>(null)
const saving = ref(false)
const form = ref<{ validate: () => Promise<{ valid: boolean }> } | null>(null)
const closeButton = ref<{ $el: HTMLElement } | null>(null)
let active = true

function dismiss() {
  if (!saving.value) emit('dismiss')
}

async function submit() {
  if (saving.value || !form.value) return
  saving.value = true
  error.value = null
  for (const { key } of fields) delete fieldErrors[key]

  try {
    const { valid } = await form.value.validate()
    if (!valid || !active) return

    await props.createUser({
      accountName: values.accountName.trim(),
      emailAddress: values.emailAddress.trim(),
      userDisplayName: values.userDisplayName.trim(),
      staffAccount: values.staffAccount,
    })
  } catch (cause) {
    if (!active) return
    if (cause instanceof BusinessError) {
      const conflict = conflicts[cause.code]
      if (conflict) fieldErrors[conflict.field] = [conflict.message]

      for (const validation of cause.validationErrors) {
        for (const member of validation.members ?? []) {
          const field = fields.find(({ key }) => key.toLowerCase() === member.toLowerCase())
          if (field && validation.message) {
            fieldErrors[field.key] = [...(fieldErrors[field.key] ?? []), validation.message]
          }
        }
      }
      if (Object.keys(fieldErrors).length) return
    }
    error.value = cause
  } finally {
    saving.value = false
  }
}

onMounted(() => closeButton.value?.$el.focus())
onUnmounted(() => {
  active = false
})
</script>

<template>
  <DrawerView page-title="新建用户" :error="error" @keydown.esc.stop="dismiss">
    <template #prepend>
      <v-btn
        ref="closeButton"
        icon="mdi-arrow-left"
        aria-label="返回用户列表"
        :disabled="saving"
        @click="dismiss"
      />
    </template>

    <v-form id="admin-user-create" ref="form" validate-on="submit" @submit.prevent="submit">
      <v-text-field
        v-for="field in fields"
        :key="field.key"
        v-model="values[field.key]"
        :name="field.key"
        :label="field.label"
        :type="field.key === 'emailAddress' ? 'email' : 'text'"
        :rules="[
          (value: string) => !!value.trim() || `请输入${field.label}。`,
          (value: string) => field.rule(field.key === 'staffAccount' ? value : value.trim()),
        ]"
        :error-messages="fieldErrors[field.key]"
        :readonly="saving"
        autocomplete="off"
        variant="outlined"
        class="mb-2"
        required
        @update:model-value="delete fieldErrors[field.key]"
      />
    </v-form>

    <template #footer>
      <div class="d-flex justify-end ga-2 border-t pa-4">
        <v-btn :disabled="saving" variant="text" @click="dismiss">取消</v-btn>
        <v-btn type="submit" form="admin-user-create" color="primary" :loading="saving"
          >创建用户</v-btn
        >
      </div>
    </template>
  </DrawerView>
</template>
