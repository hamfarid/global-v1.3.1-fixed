<script setup>
import { cn } from '@/lib/utils'

defineProps({
  class: {
    type: String,
    default: ''
  },
  maxHeight: {
    type: String,
    default: '300px'
  }
})
</script>

<template>
  <div
    :class="cn(
      'relative overflow-auto',
      $props.class
    )"
    :style="{ maxHeight }"
  >
    <slot />
  </div>
</template>

