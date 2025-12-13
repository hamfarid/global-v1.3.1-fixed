const { chromium } = require('playwright');

const pages = [
  { name: 'dashboard', url: 'http://localhost:1505/' },
  { name: 'tests', url: 'http://localhost:1505/tests' },
  { name: 'monitoring', url: 'http://localhost:1505/monitoring' },
  { name: 'comparison', url: 'http://localhost:1505/comparison' },
  { name: 'reports', url: 'http://localhost:1505/reports' },
  { name: 'settings', url: 'http://localhost:1505/settings' },
];

(async () => {
  console.log('🚀 Starting browser...');
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({
    viewport: { width: 1920, height: 1080 }
  });
  const page = await context.newPage();
  
  for (const pageInfo of pages) {
    console.log(`📄 Navigating to ${pageInfo.name}...`);
    try {
      await page.goto(pageInfo.url, { waitUntil: 'networkidle', timeout: 30000 });
      await page.waitForTimeout(2000);
      
      const filename = `screenshot-${pageInfo.name}.png`;
      await page.screenshot({ path: filename, fullPage: true });
      console.log(`✅ Saved: ${filename}`);
    } catch (error) {
      console.log(`❌ Error on ${pageInfo.name}: ${error.message}`);
    }
  }
  
  await browser.close();
  console.log('✅ Done!');
})();

