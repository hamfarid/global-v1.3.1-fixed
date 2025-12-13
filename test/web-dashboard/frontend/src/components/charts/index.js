export { default as ChartWrapper } from './ChartWrapper.vue'

// Chart color palettes
export const chartColors = {
  primary: {
    background: 'rgba(59, 130, 246, 0.5)',
    border: 'rgb(59, 130, 246)'
  },
  success: {
    background: 'rgba(34, 197, 94, 0.5)',
    border: 'rgb(34, 197, 94)'
  },
  warning: {
    background: 'rgba(234, 179, 8, 0.5)',
    border: 'rgb(234, 179, 8)'
  },
  destructive: {
    background: 'rgba(239, 68, 68, 0.5)',
    border: 'rgb(239, 68, 68)'
  },
  purple: {
    background: 'rgba(147, 51, 234, 0.5)',
    border: 'rgb(147, 51, 234)'
  },
  pink: {
    background: 'rgba(236, 72, 153, 0.5)',
    border: 'rgb(236, 72, 153)'
  }
}

// Gradient creator for charts
export function createGradient(ctx, colors) {
  const gradient = ctx.createLinearGradient(0, 0, 0, 400)
  gradient.addColorStop(0, colors.start)
  gradient.addColorStop(1, colors.end)
  return gradient
}

// Common chart datasets generator
export function createDataset(label, data, colorKey = 'primary') {
  const color = chartColors[colorKey]
  return {
    label,
    data,
    backgroundColor: color.background,
    borderColor: color.border,
    borderWidth: 2,
    tension: 0.4,
    fill: true,
    pointRadius: 4,
    pointHoverRadius: 6
  }
}

