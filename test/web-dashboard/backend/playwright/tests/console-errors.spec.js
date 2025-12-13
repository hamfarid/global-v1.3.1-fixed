const { test, expect } = require('@playwright/test');

// Simple regression-style check to ensure the home page does not emit console errors

test.describe('Console Errors & Warnings', () => {
  test('home page should not have console errors', async ({ page }) => {
    const messages = [];

    page.on('console', (msg) => {
      messages.push({ type: msg.type(), text: msg.text() });
    });

    await page.goto('/');
    await page.waitForLoadState('networkidle');

    const errors = messages.filter((m) => m.type === 'error');

    if (errors.length > 0) {
      console.log('Console errors detected:');
      for (const e of errors) {
        console.log(`- [${e.type}] ${e.text}`);
      }
    }

    expect(errors).toHaveLength(0);
  });
});

