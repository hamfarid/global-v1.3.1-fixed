<script setup>
import { ref, provide, computed } from 'vue'
import { cn } from '@/lib/utils'

const props = defineProps({
  defaultValue: {
    type: String,
    default: ''
  },
  modelValue: {
    type: String,
    default: undefined
  },
  class: {
    type: String,
    default: ''
  }
})

const emit = defineEmits(['update:modelValue'])

const internalValue = ref(props.defaultValue)

const activeTab = computed({
  get() {
    return props.modelValue !== undefined ? props.modelValue : internalValue.value
  },
  set(value) {
    internalValue.value = value
    emit('update:modelValue', value)
  }
})

provide('tabs', {
  activeTab,
  setActiveTab: (value) => {
    activeTab.value = value
  }
})
</script>

<template>
  <div :class="cn('w-full', $props.class)">
    <slot />
  </div>
</template>

