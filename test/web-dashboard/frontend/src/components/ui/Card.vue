<script setup>
import { cn } from '@/lib/utils'

defineProps({
  class: {
    type: String,
    default: ''
  },
  variant: {
    type: String,
    default: 'default',
    validator: (val) => ['default', 'glass', 'gradient', 'bordered'].includes(val)
  },
  hover: {
    type: Boolean,
    default: false
  }
})
</script>

<template>
  <div
    :class="cn(
      'rounded-lg bg-card text-card-foreground',
      variant === 'default' && 'border shadow-sm',
      variant === 'glass' && 'glass',
      variant === 'gradient' && 'bg-gradient-to-br from-card to-muted border-0',
      variant === 'bordered' && 'border-2 border-primary/20',
      hover && 'transition-all duration-300 hover:shadow-lg hover:-translate-y-1',
      $props.class
    )"
  >
    <slot />
  </div>
</template>

