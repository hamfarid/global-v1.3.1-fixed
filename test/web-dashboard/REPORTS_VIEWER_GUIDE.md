# 📊 دليل عارض التقارير - Reports Viewer Guide

## 📄 الملف
`test/web-dashboard/reports-viewer.html`

---

## ✨ المميزات

### 1️⃣ تصميم جميل ومتجاوب
- ✅ تصميم عصري بألوان جذابة
- ✅ متجاوب مع جميع الشاشات (Desktop, Tablet, Mobile)
- ✅ رسوم متحركة سلسة
- ✅ تأثيرات Hover تفاعلية

### 2️⃣ إحصائيات تفاعلية
- ✅ إجمالي الاختبارات: **53**
- ✅ اختبارات غير مدمرة: **52**
- ✅ اختبارات مدمرة: **1**
- ✅ نسبة الاكتمال: **100%**

### 3️⃣ تنظيم حسب الفئات
- 🔐 اختبارات الأمان المتقدمة (8)
- 🔒 اختبارات الأمان الأساسية (7)
- 🔎 اختبارات الاستطلاع والفحص (10)
- ⚡ اختبارات الأداء (4)
- 📊 اختبارات الحمل K6 (6)
- 🔬 اختبارات Nuclei (3)
- 🎭 اختبارات E2E وإمكانية الوصول (5)
- 🛠️ أدوات أخرى (4)

### 4️⃣ استدعاء البيانات الحية
- ✅ يستدعي البيانات من Backend تلقائياً
- ✅ يعمل بدون Backend (بيانات ثابتة)
- ✅ تحديث تلقائي للإحصائيات

---

## 🚀 كيفية الاستخدام

### الطريقة 1: فتح الملف مباشرة
```bash
# افتح الملف في المتصفح
start test/web-dashboard/reports-viewer.html
```

### الطريقة 2: من خلال المتصفح
1. افتح المتصفح
2. اذهب إلى: `file:///D:/APPS_AI/Global/global/test/web-dashboard/reports-viewer.html`

### الطريقة 3: مع Backend (للبيانات الحية)
1. تأكد من تشغيل Backend:
   ```bash
   cd test/web-dashboard
   docker-compose up -d
   ```
2. افتح الملف في المتصفح
3. ستُحدّث الإحصائيات تلقائياً من Backend

---

## 🎨 التصميم

### الألوان
- **Primary:** `#667eea` (بنفسجي)
- **Secondary:** `#764ba2` (بنفسجي داكن)
- **Success:** `#28a745` (أخضر)
- **Warning:** `#ffc107` (أصفر)
- **Danger:** `#dc3545` (أحمر)

### الخطوط
- **Font Family:** Segoe UI, Tahoma, Geneva, Verdana, sans-serif
- **Header:** 2.5em
- **Section Title:** 2em
- **Category Title:** 1.5em

### التأثيرات
- ✅ Gradient Background
- ✅ Box Shadows
- ✅ Hover Effects
- ✅ Fade In Animations
- ✅ Transform Transitions

---

## 📊 البيانات

### البيانات الثابتة (Static)
الصفحة تحتوي على جميع الـ 53 اختبار مُدرجة بشكل ثابت في HTML.

### البيانات الحية (Live)
عند توفر Backend، تُحدّث الإحصائيات تلقائياً:
```javascript
async function loadLiveData() {
    const response = await fetch('http://localhost:1005/api/tests');
    const data = await response.json();
    // تحديث الإحصائيات
}
```

---

## 🔧 التخصيص

### تغيير الألوان
```css
/* في قسم <style> */
background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
/* غيّر #667eea و #764ba2 إلى الألوان المطلوبة */
```

### إضافة فئة جديدة
```html
<div class="category-section">
    <div class="category-header">
        <h3>🆕 فئة جديدة</h3>
        <span class="count">X اختبارات</span>
    </div>
    <div class="tests-list">
        <div class="test-item">
            <div class="test-name">✅ اسم الاختبار</div>
            <div class="test-status">جاهز للتشغيل</div>
        </div>
    </div>
</div>
```

### تغيير الإحصائيات
```html
<div class="stat-card">
    <div class="icon">📊</div>
    <div class="number">XX</div>
    <div class="label">النص</div>
</div>
```

---

## 📱 التوافق

### المتصفحات المدعومة
- ✅ Chrome / Edge (Chromium)
- ✅ Firefox
- ✅ Safari
- ✅ Opera

### الأجهزة المدعومة
- ✅ Desktop (1920x1080+)
- ✅ Laptop (1366x768+)
- ✅ Tablet (768x1024)
- ✅ Mobile (375x667+)

---

## 🎯 الميزات التفاعلية

### 1. النقر على رأس الفئة
- يُظهر/يُخفي قائمة الاختبارات
- تأثير انتقالي سلس

### 2. Hover على البطاقات
- تأثير رفع (translateY)
- ظل أكبر
- تغيير لون الخلفية

### 3. تحميل البيانات الحية
- تلقائي عند فتح الصفحة
- يعمل في الخلفية
- لا يؤثر على الأداء

---

## ✅ ما تم إنجازه

- ✅ **صفحة HTML كاملة ومستقلة**
- ✅ **تصميم جميل ومتجاوب**
- ✅ **جميع الـ 53 اختبار مُدرجة**
- ✅ **إحصائيات تفاعلية**
- ✅ **استدعاء البيانات من Backend**
- ✅ **يعمل بدون Backend**
- ✅ **رسوم متحركة سلسة**
- ✅ **تأثيرات Hover**

---

**🎉 جاهز للاستخدام! 🎉**

