<script setup>
import { computed } from 'vue'
import { X, CheckCircle2, XCircle, AlertTriangle, Info } from 'lucide-vue-next'
import { cn } from '@/lib/utils'

const props = defineProps({
  toast: {
    type: Object,
    required: true
  }
})

const emit = defineEmits(['dismiss'])

const icons = {
  success: CheckCircle2,
  error: XCircle,
  warning: AlertTriangle,
  info: Info
}

const styles = {
  success: 'bg-success/10 border-success/30 text-success',
  error: 'bg-destructive/10 border-destructive/30 text-destructive',
  warning: 'bg-warning/10 border-warning/30 text-warning',
  info: 'bg-primary/10 border-primary/30 text-primary'
}

const icon = computed(() => icons[props.toast.type] || Info)
const style = computed(() => styles[props.toast.type] || styles.info)
</script>

<template>
  <div
    :class="cn(
      'pointer-events-auto relative flex w-full items-center justify-between space-x-4 space-x-reverse overflow-hidden rounded-lg border p-4 shadow-lg transition-all',
      'animate-slide-in-from-top',
      style
    )"
  >
    <div class="flex items-start gap-3">
      <component :is="icon" class="h-5 w-5 flex-shrink-0" />
      <div class="grid gap-1">
        <p v-if="toast.title" class="text-sm font-semibold">
          {{ toast.title }}
        </p>
        <p v-if="toast.message" class="text-sm opacity-90">
          {{ toast.message }}
        </p>
      </div>
    </div>
    <button
      @click="emit('dismiss')"
      class="absolute top-2 left-2 rounded-md p-1 opacity-70 transition-opacity hover:opacity-100"
    >
      <X class="h-4 w-4" />
    </button>
  </div>
</template>

