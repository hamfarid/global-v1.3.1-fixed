# 🔄 دليل إعادة البناء - Rebuild Guide

**التاريخ:** 2025-11-20  
**الإصدار:** 1.0

---

## 🎯 متى تحتاج إعادة البناء؟

استخدم إعادة البناء عندما:
- ✅ تريد بداية نظيفة
- ✅ حدثت مشاكل في Docker
- ✅ تم تحديث التبعيات (package.json)
- ✅ تريد حذف البيانات القديمة
- ✅ الحاويات لا تعمل بشكل صحيح

---

## ⚡ الطريقة السريعة (سكريبت تلقائي)

### الخطوة 1: تشغيل Docker Desktop
```
1. افتح Docker Desktop
2. انتظر حتى تظهر الأيقونة الخضراء
3. تأكد أنه يعمل
```

### الخطوة 2: تشغيل السكريبت
```powershell
cd test/web-dashboard
.\rebuild-project.ps1
```

**انتهى!** 🎉

السكريبت سيقوم بـ:
1. ✅ فحص Docker
2. ✅ حذف البناء القديم
3. ✅ بناء صور جديدة
4. ✅ تشغيل الحاويات
5. ✅ تهيئة قاعدة البيانات
6. ✅ التحقق من الخدمات

---

## 🔧 الطريقة اليدوية (خطوة بخطوة)

### الخطوة 1: إيقاف وحذف البناء القديم

```powershell
cd test/web-dashboard

# إيقاف الحاويات
docker-compose down

# حذف كل شيء (صور، أحجام، شبكات)
docker-compose down --rmi all --volumes --remove-orphans

# حذف node_modules (اختياري)
Remove-Item -Recurse -Force backend/node_modules
Remove-Item -Recurse -Force frontend/node_modules
Remove-Item -Recurse -Force testing/node_modules
```

### الخطوة 2: بناء صور جديدة

```powershell
# بناء بدون cache (نظيف تماماً)
docker-compose build --no-cache

# أو بناء عادي (أسرع)
docker-compose build
```

### الخطوة 3: تشغيل الحاويات

```powershell
# تشغيل في الخلفية
docker-compose up -d

# أو تشغيل مع عرض السجلات
docker-compose up
```

### الخطوة 4: التحقق من الحالة

```powershell
# حالة الحاويات
docker-compose ps

# السجلات
docker-compose logs

# سجلات خدمة معينة
docker-compose logs backend
docker-compose logs frontend
```

### الخطوة 5: تهيئة قاعدة البيانات

```powershell
# داخل حاوية backend
docker-compose exec backend node database/init-db.js

# أو من خارج Docker
cd backend
node database/init-db.js
```

### الخطوة 6: اختبار الخدمات

```powershell
# Backend
curl http://localhost:4005/api/tests

# Frontend
curl http://localhost:4505

# أو افتح في المتصفح
start http://localhost:4505
```

---

## 🐛 حل المشاكل الشائعة

### المشكلة 1: Docker Desktop غير مشغل

**الخطأ:**
```
error during connect: ... dockerDesktopLinuxEngine
The system cannot find the file specified.
```

**الحل:**
```
1. افتح Docker Desktop
2. انتظر حتى يصبح جاهزاً (أيقونة خضراء في شريط المهام)
3. تحقق: docker ps
4. أعد المحاولة
```

### المشكلة 2: المنافذ مستخدمة

**الخطأ:**
```
Error: bind: address already in use
Port 4005 is already allocated
```

**الحل:**
```powershell
# ابحث عن العملية المستخدمة للمنفذ
netstat -ano | findstr :4005
netstat -ano | findstr :4505

# أوقف العملية (استبدل PID برقم العملية)
taskkill /PID <PID> /F

# أو غيّر المنافذ في docker-compose.yml
```

### المشكلة 3: فشل البناء

**الخطأ:**
```
ERROR [backend 3/5] RUN npm install
npm ERR! ...
```

**الحل:**
```powershell
# تنظيف Docker cache
docker system prune -a

# حذف node_modules
Remove-Item -Recurse -Force backend/node_modules
Remove-Item -Recurse -Force frontend/node_modules

# أعد البناء
docker-compose build --no-cache
```

### المشكلة 4: الحاوية تتوقف فوراً

**الخطأ:**
```
Container exited with code 1
```

**الحل:**
```powershell
# شاهد السجلات
docker-compose logs backend
docker-compose logs frontend

# شغّل الحاوية بشكل تفاعلي
docker-compose run backend sh
docker-compose run frontend sh

# تحقق من الأخطاء في package.json
```

### المشكلة 5: قاعدة البيانات مقفلة

**الخطأ:**
```
Error: SQLITE_BUSY: database is locked
```

**الحل:**
```powershell
# أوقف جميع الاتصالات
docker-compose restart backend

# أو احذف قاعدة البيانات وأعد إنشاءها
Remove-Item backend/database/test_results.db
docker-compose exec backend node database/init-db.js
```

### المشكلة 6: npm install فشل

**الخطأ:**
```
npm ERR! network timeout
npm ERR! network This is a problem related to network connectivity
```

**الحل:**
```powershell
# استخدم مرآة npm مختلفة
npm config set registry https://registry.npmjs.org/

# أو استخدم yarn
yarn install

# أو أعد المحاولة
npm install --verbose
```

---

## 📊 التحقق من النجاح

بعد إعادة البناء، تحقق من:

### 1. حالة الحاويات
```powershell
docker-compose ps
```

**المتوقع:**
```
NAME                    STATUS
web-dashboard-backend   Up
web-dashboard-frontend  Up
```

### 2. الخدمات تعمل
```powershell
# Backend
curl http://localhost:4005/api/tests

# Frontend
curl http://localhost:4505
```

**المتوقع:**
- Backend: JSON response مع قائمة الاختبارات
- Frontend: HTML page

### 3. قاعدة البيانات جاهزة
```powershell
# تحقق من وجود الملف
Test-Path backend/database/test_results.db

# استعلم
sqlite3 backend/database/test_results.db "SELECT name FROM sqlite_master WHERE type='table';"
```

**المتوقع:**
```
test_runs
test_results
analysis_runs
playwright_tests
test_statistics
issues_found
```

### 4. الاختبارات تعمل
```powershell
cd testing
npm install
node run-all-tests.js
```

**المتوقع:**
```
✅ Total Passed: 13
❌ Total Failed: 0
📈 Success Rate: 100%
```

---

## 🔄 أوامر مفيدة

### إدارة Docker

```powershell
# بدء الخدمات
docker-compose up -d

# إيقاف الخدمات
docker-compose down

# إعادة تشغيل
docker-compose restart

# إعادة تشغيل خدمة واحدة
docker-compose restart backend

# مشاهدة السجلات
docker-compose logs -f

# مشاهدة سجلات خدمة واحدة
docker-compose logs -f backend

# حالة الحاويات
docker-compose ps

# استخدام الموارد
docker stats

# تنظيف
docker system prune -a
```

### الدخول إلى الحاويات

```powershell
# Backend
docker-compose exec backend sh

# Frontend
docker-compose exec frontend sh

# تشغيل أمر داخل الحاوية
docker-compose exec backend node database/init-db.js
```

### إدارة قاعدة البيانات

```powershell
# تهيئة
docker-compose exec backend node database/init-db.js

# استعلام
docker-compose exec backend sqlite3 database/test_results.db "SELECT * FROM recent_test_runs LIMIT 5;"

# نسخ احتياطي
docker-compose exec backend cp database/test_results.db database/backup.db

# استعادة
docker-compose exec backend cp database/backup.db database/test_results.db
```

---

## 📚 الملفات المهمة

| الملف | الوصف |
|-------|-------|
| **docker-compose.yml** | تكوين Docker |
| **backend/Dockerfile** | صورة Backend |
| **frontend/Dockerfile** | صورة Frontend |
| **backend/package.json** | تبعيات Backend |
| **frontend/package.json** | تبعيات Frontend |
| **backend/database/schema.sql** | مخطط قاعدة البيانات |

---

## ⚠️ تحذيرات

### ⚠️ حذف البيانات
```powershell
# هذا الأمر يحذف كل شيء!
docker-compose down --rmi all --volumes --remove-orphans
```

**سيحذف:**
- ✅ جميع الصور
- ✅ جميع الأحجام (volumes)
- ✅ قاعدة البيانات
- ✅ السجلات

**احفظ نسخة احتياطية أولاً!**

### ⚠️ المنافذ
تأكد أن المنافذ غير مستخدمة:
- 4005 (Backend)
- 4505 (Frontend)

### ⚠️ الموارد
Docker يحتاج:
- RAM: 4GB على الأقل
- Disk: 10GB مساحة حرة
- CPU: 2 cores على الأقل

---

## 🎯 الخطوات التالية

بعد إعادة البناء الناجحة:

1. **شغّل الاختبارات:**
   ```powershell
   cd testing
   npm install
   node run-all-tests.js
   ```

2. **افتح Dashboard:**
   ```
   http://localhost:4505
   ```

3. **راجع التوثيق:**
   - كيفية_تشغيل_الاختبارات.md
   - README_TESTING.md
   - TESTING_GUIDE.md

4. **عالج المهام:**
   - TASK_LIST_COMPREHENSIVE.md

---

**🎉 إعادة البناء كاملة!** 🎉

**للمساعدة:**
- راجع TROUBLESHOOTING.md
- راجع السجلات: `docker-compose logs`
- تحقق من الحالة: `docker-compose ps`

