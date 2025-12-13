# 🔍 Nuclei Vulnerability Scanner

## 📋 نظرة عامة

**Nuclei** هي أداة مفتوحة المصدر من تطوير **ProjectDiscovery** لاكتشاف الثغرات الأمنية بشكل سريع ودقيق.

### ✨ المميزات الرئيسية

- ✅ **قوالب جاهزة (Templates)**: آلاف القوالب لفحص أنماط الثغرات المختلفة
- ✅ **سريعة ودقيقة**: فحص سريع مع نتائج دقيقة
- ✅ **قابلة للتخصيص**: إنشاء قوالب مخصصة لاحتياجاتك
- ✅ **تحديثات مستمرة**: قوالب محدثة باستمرار من المجتمع
- ✅ **متعددة البروتوكولات**: HTTP, DNS, TCP, وغيرها

---

## 🚀 التثبيت

### على Kali Linux

```bash
# التثبيت من المستودعات
sudo apt update
sudo apt install nuclei -y

# التحقق من التثبيت
nuclei -version
```

### التثبيت من GitHub (الأحدث)

```bash
# تثبيت Go إذا لم يكن مثبتاً
sudo apt install golang-go -y

# تثبيت Nuclei
go install -v github.com/projectdiscovery/nuclei/v3/cmd/nuclei@latest

# إضافة للمسار
export PATH=$PATH:~/go/bin
echo 'export PATH=$PATH:~/go/bin' >> ~/.bashrc
source ~/.bashrc
```

---

## 📦 تحديث القوالب

```bash
# تحديث جميع القوالب
nuclei -update-templates

# القوالب تُحفظ في
~/.local/nuclei-templates/
```

---

## 🎯 الاستخدام

### 1. الفحص الأساسي

```bash
# فحص موقع واحد
nuclei -u https://example.com

# فحص عدة مواقع من ملف
nuclei -l targets.txt

# فحص بشدة محددة
nuclei -u https://example.com -severity critical,high
```

### 2. الفحص المتقدم

```bash
# فحص بقوالب محددة
nuclei -u https://example.com -t cves/ -t vulnerabilities/

# فحص مع خيارات متقدمة
nuclei -u https://example.com \
  -severity critical,high,medium \
  -c 25 \
  -rl 150 \
  -timeout 5 \
  -retries 1 \
  -json \
  -o results.json
```

### 3. القوالب المخصصة

```bash
# فحص بقالب مخصص
nuclei -u https://example.com -t custom-template.yaml

# فحص بمجلد قوالب مخصصة
nuclei -u https://example.com -t ./custom-templates/
```

---

## 📊 الاختبارات المتاحة

### 1. Basic Nuclei Scan
```javascript
const basicScan = require('./basic-nuclei-scan');
await basicScan.run('https://example.com');
```

**الميزات:**
- فحص أساسي للثغرات الشائعة
- استخدام القوالب الافتراضية
- تقرير مفصل بالثغرات المكتشفة

### 2. Advanced Nuclei Scan
```javascript
const advancedScan = require('./advanced-nuclei-scan');
await advancedScan.run('https://example.com', {
  templates: ['cves', 'vulnerabilities', 'exposures'],
  severity: 'critical,high,medium',
  concurrency: 25,
  rateLimit: 150
});
```

**الميزات:**
- فحص متقدم بخيارات مخصصة
- استخدام قوالب متعددة
- تحكم في الأداء والسرعة

### 3. Custom Templates Scan
```javascript
const customScan = require('./custom-templates-scan');
await customScan.run('https://example.com', [
  './custom-templates/xss-check.yaml',
  './custom-templates/sqli-check.yaml'
]);
```

**الميزات:**
- استخدام قوالب مخصصة
- فحص مستهدف لثغرات محددة
- إنشاء قوالب خاصة بك

---

## 🎨 إنشاء قالب مخصص

### مثال: قالب XSS

```yaml
id: custom-xss-detection

info:
  name: Custom XSS Detection
  author: YourName
  severity: high
  description: فحص مخصص لثغرات XSS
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

### مثال: قالب SQL Injection

```yaml
id: custom-sqli-detection

info:
  name: Custom SQL Injection Detection
  author: YourName
  severity: critical
  description: فحص مخصص لثغرات SQL Injection
  tags: sqli,custom

requests:
  - method: GET
    path:
      - "{{BaseURL}}/?id=1' OR '1'='1"
    
    matchers:
      - type: word
        words:
          - "SQL syntax"
          - "mysql_fetch"
          - "Warning: mysql"
        part: body
        condition: or
```

---

## 📈 خيارات متقدمة

### التحكم في الأداء

```bash
-c, --concurrency <int>      # عدد الطلبات المتزامنة (افتراضي: 25)
-rl, --rate-limit <int>      # عدد الطلبات في الثانية (افتراضي: 150)
-timeout <int>               # مهلة الطلب بالثواني (افتراضي: 5)
-retries <int>               # عدد المحاولات عند الفشل (افتراضي: 1)
```

### التصفية والفلترة

```bash
-severity <string>           # تصفية حسب الشدة (critical,high,medium,low,info)
-tags <string>               # تصفية حسب الوسوم (xss,sqli,rce)
-exclude-tags <string>       # استبعاد وسوم معينة
-include-templates <string>  # تضمين قوالب محددة
-exclude-templates <string>  # استبعاد قوالب محددة
```

### الإخراج والتقارير

```bash
-o, --output <file>          # حفظ النتائج في ملف
-json                        # إخراج بصيغة JSON
-markdown                    # إخراج بصيغة Markdown
-sarif                       # إخراج بصيغة SARIF
```

---

## 🔧 نصائح وأفضل الممارسات

### 1. ابدأ بالفحص الأساسي
```bash
nuclei -u https://example.com -severity critical,high
```

### 2. استخدم التصفية لتقليل الضوضاء
```bash
nuclei -u https://example.com -tags cve,rce,sqli
```

### 3. احفظ النتائج للتحليل
```bash
nuclei -u https://example.com -json -o results.json
```

### 4. استخدم Rate Limiting لتجنب الحظر
```bash
nuclei -u https://example.com -rl 50 -c 10
```

### 5. حدّث القوالب بانتظام
```bash
nuclei -update-templates
```

---

## 📚 موارد إضافية

- **الموقع الرسمي**: https://nuclei.projectdiscovery.io
- **GitHub**: https://github.com/projectdiscovery/nuclei
- **القوالب**: https://github.com/projectdiscovery/nuclei-templates
- **الوثائق**: https://docs.projectdiscovery.io/tools/nuclei

---

## ⚠️ تحذيرات مهمة

1. **الاستخدام القانوني فقط**: لا تستخدم Nuclei على مواقع لا تملك إذناً لفحصها
2. **Rate Limiting**: استخدم خيارات التحكم في السرعة لتجنب إرهاق الخوادم
3. **False Positives**: تحقق دائماً من النتائج يدوياً
4. **التحديثات**: حدّث القوالب بانتظام للحصول على أحدث الفحوصات

---

**✅ جاهز للاستخدام!**

