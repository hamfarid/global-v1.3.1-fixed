# 🎉 دليل الأدوات الجديدة - Nuclei & Kismet

**التاريخ:** 2025-11-20  
**الإصدار:** 1.0

---

## 📋 نظرة عامة

تم إضافة أدوات قوية جديدة إلى نظام الاختبارات:

### 🔍 Nuclei - فحص الثغرات الأمنية
أداة مفتوحة المصدر من **ProjectDiscovery** لاكتشاف الثغرات بسرعة ودقة

### 📡 Kismet - فحص الشبكات اللاسلكية
أداة قوية لاكتشاف وتحليل الشبكات اللاسلكية في وضع المراقبة

---

## 🔍 Nuclei - Vulnerability Scanner

### ✨ المميزات

- ✅ **آلاف القوالب الجاهزة** لفحص أنماط الثغرات
- ✅ **سريعة ودقيقة** - فحص سريع مع نتائج موثوقة
- ✅ **قابلة للتخصيص** - إنشاء قوالب مخصصة
- ✅ **تحديثات مستمرة** من المجتمع
- ✅ **متعددة البروتوكولات** - HTTP, DNS, TCP, وغيرها

### 🚀 التثبيت

```bash
# على Kali Linux
sudo apt update
sudo apt install nuclei -y

# أو من GitHub (الأحدث)
go install -v github.com/projectdiscovery/nuclei/v3/cmd/nuclei@latest
export PATH=$PATH:~/go/bin

# تحديث القوالب
nuclei -update-templates
```

### 📊 الاختبارات المتاحة

#### 1. Basic Nuclei Scan
**الوصف:** فحص أساسي للثغرات الشائعة  
**الفئة:** nuclei  
**المتطلبات:** تثبيت Nuclei

**الميزات:**
- فحص الثغرات الحرجة والعالية
- استخدام القوالب الافتراضية
- تقرير مفصل بالثغرات المكتشفة

**الاستخدام:**
```bash
# من سطر الأوامر
nuclei -u https://example.com -severity critical,high

# من Dashboard
# اختر "Nuclei: Basic Vulnerability Scan" وأدخل الهدف
```

#### 2. Advanced Nuclei Scan
**الوصف:** فحص متقدم بخيارات مخصصة  
**الفئة:** nuclei-advanced  
**المتطلبات:** تثبيت Nuclei

**الميزات:**
- فحص بقوالب متعددة (CVEs, Vulnerabilities, Exposures)
- تحكم في الأداء (Concurrency, Rate Limit)
- خيارات متقدمة (Timeout, Retries)

**الاستخدام:**
```bash
# من سطر الأوامر
nuclei -u https://example.com \
  -t cves/ -t vulnerabilities/ \
  -severity critical,high,medium \
  -c 25 -rl 150

# من Dashboard
# اختر "Nuclei: Advanced Vulnerability Scan"
```

#### 3. Custom Templates Scan
**الوصف:** فحص بقوالب مخصصة  
**الفئة:** nuclei-custom  
**المتطلبات:** تثبيت Nuclei + قوالب مخصصة

**الميزات:**
- استخدام قوالب مخصصة
- فحص مستهدف لثغرات محددة
- إنشاء قوالب خاصة بك

**مثال قالب XSS:**
```yaml
id: custom-xss-detection
info:
  name: Custom XSS Detection
  severity: high
  tags: xss,custom
requests:
  - method: GET
    path:
      - "{{BaseURL}}/?q=<script>alert(1)</script>"
    matchers:
      - type: word
        words:
          - "<script>alert(1)</script>"
        part: body
```

### 📈 خيارات متقدمة

```bash
-c, --concurrency <int>      # عدد الطلبات المتزامنة (25)
-rl, --rate-limit <int>      # طلبات في الثانية (150)
-timeout <int>               # مهلة الطلب بالثواني (5)
-retries <int>               # عدد المحاولات (1)
-severity <string>           # critical,high,medium,low,info
-tags <string>               # xss,sqli,rce
-json                        # إخراج JSON
-o <file>                    # حفظ النتائج
```

### 📚 موارد Nuclei

- **الموقع:** https://nuclei.projectdiscovery.io
- **GitHub:** https://github.com/projectdiscovery/nuclei
- **القوالب:** https://github.com/projectdiscovery/nuclei-templates
- **الوثائق:** https://docs.projectdiscovery.io/tools/nuclei

---

## 📡 Kismet - Wireless Network Scanner

### ✨ المميزات

- ✅ **مراقبة شاملة** للشبكات اللاسلكية
- ✅ **وضع المراقبة** - التقاط جميع الحزم
- ✅ **تحليل تفصيلي** للشبكات والأجهزة
- ✅ **كشف الشبكات المخفية**
- ✅ **تحليل التشفير** (WPA, WPA2, WPA3, WEP, Open)

### 🚀 التثبيت

```bash
# على Kali Linux
sudo apt update
sudo apt install kismet -y

# الأدوات المساعدة
sudo apt install aircrack-ng wireless-tools -y

# إضافة المستخدم لمجموعة kismet
sudo usermod -aG kismet $USER
```

### 📊 الاختبار المتاح

#### Wireless Network Scan
**الوصف:** فحص وتحليل الشبكات اللاسلكية  
**الفئة:** wireless  
**المتطلبات:** تثبيت Kismet + صلاحيات root + بطاقة شبكة تدعم Monitor Mode

**الميزات:**
- اكتشاف جميع الشبكات في المنطقة
- معلومات تفصيلية (SSID, BSSID, Channel, Encryption)
- قائمة بالأجهزة المتصلة
- إحصائيات شاملة

**الاستخدام:**
```bash
# تفعيل وضع المراقبة
sudo airmon-ng start wlan0

# تشغيل Kismet
sudo kismet -c wlan0

# أو بدون واجهة رسومية
sudo kismet -c wlan0 --daemonize -t scan-results

# إيقاف وضع المراقبة
sudo airmon-ng stop wlan0
```

### 📈 أنواع التشفير

| النوع | الأمان | الوصف |
|------|--------|-------|
| **Open** | ❌ غير آمن | بدون تشفير |
| **WEP** | ⚠️ ضعيف | قديم وسهل الاختراق |
| **WPA** | ⚠️ متوسط | أفضل من WEP لكن قديم |
| **WPA2** | ✅ جيد | التشفير القياسي |
| **WPA3** | ✅ ممتاز | أحدث وأقوى |

### 🛠️ الأوامر المفيدة

```bash
# عرض واجهات الشبكة
iwconfig

# تفعيل وضع المراقبة
sudo iwconfig wlan0 mode monitor
sudo ifconfig wlan0 up

# إيقاف وضع المراقبة
sudo iwconfig wlan0 mode managed

# عرض عمليات Kismet
ps aux | grep kismet

# إيقاف Kismet
sudo killall kismet
```

### 📚 موارد Kismet

- **الموقع:** https://www.kismetwireless.net
- **الوثائق:** https://www.kismetwireless.net/docs/
- **GitHub:** https://github.com/kismetwireless/kismet

---

## 🎯 كيفية الاستخدام من Dashboard

### 1. افتح Dashboard
```
http://localhost:4505
```

### 2. اختر الاختبار
- **Nuclei Tests:** في قسم "Nuclei" أو "Nuclei Advanced"
- **Kismet Test:** في قسم "Wireless"

### 3. أدخل الهدف
- **Nuclei:** أدخل URL الموقع (مثل: https://example.com)
- **Kismet:** سيستخدم الواجهة الافتراضية (wlan0)

### 4. شغّل الاختبار
اضغط "Run Test" وانتظر النتائج

### 5. عرض النتائج
- النتائج تظهر في Dashboard
- التقارير محفوظة في `reports/nuclei/` و `reports/kismet/`

---

## ⚠️ تحذيرات مهمة

### Nuclei
1. ❌ **لا تفحص مواقع لا تملك إذناً لفحصها**
2. ⚠️ استخدم Rate Limiting لتجنب إرهاق الخوادم
3. ✅ تحقق من النتائج يدوياً (False Positives)
4. 🔄 حدّث القوالب بانتظام

### Kismet
1. ❌ **لا تراقب شبكات لا تملكها**
2. ⚠️ وضع المراقبة يعطل الاتصال بالإنترنت
3. ⚠️ تحتاج صلاحيات root
4. ⚠️ بعض البطاقات لا تدعم Monitor Mode

---

## 📊 الإحصائيات

### الاختبارات المتاحة الآن

| الفئة | العدد | الأدوات |
|------|------|---------|
| Security | 4 | Basic Tests |
| Security Advanced | 11 | Advanced Tests |
| Performance | 4 | Performance Tests |
| E2E | 4 | Playwright |
| Accessibility | 1 | Playwright |
| Load | 6 | k6 |
| Destructive | 2 | k6 + Custom |
| **Nuclei** | **3** | **Nuclei** |
| **Wireless** | **1** | **Kismet** |
| **المجموع** | **36** | - |

---

**✅ جاهز للاستخدام!**

