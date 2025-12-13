<script setup>
import { computed } from 'vue'
import { cn } from '@/lib/utils'

const props = defineProps({
  value: {
    type: Number,
    default: 0
  },
  max: {
    type: Number,
    default: 100
  },
  showValue: {
    type: Boolean,
    default: false
  },
  variant: {
    type: String,
    default: 'default',
    validator: (val) => ['default', 'success', 'warning', 'destructive'].includes(val)
  },
  size: {
    type: String,
    default: 'default',
    validator: (val) => ['sm', 'default', 'lg'].includes(val)
  },
  class: {
    type: String,
    default: ''
  }
})

const percentage = computed(() => {
  return Math.min(Math.max((props.value / props.max) * 100, 0), 100)
})

const sizeClasses = computed(() => {
  return {
    sm: 'h-1',
    default: 'h-2',
    lg: 'h-4'
  }[props.size]
})

const variantClasses = computed(() => {
  return {
    default: 'bg-primary',
    success: 'bg-success',
    warning: 'bg-warning',
    destructive: 'bg-destructive'
  }[props.variant]
})
</script>

<template>
  <div class="relative">
    <div
      :class="cn(
        'w-full overflow-hidden rounded-full bg-secondary',
        sizeClasses,
        $props.class
      )"
    >
      <div
        :class="cn(
          'h-full transition-all duration-500 ease-out rounded-full',
          variantClasses
        )"
        :style="{ width: `${percentage}%` }"
      />
    </div>
    <span 
      v-if="showValue" 
      class="absolute -top-6 left-1/2 -translate-x-1/2 text-xs font-medium text-muted-foreground"
    >
      {{ Math.round(percentage) }}%
    </span>
  </div>
</template>

