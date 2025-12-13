# 🚀 دليل التثبيت - Ultimate Security Testing Dashboard

**الإصدار:** 1.0 (Clean Version)  
**التاريخ:** 2025-11-21  
**الحالة:** ✅ جاهز للاستخدام

---

## 📋 المتطلبات

### Backend:
- Python 3.8+
- pip

### Frontend:
- Node.js 16+
- npm أو yarn

---

## 🔧 خطوات التثبيت

### 1. تثبيت Backend

```bash
# الانتقال إلى مجلد backend
cd backend

# تثبيت المكتبات
pip install -r requirements.txt

# تشغيل Backend
python app.py
```

**Backend سيعمل على:** http://localhost:4005

---

### 2. تثبيت Frontend

```bash
# الانتقال إلى مجلد frontend
cd frontend

# تثبيت المكتبات
npm install

# تشغيل Frontend
npm run dev
```

**Frontend سيعمل على:** http://localhost:1051

---

### 3. استخدام Docker (اختياري)

```bash
# بناء وتشغيل جميع الخدمات
docker-compose up --build

# أو في الخلفية
docker-compose up -d --build
```

**الخدمات:**
- Frontend: http://localhost:1051
- Backend: http://localhost:4005

---

## 📦 المكتبات المطلوبة

### Backend (Python):
```
flask
flask-cors
requests
validators
dnspython
python-whois
beautifulsoup4
```

### Frontend (Vue 3):
```
vue@3
vite
axios
chart.js
vue-chartjs
jspdf
jspdf-autotable
```

---

## 🎯 المميزات

### ✅ التحليل الأولي الشامل:
- DNS Analyzer
- IP Analyzer
- SSL/TLS Analyzer
- Performance Analyzer
- Tech Stack Analyzer
- Security Analyzer

### ✅ الاختبارات (43 اختبار):
- اختبارات الأمان
- اختبارات الأداء
- اختبارات E2E
- اختبارات الحمل
- اختبارات الثغرات

### ✅ المراقبة:
- رسوم بيانية (3 أنواع)
- بطاقات Metrics
- سجل الأنشطة
- تحديث تلقائي

### ✅ المقارنة:
- مقارنة التقارير
- رسوم بيانية
- جدول تفصيلي
- توصيات ذكية

### ✅ التصدير:
- PDF
- JSON
- CSV

---

## 🔍 الاختبار

### اختبار Backend:
```bash
cd backend
python -m pytest tests/
```

### اختبار Frontend:
```bash
cd frontend
npm run test
```

---

## 🐛 حل المشاكل

### Backend لا يعمل:
1. تأكد من تثبيت Python 3.8+
2. تأكد من تثبيت جميع المكتبات
3. تحقق من المنفذ 4005

### Frontend لا يعمل:
1. تأكد من تثبيت Node.js 16+
2. احذف node_modules وأعد التثبيت
3. تحقق من المنفذ 1051

### Docker لا يعمل:
1. تأكد من تشغيل Docker
2. احذف الحاويات القديمة
3. أعد البناء بـ --no-cache

---

## 📚 التوثيق

- **START_HERE.md** - دليل البداية
- **QUICK_START.md** - دليل سريع
- **TESTING_GUIDE.md** - دليل الاختبارات
- **TROUBLESHOOTING.md** - حل المشاكل

---

## 🎉 ملاحظات

- هذه نسخة نظيفة بدون node_modules
- يجب تثبيت المكتبات قبل التشغيل
- جميع الملفات الأساسية موجودة
- الحجم: 3.1 MB فقط!

---

**تم إنشاؤه بواسطة:** Manus AI Agent  
**التاريخ:** 2025-11-21

