# 🔧 دليل حل المشاكل

## 🎯 المشاكل الشائعة والحلول

---

## 1️⃣ الاختبارات تفشل

### ✅ تم الحل!

**المشاكل التي كانت موجودة:**
1. مسارات خاطئة في `server.js`
2. Exit codes خاطئة في ملفات الاختبارات
3. Docker volumes configuration خاطئة

**الحل:**
- تم تحديث `TEST_DIR = __dirname` في `server.js`
- تم تحديث `process.exit(0)` في جميع الاختبارات
- تم تحديث `docker-compose.yml`

**الاختبارات التي تعمل الآن:**
- ✅ Basic Security Test
- ✅ Basic Performance Test

**كيفية الاختبار:**
```powershell
# من PowerShell
$body = @{
    testId = "basic-security"
    targetUrl = "https://google.com"
} | ConvertTo-Json

Invoke-RestMethod -Uri "http://localhost:4005/api/tests/run" `
    -Method POST `
    -Body $body `
    -ContentType "application/json"
```

---

## 2️⃣ مشكلة الاتصال بالـ API

### التشخيص:

#### A) تحقق من Backend
```powershell
# هل Backend يعمل؟
docker ps | findstr testing-backend

# Health Check
Invoke-RestMethod -Uri "http://localhost:4005/api/health"

# Logs
docker logs testing-backend --tail 20
```

#### B) تحقق من Frontend
```powershell
# هل Frontend يعمل؟
docker ps | findstr testing-frontend

# Logs
docker logs testing-frontend --tail 20
```

#### C) تحقق من CORS
افتح Console في المتصفح (F12) وابحث عن:
```
Access-Control-Allow-Origin
```

### الحل:

#### إذا كان Backend لا يعمل:
```powershell
docker-compose restart backend
```

#### إذا كان Frontend لا يعمل:
```powershell
docker-compose restart frontend
```

#### إذا كان CORS مشكلة:
تحقق من `backend/server.js`:
```javascript
app.use(cors()); // يجب أن يكون موجود
```

---

## 3️⃣ System Log لا يتحدث

### المشكلة:
تبويب "المراقبة" لا يعرض البيانات

### التشخيص:
```powershell
# اختبر Monitoring API
Invoke-RestMethod -Uri "http://localhost:4005/api/monitoring/stats"
Invoke-RestMethod -Uri "http://localhost:4005/api/monitoring/logs"
```

### الحل:

#### A) إذا كان API يعمل:
المشكلة في Frontend. تحقق من Console (F12):
```javascript
// في Console
console.log('API_URL:', API_URL)
```

#### B) إذا كان API لا يعمل:
تحقق من `backend/monitoring.js`:
```powershell
docker exec testing-backend ls -la /app/monitoring.js
```

#### C) إعادة تشغيل:
```powershell
docker-compose restart
```

---

## 4️⃣ المقارنة لا تعمل

### المشكلة:
تبويب "المقارنة" فارغ

### التشخيص:
```powershell
# اختبر Comparison API
Invoke-RestMethod -Uri "http://localhost:4005/api/comparison/all"
```

### الحل:

#### A) إذا كان API يُرجع `{}`
هذا طبيعي! لا توجد مقارنات بعد. لإنشاء مقارنة:
1. شغّل نفس الاختبار على موقعين مختلفين
2. النظام سيُنشئ مقارنة تلقائياً

#### B) إذا كان API لا يعمل:
تحقق من `backend/comparison.js`:
```powershell
docker exec testing-backend ls -la /app/comparison.js
```

---

## 5️⃣ صفحة الأخطاء فارغة

### المشكلة:
تبويب "الأخطاء" لا يعرض أخطاء

### التشخيص:
```powershell
# اختبر Errors API
Invoke-RestMethod -Uri "http://localhost:4005/api/errors/stats"
Invoke-RestMethod -Uri "http://localhost:4005/api/errors/recent"
```

### الحل:

#### A) إذا كان API يعمل:
هذا طبيعي! لا توجد أخطاء مسجلة بعد. لإنشاء أخطاء:
1. شغّل اختبار على موقع غير موجود
2. شغّل اختبار غير موجود
3. الأخطاء ستُسجل تلقائياً

#### B) إذا كان API لا يعمل:
تحقق من `backend/utils/error-logger.js`:
```powershell
docker exec testing-backend ls -la /app/utils/error-logger.js
```

---

## 6️⃣ Docker لا يعمل

### المشكلة:
Containers لا تعمل

### التشخيص:
```powershell
# حالة Containers
docker ps -a | findstr testing

# Logs
docker-compose logs
```

### الحل:

#### A) إعادة البناء:
```powershell
cd test/web-dashboard
docker-compose down
docker-compose build --no-cache
docker-compose up -d
```

#### B) حذف كل شيء وإعادة البناء:
```powershell
docker-compose down -v
docker system prune -a
docker-compose build --no-cache
docker-compose up -d
```

---

## 7️⃣ Port مشغول

### المشكلة:
```
Error: Port 4005 is already in use
```

### الحل:

#### A) إيقاف العملية:
```powershell
# ابحث عن العملية
netstat -ano | findstr :4005

# أوقف العملية (استبدل PID)
taskkill /PID <PID> /F
```

#### B) تغيير Port:
في `docker-compose.yml`:
```yaml
ports:
  - "4006:4005"  # استخدم 4006 بدلاً من 4005
```

---

## 🚀 الحل السريع لجميع المشاكل

```powershell
# 1. إيقاف كل شيء
cd test/web-dashboard
docker-compose down -v

# 2. إعادة البناء
docker-compose build --no-cache

# 3. التشغيل
docker-compose up -d

# 4. انتظر 10 ثواني
Start-Sleep -Seconds 10

# 5. تحقق من الحالة
docker ps | findstr testing

# 6. اختبر API
Invoke-RestMethod -Uri "http://localhost:4005/api/health"

# 7. افتح المتصفح
Start-Process "http://localhost:4505"
```

---

## 📚 ملفات التوثيق

- **[API_CONNECTION_GUIDE.md](API_CONNECTION_GUIDE.md)** - دليل الاتصال بالـ API
- **[FIX_TESTS_FAILURE.md](FIX_TESTS_FAILURE.md)** - حل مشكلة فشل الاختبارات
- **[ERROR_HANDLING_SYSTEM.md](ERROR_HANDLING_SYSTEM.md)** - نظام معالجة الأخطاء
- **[DOCKER_GUIDE.md](DOCKER_GUIDE.md)** - دليل Docker

---

**إذا استمرت المشكلة، راجع logs:**
```powershell
docker logs testing-backend --tail 100
docker logs testing-frontend --tail 100
```

