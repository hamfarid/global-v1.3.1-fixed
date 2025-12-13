const { chromium } = require('playwright');

(async () => {
  console.log('🚀 Starting browser...');
  const browser = await chromium.launch({ headless: false });
  const context = await browser.newContext();
  const page = await context.newPage();
  
  console.log('📄 Navigating to Tests page...');
  await page.goto('http://localhost:1505/tests', { waitUntil: 'networkidle' });
  await page.waitForTimeout(2000);
  
  // Take screenshot
  console.log('📸 Taking screenshot...');
  await page.screenshot({ path: 'screenshot-tests-page.png', fullPage: true });
  console.log('✅ Screenshot saved: screenshot-tests-page.png');
  
  // Enter URL and try to run a test
  console.log('🔗 Entering URL...');
  const urlInput = await page.locator('input[type="url"]');
  if (await urlInput.count() > 0) {
    await urlInput.fill('https://google.com');
    console.log('✅ URL entered');
  } else {
    console.log('❌ URL input not found');
  }
  
  await page.waitForTimeout(1000);
  await page.screenshot({ path: 'screenshot-tests-with-url.png', fullPage: true });
  
  // Click run all button
  console.log('▶️ Clicking Run All...');
  const runAllBtn = await page.locator('button:has-text("تشغيل الكل")');
  if (await runAllBtn.count() > 0 && await runAllBtn.isEnabled()) {
    await runAllBtn.click();
    console.log('✅ Run All clicked');
    
    // Wait and take screenshots during test run
    for (let i = 1; i <= 5; i++) {
      await page.waitForTimeout(2000);
      await page.screenshot({ path: `screenshot-running-${i}.png`, fullPage: true });
      console.log(`📸 Screenshot ${i} saved`);
    }
  } else {
    console.log('❌ Run All button not enabled or not found');
  }
  
  console.log('✅ Done! Keeping browser open for 30 seconds...');
  await page.waitForTimeout(30000);
  
  await browser.close();
})();

