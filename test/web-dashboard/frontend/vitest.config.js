import { defineConfig } from 'vitest/config'
import vue from '@vitejs/plugin-vue'
import { resolve } from 'path'

export default defineConfig({
  plugins: [vue()],
  test: {
    // Environment
    environment: 'happy-dom',
    
    // Globals for jest-like API (describe, it, expect)
    globals: true,
    
    // Setup files
    setupFiles: ['./tests/setup.js'],
    
    // Include patterns
    include: ['tests/**/*.{test,spec}.{js,ts,vue}'],
    
    // Exclude patterns
    exclude: ['node_modules', 'dist', '.git'],
    
    // Coverage configuration
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json', 'html', 'lcov'],
      reportsDirectory: './tests/coverage',
      exclude: [
        'node_modules',
        'tests',
        '**/*.config.js',
        '**/*.d.ts'
      ],
      thresholds: {
        lines: 80,
        functions: 80,
        branches: 80,
        statements: 80
      }
    },
    
    // Reporter
    reporters: ['default', 'html'],
    outputFile: {
      html: './tests/reports/index.html'
    },
    
    // Timeout
    testTimeout: 10000,
    hookTimeout: 10000,
    
    // Retry failed tests
    retry: 1,
    
    // Watch mode exclusions
    watchExclude: ['node_modules', 'dist']
  },
  
  resolve: {
    alias: {
      '@': resolve(__dirname, './src')
    }
  }
})

