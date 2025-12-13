# 🔧 دليل الاتصال بالـ API

## ✅ حالة النظام

### Backend API
```
✅ يعمل على: http://localhost:4005
✅ Health Check: http://localhost:4005/api/health
✅ Tests Endpoint: http://localhost:4005/api/tests
✅ CORS: مفعّل
```

### Frontend
```
✅ يعمل على: http://localhost:4505
✅ API URL: http://localhost:4005/api
✅ Vite Dev Server: يعمل
```

---

## 🧪 اختبار الاتصال

### 1️⃣ اختبار Backend مباشرة

#### PowerShell:
```powershell
# Health Check
Invoke-RestMethod -Uri "http://localhost:4005/api/health"

# Get Tests List
$response = Invoke-RestMethod -Uri "http://localhost:4005/api/tests"
Write-Host "Tests Count: $($response.tests.Count)"

# Run Basic Security Test
$body = @{
    testId = "basic-security"
    targetUrl = "https://google.com"
} | ConvertTo-Json

$result = Invoke-RestMethod -Uri "http://localhost:4005/api/tests/run" `
    -Method POST `
    -Body $body `
    -ContentType "application/json"

Write-Host "Success: $($result.success)"
```

### 2️⃣ اختبار من المتصفح

افتح Console في المتصفح (F12) واكتب:

```javascript
// Test API Connection
fetch('http://localhost:4005/api/health')
  .then(r => r.json())
  .then(d => console.log('✅ API Connected:', d))
  .catch(e => console.error('❌ API Error:', e))

// Get Tests
fetch('http://localhost:4005/api/tests')
  .then(r => r.json())
  .then(d => console.log('✅ Tests:', d.tests.length))
  .catch(e => console.error('❌ Error:', e))

// Run Test
fetch('http://localhost:4005/api/tests/run', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    testId: 'basic-security',
    targetUrl: 'https://google.com'
  })
})
  .then(r => r.json())
  .then(d => console.log('✅ Test Result:', d))
  .catch(e => console.error('❌ Error:', e))
```

---

## 🔍 تشخيص المشاكل

### المشكلة 1: "Network Error" أو "Failed to fetch"

**السبب:**
- Backend غير يعمل
- CORS غير مفعّل
- Port خاطئ

**الحل:**
```powershell
# تحقق من حالة Containers
docker ps | findstr testing

# تحقق من logs
docker logs testing-backend --tail 20
docker logs testing-frontend --tail 20

# أعد تشغيل
docker-compose restart
```

### المشكلة 2: "404 Not Found"

**السبب:**
- Endpoint غير موجود
- مسار خاطئ

**الحل:**
```powershell
# تحقق من Endpoints المتاحة
Invoke-RestMethod -Uri "http://localhost:4005/api/health"
```

### المشكلة 3: "500 Internal Server Error"

**السبب:**
- خطأ في Backend
- ملف اختبار غير موجود

**الحل:**
```powershell
# شاهد الأخطاء
docker logs testing-backend --tail 50

# تحقق من ملفات الاختبارات
docker exec testing-backend ls -la /app/security-tests/
docker exec testing-backend ls -la /app/performance-tests/
```

---

## 📊 API Endpoints

### Health & Status
```
GET  /api/health              - Health check
GET  /api/tests               - قائمة الاختبارات
```

### Tests
```
POST /api/tests/run           - تشغيل اختبار
     Body: { testId, targetUrl }
```

### Reports
```
GET    /api/reports           - قائمة التقارير
GET    /api/reports/:filename - تقرير محدد
DELETE /api/reports/:filename - حذف تقرير
```

### Monitoring
```
GET /api/monitoring/metrics   - System metrics
GET /api/monitoring/logs      - Monitoring logs
GET /api/monitoring/stats     - Statistics
```

### Comparison
```
GET /api/comparison/all       - جميع المقارنات
```

### Analysis
```
POST /api/analysis/comprehensive - تحليل شامل
     Body: { targetUrl }
GET  /api/analysis/reports    - قائمة تقارير التحليل
```

### Errors
```
GET    /api/errors/stats      - إحصائيات الأخطاء
GET    /api/errors/recent     - الأخطاء الأخيرة
DELETE /api/errors/clear      - مسح السجلات
```

---

## 🚀 الاستخدام من Frontend

### في App.vue:
```javascript
const API_URL = 'http://localhost:4005/api'

// Get Tests
const response = await axios.get(`${API_URL}/tests`)
const tests = response.data.tests

// Run Test
const result = await axios.post(`${API_URL}/tests/run`, {
  testId: 'basic-security',
  targetUrl: 'https://google.com'
})
```

---

## ✅ التحقق من الاتصال

### Checklist:
- [ ] Backend يعمل: `docker ps | findstr testing-backend`
- [ ] Frontend يعمل: `docker ps | findstr testing-frontend`
- [ ] Health Check: `curl http://localhost:4005/api/health`
- [ ] Tests List: `curl http://localhost:4005/api/tests`
- [ ] CORS مفعّل: تحقق من headers
- [ ] Console نظيف: لا توجد أخطاء في F12

---

**إذا كانت جميع النقاط ✅، فالنظام يعمل بشكل صحيح!**

