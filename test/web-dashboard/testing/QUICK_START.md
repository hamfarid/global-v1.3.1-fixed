# 🚀 Playwright Quick Start Guide

## البدء السريع

### 1. الانتقال إلى مجلد الاختبارات
```bash
cd "D:\APPS_AI\Test Site\global - V1.3\test\web-dashboard\testing"
```

### 2. تشغيل الاختبارات

#### الاختبارات العادية:
```bash
npm run test:playwright
```

#### وضع Debug (موصى به للمبتدئين):
```bash
npm run test:playwright:debug
```
- يفتح Playwright Inspector تلقائياً
- يمكنك رؤية ما يحدث خطوة بخطوة
- مفيد لفهم كيفية عمل الاختبارات

#### وضع UI (واجهة تفاعلية):
```bash
npm run test:playwright:ui
```
- واجهة مستخدم جميلة
- يمكنك اختيار الاختبارات لتشغيلها
- عرض النتائج بشكل مرئي

#### مع المتصفح المرئي:
```bash
npm run test:playwright:headed
```
- يفتح المتصفح ويمكنك رؤية ما يحدث
- مفيد للتحقق من السلوك

---

## 📋 الاختبارات المتاحة

### 1. Dashboard UI Tests (10 اختبارات)
- تحميل Dashboard
- عرض علامات التبويب
- عرض الفئات
- حقول الإدخال
- الأزرار
- التصميم المتجاوب
- أخطاء Console
- Meta tags
- CSS styles
- العناصر القابلة للوصول

### 2. Test Execution Tests (9 اختبارات)
- إدخال URL
- عرض قائمة الاختبارات
- النقر على زر التشغيل
- عرض قسم الإخراج
- عرض حالة الاختبار
- معالجة URL غير صالح
- حالة التحميل
- إيقاف الاختبار
- عرض النتائج

### 3. API Integration Tests (8 اختبارات)
- جلب قائمة الاختبارات من API
- معالجة أخطاء API
- إرسال البيانات الصحيحة
- معالجة timeout
- عرض بيانات الاستجابة
- الطلبات المتزامنة
- إعادة المحاولة
- التحقق من تنسيق الاستجابة

---

## ⚙️ المتطلبات

### الخوادم المطلوبة:
- **Backend**: `http://localhost:1005`
- **Frontend**: `http://localhost:1051`

### الخوادم التلقائية:
Playwright سيحاول تشغيل الخوادم تلقائياً قبل الاختبارات. إذا كانت تعمل بالفعل، سيتم استخدامها.

### تشغيل يدوي (اختياري):
```bash
# Terminal 1: Backend
cd backend
npm start

# Terminal 2: Frontend
cd frontend
npm run dev

# Terminal 3: Tests
cd testing
npm run test:playwright
```

---

## 🔍 أوامر مفيدة

### عرض قائمة الاختبارات:
```bash
npx playwright test --list
```

### تشغيل اختبار محدد:
```bash
npx playwright test playwright-tests/01-dashboard-ui.spec.js
```

### عرض التقرير:
```bash
npx playwright show-report
```

### تشغيل في وضع debug لاختبار محدد:
```bash
npx playwright test playwright-tests/01-dashboard-ui.spec.js --debug
```

---

## 🐛 استكشاف الأخطاء

### المشكلة: الخادم لا يبدأ
**الحل**: شغّل الخوادم يدوياً قبل الاختبارات

### المشكلة: Timeout
**الحل**: 
- تأكد من أن الخوادم تعمل
- زد timeout في `playwright.config.js`

### المشكلة: Element not found
**الحل**: 
- استخدم `--headed` لرؤية ما يحدث
- راجع لقطات الشاشة في `test-results/`

---

## 📚 موارد إضافية

- [Playwright Documentation](https://playwright.dev)
- [Playwright Debugging](https://playwright.dev/docs/debug)
- [Playwright Best Practices](https://playwright.dev/docs/best-practices)

---

## ✅ نصائح

1. **ابدأ بـ debug mode**: يساعدك على فهم كيفية عمل الاختبارات
2. **استخدم UI mode**: أسهل طريقة لتشغيل الاختبارات
3. **راجع التقارير**: استخدم `npx playwright show-report` لعرض النتائج
4. **راجع لقطات الشاشة**: عند فشل الاختبار، راجع لقطات الشاشة في `test-results/`

---

**جاهز للبدء!** 🎉

