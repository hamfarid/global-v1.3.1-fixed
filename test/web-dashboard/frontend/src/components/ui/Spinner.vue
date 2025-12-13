<script setup>
import { cn } from '@/lib/utils'

defineProps({
  size: {
    type: String,
    default: 'default',
    validator: (val) => ['sm', 'default', 'lg', 'xl'].includes(val)
  },
  variant: {
    type: String,
    default: 'default',
    validator: (val) => ['default', 'primary', 'white'].includes(val)
  },
  class: {
    type: String,
    default: ''
  }
})
</script>

<template>
  <div
    :class="cn(
      'inline-block animate-spin rounded-full border-2 border-solid border-current border-r-transparent motion-reduce:animate-[spin_1.5s_linear_infinite]',
      size === 'sm' && 'h-4 w-4',
      size === 'default' && 'h-6 w-6',
      size === 'lg' && 'h-8 w-8',
      size === 'xl' && 'h-12 w-12',
      variant === 'default' && 'text-muted-foreground',
      variant === 'primary' && 'text-primary',
      variant === 'white' && 'text-white',
      $props.class
    )"
    role="status"
    aria-label="جاري التحميل"
  >
    <span class="sr-only">جاري التحميل...</span>
  </div>
</template>

