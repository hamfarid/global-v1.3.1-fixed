<script setup>
import { computed } from 'vue'
import { Card, CardContent } from '@/components/ui'
import { cn } from '@/lib/utils'

const props = defineProps({
  title: {
    type: String,
    required: true
  },
  value: {
    type: [Number, String],
    required: true
  },
  icon: {
    type: [Object, Function],
    default: null
  },
  variant: {
    type: String,
    default: 'default',
    validator: (v) => ['default', 'success', 'warning', 'destructive'].includes(v)
  },
  trend: {
    type: Object,
    default: null // { value: 10, direction: 'up' }
  }
})

const variantStyles = computed(() => {
  const styles = {
    default: {
      icon: 'bg-primary/10 text-primary',
      value: 'text-foreground'
    },
    success: {
      icon: 'bg-success/10 text-success',
      value: 'text-success'
    },
    warning: {
      icon: 'bg-warning/10 text-warning',
      value: 'text-warning'
    },
    destructive: {
      icon: 'bg-destructive/10 text-destructive',
      value: 'text-destructive'
    }
  }
  return styles[props.variant]
})
</script>

<template>
  <Card class="hover-lift transition-all duration-300">
    <CardContent class="p-4">
      <div class="flex items-center justify-between">
        <div>
          <p class="text-sm text-muted-foreground">{{ title }}</p>
          <p :class="cn('text-3xl font-bold', variantStyles.value)">
            {{ value }}
          </p>
          <div v-if="trend" class="flex items-center gap-1 mt-1">
            <span 
              :class="trend.direction === 'up' ? 'text-success' : 'text-destructive'"
              class="text-xs font-medium"
            >
              {{ trend.direction === 'up' ? '↑' : '↓' }} {{ trend.value }}%
            </span>
            <span class="text-xs text-muted-foreground">من الفترة السابقة</span>
          </div>
        </div>
        <div 
          v-if="icon"
          :class="cn('p-3 rounded-full', variantStyles.icon)"
        >
          <component :is="icon" class="h-6 w-6" />
        </div>
      </div>
    </CardContent>
  </Card>
</template>

