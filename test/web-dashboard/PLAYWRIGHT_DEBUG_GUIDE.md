# Playwright Debug Guide

## ✅ تم إصلاح المشاكل

### 1. تثبيت @playwright/test
- ✅ تم تثبيت `@playwright/test` في المجلد الرئيسي
- ✅ تم تثبيت `@playwright/test` في مجلد `testing`

### 2. إصلاح monitoring.js
- ✅ تم إصلاح مشكلة `JSON.parse` في `monitoring.js`
- ✅ إضافة معالجة للأخطاء عند فشل تحليل JSON

### 3. إضافة سكريبتات جديدة
- ✅ `test:playwright:debug` - وضع debug
- ✅ `test:playwright:ui` - وضع UI
- ✅ `test:playwright:headed` - مع المتصفح المرئي

---

## 🚀 الأوامر المتاحة

### من مجلد `testing`:
```bash
cd "D:\APPS_AI\Test Site\global - V1.3\test\web-dashboard\testing"

# وضع debug (يفتح Playwright Inspector)
npm run test:playwright:debug

# وضع UI (واجهة Playwright)
npm run test:playwright:ui

# مع المتصفح المرئي
npm run test:playwright:headed

# الاختبارات العادية
npm run test:playwright
```

---

## ⚠️ ملاحظات مهمة

### 1. الخوادم التلقائية
- Playwright سيحاول تشغيل الخوادم تلقائياً (backend + frontend)
- إذا كانت الخوادم تعمل بالفعل، سيتم استخدامها
- Timeout: 3 دقائق لكل خادم

### 2. المنافذ المطلوبة
- **Backend**: `http://localhost:1005`
- **Frontend**: `http://localhost:1051`

### 3. إذا فشل البدء التلقائي
شغّل الخوادم يدوياً:

```bash
# Terminal 1: Backend
cd "D:\APPS_AI\Test Site\global - V1.3\test\web-dashboard\backend"
npm start

# Terminal 2: Frontend
cd "D:\APPS_AI\Test Site\global - V1.3\test\web-dashboard\frontend"
npm run dev

# Terminal 3: Playwright Tests
cd "D:\APPS_AI\Test Site\global - V1.3\test\web-dashboard\testing"
npm run test:playwright:debug
```

---

## 🔍 وضع Debug

### استخدام Playwright Inspector:
1. شغّل: `npm run test:playwright:debug`
2. سيتم فتح Playwright Inspector تلقائياً
3. يمكنك:
   - إيقاف الاختبار عند نقاط معينة
   - فحص DOM
   - تنفيذ أوامر في Console
   - خطوة بخطوة (Step over/into)

### أوامر مفيدة في Debug:
- `F10` - Step over
- `F11` - Step into
- `F8` - Continue
- `Ctrl+Shift+F5` - Restart

---

## 📝 الملفات المحدثة

1. ✅ `testing/package.json` - إضافة سكريبتات debug
2. ✅ `backend/monitoring.js` - إصلاح JSON.parse
3. ✅ `playwright-mcp.config.js` - زيادة timeout

---

## 🐛 استكشاف الأخطاء

### المشكلة: Timeout waiting for webServer
**الحل**:
- تأكد من أن المنافذ 1005 و 1051 متاحة
- شغّل الخوادم يدوياً قبل الاختبارات
- زد timeout في `playwright-mcp.config.js`

### المشكلة: Cannot find module '@playwright/test'
**الحل**:
```bash
cd "D:\APPS_AI\Test Site\global - V1.3\test\web-dashboard"
npm install @playwright/test --save-dev
```

### المشكلة: JSON parse error
**الحل**: تم إصلاحها في `monitoring.js`

---

## 📚 موارد إضافية

- [Playwright Debugging](https://playwright.dev/docs/debug)
- [Playwright Inspector](https://playwright.dev/docs/inspector)
- [Playwright UI Mode](https://playwright.dev/docs/test-ui-mode)

