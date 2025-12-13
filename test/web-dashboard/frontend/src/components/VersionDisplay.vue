<script setup>
import { computed } from 'vue'
import { Info } from 'lucide-vue-next'
import { Badge, Tooltip } from '@/components/ui'
import { APP_CONFIG } from '@/utils/constants'

const version = computed(() => APP_CONFIG.VERSION)
const buildDate = computed(() => {
  return new Date().toLocaleDateString('ar-SA', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  })
})
</script>

<template>
  <Tooltip :content="`Version ${version} - Built ${buildDate}`">
    <Badge variant="secondary" class="cursor-help">
      <Info class="h-3 w-3 ml-1" />
      v{{ version }}
    </Badge>
  </Tooltip>
</template>

