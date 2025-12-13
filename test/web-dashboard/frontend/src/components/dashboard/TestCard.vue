<script setup>
import { computed } from 'vue'
import { Play, CheckCircle2, XCircle, AlertCircle, Loader2 } from 'lucide-vue-next'
import { Card, Button, Badge } from '@/components/ui'
import { cn } from '@/lib/utils'

const props = defineProps({
  test: {
    type: Object,
    required: true
  },
  running: {
    type: Boolean,
    default: false
  },
  result: {
    type: Object,
    default: null
  }
})

const emit = defineEmits(['run'])

const statusIcon = computed(() => {
  if (props.running) return Loader2
  if (!props.result) return null
  
  switch (props.result.status) {
    case 'passed': return CheckCircle2
    case 'failed': return XCircle
    case 'warning': return AlertCircle
    default: return null
  }
})

const statusColor = computed(() => {
  if (props.running) return 'text-primary animate-spin'
  if (!props.result) return ''
  
  switch (props.result.status) {
    case 'passed': return 'text-success'
    case 'failed': return 'text-destructive'
    case 'warning': return 'text-warning'
    default: return ''
  }
})

const categoryColors = {
  Security: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400',
  Performance: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400',
  Recon: 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400',
  Network: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400',
  E2E: 'bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400',
  Other: 'bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400'
}

const categoryColor = computed(() => 
  categoryColors[props.test.category] || categoryColors.Other
)
</script>

<template>
  <Card 
    class="p-4 transition-all duration-200"
    :class="{
      'border-primary/50 bg-primary/5': running,
      'border-success/50 bg-success/5': result?.status === 'passed',
      'border-destructive/50 bg-destructive/5': result?.status === 'failed',
      'border-warning/50 bg-warning/5': result?.status === 'warning'
    }"
  >
    <div class="flex items-center justify-between gap-4">
      <div class="flex items-center gap-3 flex-1 min-w-0">
        <!-- Status Icon -->
        <div 
          v-if="statusIcon"
          class="flex-shrink-0"
        >
          <component :is="statusIcon" :class="cn('h-5 w-5', statusColor)" />
        </div>
        <div 
          v-else
          class="w-2 h-2 rounded-full bg-muted-foreground/30 flex-shrink-0"
        />
        
        <!-- Test Info -->
        <div class="min-w-0 flex-1">
          <p class="font-medium truncate">{{ test.name }}</p>
          <p v-if="test.description" class="text-sm text-muted-foreground truncate">
            {{ test.description }}
          </p>
          <p v-if="result?.timestamp" class="text-xs text-muted-foreground mt-1">
            آخر تشغيل: {{ new Date(result.timestamp).toLocaleString('ar-SA') }}
          </p>
        </div>
      </div>
      
      <!-- Actions -->
      <div class="flex items-center gap-2 flex-shrink-0">
        <Badge :class="categoryColor" variant="secondary">
          {{ test.category }}
        </Badge>
        <Button 
          size="sm" 
          variant="outline"
          :disabled="running"
          @click="emit('run')"
        >
          <Loader2 v-if="running" class="h-4 w-4 animate-spin" />
          <Play v-else class="h-4 w-4" />
        </Button>
      </div>
    </div>
    
    <!-- Result Details -->
    <div 
      v-if="result && !running" 
      class="mt-3 pt-3 border-t border-border"
    >
      <div v-if="result.error" class="text-sm text-destructive">
        {{ result.error }}
      </div>
      <div v-else-if="result.result" class="text-sm text-muted-foreground">
        <pre class="font-mono text-xs bg-muted p-2 rounded overflow-x-auto max-h-32">{{ 
          typeof result.result === 'object' 
            ? JSON.stringify(result.result, null, 2) 
            : result.result 
        }}</pre>
      </div>
    </div>
  </Card>
</template>

