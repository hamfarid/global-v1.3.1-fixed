<script setup>
import { ref, onMounted, watch, onUnmounted } from 'vue'
import { Chart, registerables } from 'chart.js'
import { Card, CardHeader, CardTitle, CardContent, Spinner } from '@/components/ui'

Chart.register(...registerables)

const props = defineProps({
  type: {
    type: String,
    required: true,
    validator: (v) => ['line', 'bar', 'doughnut', 'pie', 'radar', 'polarArea'].includes(v)
  },
  data: {
    type: Object,
    required: true
  },
  options: {
    type: Object,
    default: () => ({})
  },
  title: {
    type: String,
    default: ''
  },
  loading: {
    type: Boolean,
    default: false
  },
  height: {
    type: String,
    default: '300px'
  }
})

const canvasRef = ref(null)
let chartInstance = null

// Deep clone to remove all Vue reactivity
function deepClone(obj) {
  if (obj === null || typeof obj !== 'object') return obj
  if (Array.isArray(obj)) return obj.map(item => deepClone(item))
  
  const cloned = {}
  for (const key in obj) {
    if (Object.prototype.hasOwnProperty.call(obj, key)) {
      cloned[key] = deepClone(obj[key])
    }
  }
  return cloned
}

function getDefaultOptions() {
  const baseOptions = {
    responsive: true,
    maintainAspectRatio: false,
    animation: {
      duration: 300
    },
    plugins: {
      legend: {
        position: 'bottom',
        rtl: true,
        labels: {
          font: {
            family: 'Cairo, sans-serif',
            size: 12
          },
          usePointStyle: true,
          padding: 20
        }
      },
      tooltip: {
        rtl: true,
        titleFont: {
          family: 'Cairo, sans-serif'
        },
        bodyFont: {
          family: 'Cairo, sans-serif'
        }
      }
    }
  }
  
  if (['line', 'bar'].includes(props.type)) {
    baseOptions.scales = {
      x: {
        ticks: {
          font: {
            family: 'Cairo, sans-serif'
          }
        },
        grid: {
          color: 'rgba(255, 255, 255, 0.1)'
        }
      },
      y: {
        beginAtZero: true,
        ticks: {
          font: {
            family: 'Cairo, sans-serif'
          }
        },
        grid: {
          color: 'rgba(255, 255, 255, 0.1)'
        }
      }
    }
  }
  
  return baseOptions
}

function createChart() {
  if (!canvasRef.value) return
  
  // Destroy existing chart
  if (chartInstance) {
    chartInstance.destroy()
    chartInstance = null
  }
  
  const ctx = canvasRef.value.getContext('2d')
  
  // Deep clone all data to remove Vue reactivity completely
  const chartData = deepClone(props.data)
  const chartOptions = deepClone({ ...getDefaultOptions(), ...props.options })
  
  chartInstance = new Chart(ctx, {
    type: props.type,
    data: chartData,
    options: chartOptions
  })
}

function updateChart() {
  // Simply recreate the chart to avoid any reactivity issues
  createChart()
}

// Debounce updates to prevent too many recreations
let updateTimeout = null
function debouncedUpdate() {
  if (updateTimeout) clearTimeout(updateTimeout)
  updateTimeout = setTimeout(updateChart, 100)
}

watch(() => props.data, debouncedUpdate, { deep: true })
watch(() => props.type, createChart)

onMounted(() => {
  createChart()
})

onUnmounted(() => {
  if (updateTimeout) clearTimeout(updateTimeout)
  if (chartInstance) {
    chartInstance.destroy()
    chartInstance = null
  }
})
</script>

<template>
  <Card>
    <CardHeader v-if="title" class="pb-2">
      <CardTitle class="text-base">{{ title }}</CardTitle>
    </CardHeader>
    <CardContent :class="title ? '' : 'pt-4'">
      <div 
        class="relative" 
        :style="{ height }"
      >
        <div 
          v-if="loading"
          class="absolute inset-0 flex items-center justify-center bg-background/80 z-10"
        >
          <Spinner size="lg" />
        </div>
        <canvas ref="canvasRef" />
      </div>
    </CardContent>
  </Card>
</template>

