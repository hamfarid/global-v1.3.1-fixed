module.exports = {
  ci: {
    collect: {
      url: [
        'http://localhost:5502',
        'http://localhost:5502/about',
        'http://localhost:5502/contact',
        'http://localhost:5502/login',
        'http://localhost:5502/signup',
      ],
      numberOfRuns: 3,
      settings: {
        preset: 'desktop',
        throttling: {
          rttMs: 40,
          throughputKbps: 10240,
          cpuSlowdownMultiplier: 1,
        },
        screenEmulation: {
          mobile: false,
          width: 1920,
          height: 1080,
          deviceScaleFactor: 1,
          disabled: false,
        },
      },
    },
    assert: {
      assertions: {
        // Performance
        'categories:performance': ['error', { minScore: 0.9 }],
        'first-contentful-paint': ['warn', { maxNumericValue: 2000 }],
        'largest-contentful-paint': ['error', { maxNumericValue: 2500 }],
        'cumulative-layout-shift': ['error', { maxNumericValue: 0.1 }],
        'total-blocking-time': ['warn', { maxNumericValue: 300 }],
        'speed-index': ['warn', { maxNumericValue: 3000 }],
        'interactive': ['warn', { maxNumericValue: 3500 }],
        
        // Accessibility
        'categories:accessibility': ['error', { minScore: 0.95 }],
        'color-contrast': 'error',
        'image-alt': 'error',
        'label': 'error',
        'link-name': 'error',
        'button-name': 'error',
        'aria-allowed-attr': 'error',
        'aria-required-attr': 'error',
        'aria-valid-attr': 'error',
        'aria-valid-attr-value': 'error',
        'heading-order': 'warn',
        
        // Best Practices
        'categories:best-practices': ['error', { minScore: 0.9 }],
        'errors-in-console': 'warn',
        'no-vulnerable-libraries': 'error',
        'uses-http2': 'warn',
        'uses-passive-event-listeners': 'warn',
        'no-document-write': 'error',
        'geolocation-on-start': 'error',
        'notification-on-start': 'error',
        
        // SEO
        'categories:seo': ['warn', { minScore: 0.9 }],
        'document-title': 'error',
        'meta-description': 'warn',
        'http-status-code': 'error',
        'link-text': 'warn',
        'crawlable-anchors': 'warn',
        'robots-txt': 'warn',
        'hreflang': 'warn',
        'canonical': 'warn',
        
        // PWA (if applicable)
        'viewport': 'error',
        'themed-omnibox': 'warn',
        'maskable-icon': 'off',
        'installable-manifest': 'off',
        'service-worker': 'off',
        
        // Resource Hints
        'uses-rel-preconnect': 'warn',
        'uses-rel-preload': 'warn',
        
        // Images
        'modern-image-formats': 'warn',
        'uses-optimized-images': 'warn',
        'uses-responsive-images': 'warn',
        
        // JavaScript
        'unused-javascript': 'warn',
        'uses-long-cache-ttl': 'warn',
        'total-byte-weight': ['warn', { maxNumericValue: 1000000 }],
        
        // Fonts
        'font-display': 'warn',
        
        // Security
        'is-on-https': 'error',
        'uses-http2': 'warn',
      },
    },
    upload: {
      target: 'filesystem',
      outputDir: './reports/lighthouse',
      reportFilenamePattern: '%%PATHNAME%%-%%DATETIME%%.report.%%EXTENSION%%',
    },
  },
};

