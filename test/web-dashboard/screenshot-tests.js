const { chromium } = require('playwright');
const http = require('http');
const path = require('path');
const fs = require('fs');

// Check if server is running
function checkServer(port, name) {
    return new Promise((resolve) => {
        const req = http.get(`http://localhost:${port}`, { timeout: 3000 }, (res) => {
            resolve(true);
        });
        req.on('error', () => resolve(false));
        req.on('timeout', () => {
            req.destroy();
            resolve(false);
        });
    });
}

async function takeScreenshots() {
    console.log('🔍 Checking if servers are running...');
    
    // Check backend
    const backendRunning = await checkServer(1005, 'Backend');
    if (!backendRunning) {
        console.log('⚠️  Backend server (port 1005) is not running');
        console.log('   Please start it with: cd backend && node server.js');
    } else {
        console.log('✅ Backend server is running on port 1005');
    }
    
    // Check frontend
    const frontendRunning = await checkServer(1505, 'Frontend');
    if (!frontendRunning) {
        console.log('⚠️  Frontend server (port 1505) is not running');
        console.log('   Please start it with: cd frontend && npx vite --port 1505 --host');
        console.log('   Waiting 10 seconds for frontend to start...');
        await new Promise(resolve => setTimeout(resolve, 10000));
    } else {
        console.log('✅ Frontend server is running on port 1505');
    }
    
    console.log('\n🚀 Starting browser...');
    const browser = await chromium.launch({ headless: false });
    const context = await browser.newContext({
        viewport: { width: 1920, height: 1080 },
        locale: 'ar-SA'
    });
    const page = await context.newPage();

    const baseUrl = 'http://localhost:1505';
    const screenshots = [];

    try {
        // 1. Dashboard
        console.log('📄 Navigating to dashboard...');
        await page.goto(`${baseUrl}/`, { waitUntil: 'networkidle', timeout: 30000 });
        await page.waitForTimeout(2000);
        const dashboardPath = path.join(__dirname, 'screenshot-dashboard.png');
        await page.screenshot({ path: dashboardPath, fullPage: true });
        screenshots.push(dashboardPath);
        console.log(`✅ Saved: ${dashboardPath}`);

        // 2. Tests Page
        console.log('📄 Navigating to tests page...');
        await page.goto(`${baseUrl}/tests`, { waitUntil: 'networkidle', timeout: 30000 });
        await page.waitForTimeout(2000);
        const testsPath = path.join(__dirname, 'screenshot-tests.png');
        await page.screenshot({ path: testsPath, fullPage: true });
        screenshots.push(testsPath);
        console.log(`✅ Saved: ${testsPath}`);

        // 3. Reports Page
        console.log('📄 Navigating to reports page...');
        await page.goto(`${baseUrl}/reports`, { waitUntil: 'networkidle', timeout: 30000 });
        await page.waitForTimeout(2000);
        const reportsPath = path.join(__dirname, 'screenshot-reports.png');
        await page.screenshot({ path: reportsPath, fullPage: true });
        screenshots.push(reportsPath);
        console.log(`✅ Saved: ${reportsPath}`);

        // 4. Comparison Page
        console.log('📄 Navigating to comparison page...');
        await page.goto(`${baseUrl}/comparison`, { waitUntil: 'networkidle', timeout: 30000 });
        await page.waitForTimeout(2000);
        const comparisonPath = path.join(__dirname, 'screenshot-comparison.png');
        await page.screenshot({ path: comparisonPath, fullPage: true });
        screenshots.push(comparisonPath);
        console.log(`✅ Saved: ${comparisonPath}`);

        // 5. Monitoring Page
        console.log('📄 Navigating to monitoring page...');
        await page.goto(`${baseUrl}/monitoring`, { waitUntil: 'networkidle', timeout: 30000 });
        await page.waitForTimeout(2000);
        const monitoringPath = path.join(__dirname, 'screenshot-monitoring.png');
        await page.screenshot({ path: monitoringPath, fullPage: true });
        screenshots.push(monitoringPath);
        console.log(`✅ Saved: ${monitoringPath}`);

        // 6. Analysis Page
        console.log('📄 Navigating to analysis page...');
        await page.goto(`${baseUrl}/analysis`, { waitUntil: 'networkidle', timeout: 30000 });
        await page.waitForTimeout(2000);
        const analysisPath = path.join(__dirname, 'screenshot-analysis.png');
        await page.screenshot({ path: analysisPath, fullPage: true });
        screenshots.push(analysisPath);
        console.log(`✅ Saved: ${analysisPath}`);

        console.log(`\n✅ All screenshots saved! Total: ${screenshots.length}`);
        console.log('📸 Screenshots:');
        screenshots.forEach((p, i) => {
            console.log(`   ${i + 1}. ${path.basename(p)}`);
        });

    } catch (error) {
        console.error('❌ Error taking screenshots:', error.message);
    } finally {
        await browser.close();
    }
}

takeScreenshots().catch(console.error);

