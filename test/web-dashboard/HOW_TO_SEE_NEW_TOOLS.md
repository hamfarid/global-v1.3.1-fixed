# 🎯 كيفية رؤية الأدوات الجديدة في Dashboard

**التاريخ:** 2025-11-20  
**الحالة:** ✅ جاهز

---

## ✅ تم إضافة 5 أدوات قوية جديدة!

| الأداة | الاختبارات | القسم في الواجهة |
|--------|------------|------------------|
| **🔍 Nuclei** | 3 اختبارات | اختبارات Nuclei (فحص الثغرات) |
| **🔍 OWASP ZAP** | 1 اختبار | اختبارات OWASP ZAP (DAST) |
| **🌐 Nmap** | 1 اختبار | اختبارات Nmap (فحص الشبكة) |
| **💉 SQLMap** | 1 اختبار | اختبارات SQLMap (SQL Injection) |
| **📡 Kismet** | 1 اختبار | اختبارات Kismet (الشبكات اللاسلكية) |

**إجمالي:** 7 اختبارات جديدة

---

## 📋 خطوات رؤية الأدوات الجديدة:

### 1️⃣ افتح Dashboard
```
http://localhost:4505
```

### 2️⃣ انقر على تبويب "🧪 الاختبارات"
في الشريط العلوي، ستجد 4 تبويبات:
- 🔍 التحليل الأولي
- **🧪 الاختبارات** ← انقر هنا
- 📊 المراقبة
- 🔍 المقارنة

### 3️⃣ اسحب للأسفل لرؤية الأقسام الجديدة

ستجد الأقسام التالية بالترتيب:

#### الأقسام القديمة (موجودة من قبل):
1. 🔒 اختبارات الأمان المتقدمة
2. 🔐 اختبارات الأمان الأساسية
3. ⚡ اختبارات الأداء
4. 🎭 اختبارات E2E وإمكانية الوصول
5. 📊 اختبارات الحمل (Load Testing)

#### الأقسام الجديدة (مضافة الآن):
6. **🔍 اختبارات Nuclei (فحص الثغرات)** ← جديد!
   - Basic Nuclei Scan
   - Advanced Nuclei Scan
   - Custom Templates Scan

7. **🔍 اختبارات OWASP ZAP (DAST)** ← جديد!
   - Basic ZAP Scan

8. **🌐 اختبارات Nmap (فحص الشبكة)** ← جديد!
   - Network & Port Scan

9. **💉 اختبارات SQLMap (SQL Injection)** ← جديد!
   - SQL Injection Scan

10. **📡 اختبارات Kismet (الشبكات اللاسلكية)** ← جديد!
    - Wireless Network Scan

11. ⚠️ اختبارات التدمير (خطيرة!)

---

## 🔄 إذا لم تظهر الأدوات الجديدة:

### الحل 1: Hard Refresh (إعادة تحميل قوية)
```
Windows/Linux: Ctrl + Shift + R
Mac: Cmd + Shift + R
```

### الحل 2: مسح الـ Cache
1. افتح Developer Tools (F12)
2. انقر بزر الماوس الأيمن على زر Refresh
3. اختر "Empty Cache and Hard Reload"

### الحل 3: نافذة تصفح خاص
```
Chrome: Ctrl + Shift + N
Firefox: Ctrl + Shift + P
Edge: Ctrl + Shift + N
```

### الحل 4: إعادة تشغيل Docker
```bash
cd test/web-dashboard
docker-compose restart frontend
```

---

## 🧪 كيفية استخدام الأدوات الجديدة:

### 🔍 Nuclei
1. اختر أحد الاختبارات الثلاثة
2. أدخل URL الهدف (مثل: https://example.com)
3. اضغط "▶️ تشغيل"
4. انتظر النتائج (قد يستغرق 2-5 دقائق)

**مثال:**
```
URL: https://testphp.vulnweb.com
Test: Basic Nuclei Scan
```

### 🔍 OWASP ZAP
1. اختر "Basic ZAP Scan"
2. أدخل URL الهدف
3. اضغط "▶️ تشغيل"
4. انتظر النتائج (قد يستغرق 5-10 دقائق)

**مثال:**
```
URL: https://testphp.vulnweb.com
Test: Basic ZAP Scan
```

### 🌐 Nmap
1. اختر "Network & Port Scan"
2. أدخل Domain أو IP
3. اضغط "▶️ تشغيل"
4. انتظر النتائج (قد يستغرق 1-3 دقائق)

**مثال:**
```
Target: scanme.nmap.org
Test: Network & Port Scan
```

### 💉 SQLMap
1. اختر "SQL Injection Scan"
2. أدخل URL مع Parameter (مثل: ?id=1)
3. اضغط "▶️ تشغيل"
4. انتظر النتائج (قد يستغرق 3-10 دقائق)

**مثال:**
```
URL: https://testphp.vulnweb.com/artists.php?artist=1
Test: SQL Injection Scan
```

### 📡 Kismet
1. اختر "Wireless Network Scan"
2. لا تحتاج إدخال URL (يستخدم wlan0 تلقائياً)
3. اضغط "▶️ تشغيل"
4. انتظر النتائج (قد يستغرق 2-5 دقائق)

**ملاحظة:** يحتاج صلاحيات root

---

## 📊 التحقق من أن الأدوات موجودة:

### عبر API
```bash
curl http://localhost:4005/api/tests | jq '.tests[] | select(.category | contains("nuclei") or . == "zap" or . == "network" or . == "sqlmap" or . == "wireless")'
```

### عبر PowerShell
```powershell
$tests = Invoke-RestMethod -Uri "http://localhost:4005/api/tests"
$tests.tests | Where-Object { $_.category -like "*nuclei*" -or $_.category -eq "zap" -or $_.category -eq "network" -or $_.category -eq "sqlmap" -or $_.category -eq "wireless" } | Select-Object name, category
```

---

## ✅ الحالة الحالية:

- ✅ **Backend:** يعمل بشكل صحيح (http://localhost:4005)
- ✅ **Frontend:** تم إعادة بناءه بنجاح (http://localhost:4505)
- ✅ **الأدوات الجديدة:** متاحة في API
- ✅ **الواجهة الرسومية:** محدثة بـ 5 أقسام جديدة
- ✅ **إجمالي الاختبارات:** 39 اختبار

---

## 🎯 الخلاصة:

**الأدوات الجديدة موجودة الآن في Dashboard!**

1. افتح http://localhost:4505
2. انقر على "🧪 الاختبارات"
3. اسحب للأسفل
4. ستجد 5 أقسام جديدة بعد الأقسام القديمة

**إذا لم تظهر:**
- اضغط Ctrl+Shift+R
- أو افتح في نافذة تصفح خاص

---

**🎉 استمتع باستخدام الأدوات القوية الجديدة!** 🎉

