<script setup>
import { Spinner } from './index'

defineProps({
  message: {
    type: String,
    default: 'جاري التحميل...'
  },
  fullScreen: {
    type: Boolean,
    default: false
  }
})
</script>

<template>
  <div 
    :class="[
      'flex items-center justify-center bg-background/80 backdrop-blur-sm z-50',
      fullScreen ? 'fixed inset-0' : 'absolute inset-0 rounded-lg'
    ]"
  >
    <div class="text-center">
      <Spinner size="lg" class="mx-auto mb-4" />
      <p class="text-sm text-muted-foreground">{{ message }}</p>
    </div>
  </div>
</template>

