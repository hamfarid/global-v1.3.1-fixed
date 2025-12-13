<script setup>
import { cn } from '@/lib/utils'

defineProps({
  class: {
    type: String,
    default: ''
  }
})
</script>

<template>
  <div
    :class="cn(
      'inline-flex h-auto items-center justify-start gap-1 rounded-lg bg-muted p-1 text-muted-foreground flex-wrap',
      $props.class
    )"
  >
    <slot />
  </div>
</template>

