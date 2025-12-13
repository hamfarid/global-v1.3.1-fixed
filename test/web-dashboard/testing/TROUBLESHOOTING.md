# 🔧 Playwright Troubleshooting Guide

## المشاكل الشائعة والحلول

### ❌ Error: Timed out waiting 180000ms from config.webServer

**السبب**: الخوادم لا تبدأ في الوقت المحدد أو المنافذ غير صحيحة.

**الحلول**:

#### 1. التحقق من المنافذ
```bash
# Frontend يجب أن يكون على المنفذ 1051
# Backend يجب أن يكون على المنفذ 1005

# التحقق من المنافذ المشغولة
netstat -ano | findstr ":1005 :1051"
```

#### 2. تشغيل الخوادم يدوياً
```bash
# Terminal 1: Backend
cd backend
npm start

# Terminal 2: Frontend
cd frontend
npm run dev

# Terminal 3: Tests
cd testing
npm run test:playwright:debug
```

#### 3. تعطيل webServer مؤقتاً
قم بتعليق webServer في `playwright.config.js`:

```javascript
// webServer: [
//   {
//     command: 'cd ../backend && npm start',
//     url: 'http://localhost:1005/api/health',
//     ...
//   },
//   ...
// ],
```

ثم شغّل الخوادم يدوياً قبل الاختبارات.

---

### ❌ Cannot find module '@playwright/test'

**الحل**:
```bash
cd testing
npm install @playwright/test
```

---

### ❌ Element not found / Timeout

**الحلول**:
1. استخدم `--headed` لرؤية ما يحدث:
   ```bash
   npm run test:playwright:headed
   ```

2. راجع لقطات الشاشة في `test-results/`

3. زد timeout في الاختبار:
   ```javascript
   test('my test', async ({ page }) => {
     test.setTimeout(120000); // 2 minutes
     // ...
   });
   ```

---

### ❌ JSON parse error

**تم إصلاحها**: تم إصلاح هذه المشكلة في `backend/monitoring.js`

---

### ❌ Port already in use

**الحل**:
```bash
# Windows: إيقاف العملية على المنفذ
netstat -ano | findstr :1005
taskkill /PID <PID> /F

netstat -ano | findstr :1051
taskkill /PID <PID> /F
```

---

## ✅ الإعدادات الصحيحة

### المنافذ:
- **Backend**: `http://localhost:1005`
- **Frontend**: `http://localhost:1051`

### الأوامر:
- **Backend**: `cd backend && npm start`
- **Frontend**: `cd frontend && npm run dev`

---

## 📝 نصائح

1. **ابدأ بالخوادم اليدوية**: إذا واجهت مشاكل مع webServer، شغّل الخوادم يدوياً
2. **استخدم --headed**: لرؤية ما يحدث في المتصفح
3. **راجع اللقطات**: عند فشل الاختبار، راجع لقطات الشاشة
4. **زد timeout**: إذا كانت الاختبارات بطيئة

---

## 🆘 إذا استمرت المشاكل

1. تحقق من أن Node.js محدث
2. احذف `node_modules` وأعد التثبيت
3. تحقق من أن جميع التبعيات مثبتة
4. راجع logs في `test-results/`

