const { test, expect } = require('@playwright/test');
const AxeBuilder = require('@axe-core/playwright').default;

test.describe('Accessibility Tests @a11y', () => {
  test('should not have any automatically detectable accessibility issues on home page', async ({ page }) => {
    await page.goto('/');
    
    const accessibilityScanResults = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
      .analyze();
    
    expect(accessibilityScanResults.violations).toEqual([]);
  });
  
  test('should have proper heading hierarchy', async ({ page }) => {
    await page.goto('/');
    
    const accessibilityScanResults = await new AxeBuilder({ page })
      .withTags(['best-practice'])
      .include('main')
      .analyze();
    
    const headingViolations = accessibilityScanResults.violations.filter(
      v => v.id === 'heading-order'
    );
    
    expect(headingViolations).toHaveLength(0);
  });
  
  test('should have accessible forms', async ({ page }) => {
    await page.goto('/');
    
    const accessibilityScanResults = await new AxeBuilder({ page })
      .withTags(['wcag2a'])
      .include('form')
      .analyze();
    
    const formViolations = accessibilityScanResults.violations.filter(
      v => v.id === 'label' || v.id === 'form-field-multiple-labels'
    );
    
    expect(formViolations).toHaveLength(0);
  });
  
  test('should have sufficient color contrast', async ({ page }) => {
    await page.goto('/');
    
    const accessibilityScanResults = await new AxeBuilder({ page })
      .withTags(['wcag2aa'])
      .analyze();
    
    const contrastViolations = accessibilityScanResults.violations.filter(
      v => v.id === 'color-contrast'
    );
    
    expect(contrastViolations).toHaveLength(0);
  });
  
  test('should have accessible images', async ({ page }) => {
    await page.goto('/');
    
    const accessibilityScanResults = await new AxeBuilder({ page })
      .withTags(['wcag2a'])
      .analyze();
    
    const imageViolations = accessibilityScanResults.violations.filter(
      v => v.id === 'image-alt'
    );
    
    expect(imageViolations).toHaveLength(0);
  });
  
  test('should be keyboard navigable', async ({ page }) => {
    await page.goto('/');
    
    // Tab through interactive elements
    await page.keyboard.press('Tab');
    
    // Check if focus is visible
    const focusedElement = await page.evaluate(() => {
      return document.activeElement.tagName;
    });
    
    expect(focusedElement).toBeTruthy();
  });
  
  test('should have proper ARIA labels', async ({ page }) => {
    await page.goto('/');
    
    const accessibilityScanResults = await new AxeBuilder({ page })
      .withTags(['wcag2a'])
      .analyze();
    
    const ariaViolations = accessibilityScanResults.violations.filter(
      v => v.id.includes('aria')
    );
    
    expect(ariaViolations).toHaveLength(0);
  });
  
  test('should generate detailed accessibility report', async ({ page }) => {
    await page.goto('/');
    
    const accessibilityScanResults = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'best-practice'])
      .analyze();
    
    // Save detailed report
    const fs = require('fs');
    const reportPath = 'reports/playwright/accessibility-report.json';
    fs.writeFileSync(reportPath, JSON.stringify(accessibilityScanResults, null, 2));
    
    console.log(`Accessibility report saved to ${reportPath}`);
    console.log(`Violations found: ${accessibilityScanResults.violations.length}`);
    console.log(`Passes: ${accessibilityScanResults.passes.length}`);
    console.log(`Incomplete: ${accessibilityScanResults.incomplete.length}`);
    
    expect(accessibilityScanResults.violations).toEqual([]);
  });
});

