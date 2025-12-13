<script setup>
import { ref, computed } from 'vue'
import { cn } from '@/lib/utils'

const props = defineProps({
  content: {
    type: String,
    default: ''
  },
  side: {
    type: String,
    default: 'top',
    validator: (val) => ['top', 'bottom', 'left', 'right'].includes(val)
  },
  delay: {
    type: Number,
    default: 200
  },
  class: {
    type: String,
    default: ''
  }
})

const isVisible = ref(false)
let showTimeout = null

const positionClasses = computed(() => {
  return {
    top: 'bottom-full left-1/2 -translate-x-1/2 mb-2',
    bottom: 'top-full left-1/2 -translate-x-1/2 mt-2',
    left: 'right-full top-1/2 -translate-y-1/2 ml-2',
    right: 'left-full top-1/2 -translate-y-1/2 mr-2'
  }[props.side]
})

function handleMouseEnter() {
  showTimeout = setTimeout(() => {
    isVisible.value = true
  }, props.delay)
}

function handleMouseLeave() {
  clearTimeout(showTimeout)
  isVisible.value = false
}
</script>

<template>
  <div 
    class="relative inline-block"
    @mouseenter="handleMouseEnter"
    @mouseleave="handleMouseLeave"
  >
    <slot />
    <Transition
      enter-active-class="transition duration-100 ease-out"
      enter-from-class="opacity-0 scale-95"
      enter-to-class="opacity-100 scale-100"
      leave-active-class="transition duration-75 ease-in"
      leave-from-class="opacity-100 scale-100"
      leave-to-class="opacity-0 scale-95"
    >
      <div
        v-if="isVisible && content"
        :class="cn(
          'absolute z-50 px-3 py-1.5 text-sm text-popover-foreground bg-popover border rounded-md shadow-md',
          'whitespace-nowrap',
          positionClasses,
          $props.class
        )"
      >
        {{ content }}
      </div>
    </Transition>
  </div>
</template>

