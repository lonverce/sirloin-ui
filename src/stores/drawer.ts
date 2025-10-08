import { defineStore } from 'pinia'
import { ref, type Component } from 'vue'

export const useDrawerStore = defineStore('drawer', () => {
  const isOpen = ref(false)
  const content = ref<Component | null>(null)

  const open = (component: Component) => {
    content.value = component
    isOpen.value = true
  }

  const close = () => {
    isOpen.value = false
    content.value = null
  }

  return { isOpen, content, open, close }
})
