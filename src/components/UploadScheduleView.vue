<template>
  <DrawerView page-title="上传排班" :error="pageError">
    <template v-slot:prepend>
      <v-btn @click="emit('close', false)" icon>
        <v-icon>mdi-chevron-left</v-icon>
      </v-btn>
    </template>
    <template #default>
      <v-form ref="form">
        <div class="d-flex flex-column ga-8">
          <div>
            <v-chip prepend-icon="mdi-home" color="primary">{{ `${arrangement.brand}-${arrangement.storeName}`
            }}</v-chip>
          </div>
          <div>

          </div>
        </div>
      </v-form>
    </template>
  </DrawerView>
</template>

<script lang="ts" setup>
import DrawerView from './DrawerView.vue';
import { ref } from 'vue'
import type {
  SirloinArrangementListDto
} from '@/api/generated/userApi'

defineProps<{
  arrangement: SirloinArrangementListDto
}>()

const pageError = ref<unknown>()

const emit = defineEmits<{
  (e: 'close', b: boolean): void
}>()

const form = ref()
</script>