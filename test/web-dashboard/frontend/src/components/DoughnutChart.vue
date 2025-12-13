<template>
  <canvas ref="chartCanvas"></canvas>
</template>

<script>
import { ref, onMounted, onUnmounted, watch, toRaw } from 'vue'
import { Chart, registerables } from 'chart.js'

Chart.register(...registerables)

export default {
  name: 'DoughnutChart',
  props: {
    data: {
      type: Object,
      required: true
    },
    options: {
      type: Object,
      default: () => ({})
    }
  },
  setup(props) {
    const chartCanvas = ref(null)
    let chartInstance = null

    const createChart = () => {
      if (chartInstance) {
        chartInstance.destroy()
      }

      if (!chartCanvas.value) return

      // Convert reactive data to plain object to avoid Chart.js recursion issues
      const rawData = JSON.parse(JSON.stringify(toRaw(props.data)))
      const rawOptions = JSON.parse(JSON.stringify(toRaw(props.options)))

      const ctx = chartCanvas.value.getContext('2d')
      chartInstance = new Chart(ctx, {
        type: 'doughnut',
        data: rawData,
        options: {
          responsive: true,
          maintainAspectRatio: false,
          ...rawOptions
        }
      })
    }

    onMounted(() => {
      createChart()
    })

    watch(() => props.data, () => {
      createChart()
    }, { deep: true })

    onUnmounted(() => {
      if (chartInstance) {
        chartInstance.destroy()
        chartInstance = null
      }
    })

    return {
      chartCanvas
    }
  }
}
</script>

<style scoped>
canvas {
  max-height: 300px;
}
</style>

