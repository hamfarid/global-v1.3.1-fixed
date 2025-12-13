<script setup>
import { computed } from 'vue'
import { cva } from 'class-variance-authority'
import { cn } from '@/lib/utils'
import { AlertCircle, CheckCircle2, Info, AlertTriangle, XCircle } from 'lucide-vue-next'

const props = defineProps({
  variant: {
    type: String,
    default: 'default',
    validator: (val) => ['default', 'destructive', 'success', 'warning', 'info'].includes(val)
  },
  title: {
    type: String,
    default: ''
  },
  dismissible: {
    type: Boolean,
    default: false
  },
  class: {
    type: String,
    default: ''
  }
})

const emit = defineEmits(['dismiss'])

const alertVariants = cva(
  'relative w-full rounded-lg border p-4 [&>svg~*]:pr-7 [&>svg+div]:translate-y-[-3px] [&>svg]:absolute [&>svg]:right-4 [&>svg]:top-4 [&>svg]:text-foreground',
  {
    variants: {
      variant: {
        default: 'bg-background text-foreground',
        destructive: 'border-destructive/50 text-destructive dark:border-destructive [&>svg]:text-destructive bg-destructive/10',
        success: 'border-success/50 text-success dark:border-success [&>svg]:text-success bg-success/10',
        warning: 'border-warning/50 text-warning dark:border-warning [&>svg]:text-warning bg-warning/10',
        info: 'border-primary/50 text-primary dark:border-primary [&>svg]:text-primary bg-primary/10',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  }
)

const classes = computed(() => {
  return cn(alertVariants({ variant: props.variant }), props.class)
})

const iconComponent = computed(() => {
  const icons = {
    default: Info,
    destructive: XCircle,
    success: CheckCircle2,
    warning: AlertTriangle,
    info: AlertCircle
  }
  return icons[props.variant]
})
</script>

<template>
  <div :class="classes" role="alert">
    <component :is="iconComponent" class="h-4 w-4" />
    <div class="flex items-start justify-between">
      <div>
        <h5 v-if="title" class="mb-1 font-medium leading-none tracking-tight">
          {{ title }}
        </h5>
        <div class="text-sm [&_p]:leading-relaxed">
          <slot />
        </div>
      </div>
      <button 
        v-if="dismissible" 
        @click="emit('dismiss')"
        class="absolute top-2 left-2 rounded-md p-1 text-current opacity-70 transition-opacity hover:opacity-100"
      >
        <XCircle class="h-4 w-4" />
      </button>
    </div>
  </div>
</template>

