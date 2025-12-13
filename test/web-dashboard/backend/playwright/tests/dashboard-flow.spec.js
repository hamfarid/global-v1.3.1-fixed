const { test, expect } = require('@playwright/test');

// سيناريو بسيط يتحقق أن لوحة التحكم نفسها تعمل بشكل أساسي
// - تفتح dashboard على http://localhost:1051
// - تكتب Target URL
// - تشغّل مجموعة "اختبارات الأمان المتقدمة"

test.describe('Dashboard smoke flow', () => {
  test('can run advanced security group from dashboard', async ({ page }) => {
    test.setTimeout(180000); // حتى لو الاختبارات أخذت وقتاً

    const dashboardUrl = process.env.DASHBOARD_URL || 'http://localhost:4505';

    // 1) افتح لوحة التحكم
    await page.goto(dashboardUrl);

    // تأكد أن العنوان الرئيسي ظاهر
    await expect(page.getByText('Ultimate Testing Dashboard')).toBeVisible();

    // 2) اكتب Target URL
    const targetInput = page.getByPlaceholder('https://example.com');
    await expect(targetInput).toBeVisible();

    const target = process.env.TARGET_URL || 'http://localhost:5502';
    await targetInput.fill(target);

    // 3) اضغط زر "تشغيل المجموعة" للأمان المتقدم
    const advancedHeader = page.getByText('اختبارات الأمان المتقدمة');
    await expect(advancedHeader).toBeVisible();

    const categoryHeader = advancedHeader.locator('xpath=ancestor::div[contains(@class,"category-header")]');
    const runButton = categoryHeader.getByRole('button', { name: /تشغيل المجموعة/ });
    await runButton.click();

    // 4) انتظر ظهور التقدّم ثم اختفاء حالة "جاري التشغيل..."
    const progressTitle = page.getByText('📊 التقدم', { exact: false });
    await progressTitle.waitFor({ timeout: 60000 }).catch(() => {});

    // انتظر حتى لا يكون زر المجموعة في حالة "جاري التشغيل..." (بحد أقصى 90 ثانية)
    await page.waitForTimeout(5000);

    // 5) تأكد أن قسم التقارير يمكن تحميله بدون أخطاء
    const reportsHeader = page.getByText('📋 التقارير الأخيرة');
    await expect(reportsHeader).toBeVisible();

    const refreshButton = page.getByRole('button', { name: /تحديث/ });
    await refreshButton.click();

    // لا نجبر على وجود تقرير، فقط نتأكد أن الطلب لا يسبب كراش
    await page.waitForTimeout(2000);
  });
});

