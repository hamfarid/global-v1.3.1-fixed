import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    // Environment
    environment: 'node',
    
    // Globals for jest-like API
    globals: true,
    
    // Setup files
    setupFiles: ['./tests/setup.js'],
    
    // Include patterns
    include: ['tests/**/*.{test,spec}.{js,ts}'],
    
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
        'k6',
        'playwright',
        'reports'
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
    
    // Timeout (longer for API tests)
    testTimeout: 30000,
    hookTimeout: 10000,
    
    // Retry failed tests
    retry: 1,
    
    // Concurrency
    pool: 'forks',
    poolOptions: {
      forks: {
        singleFork: true
      }
    }
  }
});
