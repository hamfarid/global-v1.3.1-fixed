# 🔍 OWASP ZAP - Web Application Security Scanner

## نظرة عامة

**OWASP ZAP** (Zed Attack Proxy) هي أداة DAST (Dynamic Application Security Testing) مفتوحة المصدر من مؤسسة OWASP.

تُعتبر **الأداة الأكثر شعبية** في العالم لفحص أمان تطبيقات الويب.

---

## ✨ المميزات

- ✅ **فحص تلقائي شامل** - Spider + Active Scan
- ✅ **اكتشاف الثغرات الشائعة** - XSS, SQLi, CSRF, XXE, وغيرها
- ✅ **تقارير مفصلة** - HTML, JSON, XML
- ✅ **API قوية** - للتكامل مع CI/CD
- ✅ **مجاني ومفتوح المصدر** - بدون قيود
- ✅ **واجهة رسومية** - سهلة الاستخدام
- ✅ **Proxy** - لاعتراض وتعديل الطلبات

---

## 🚀 التثبيت

### على Kali Linux
```bash
sudo apt update
sudo apt install zaproxy -y
```

### على Ubuntu/Debian
```bash
sudo apt update
sudo apt install default-jre -y
wget https://github.com/zaproxy/zaproxy/releases/download/v2.14.0/ZAP_2.14.0_Linux.tar.gz
tar -xvf ZAP_2.14.0_Linux.tar.gz
sudo mv ZAP_2.14.0 /opt/zaproxy
sudo ln -s /opt/zaproxy/zap.sh /usr/local/bin/zap.sh
```

### التحقق من التثبيت
```bash
zap.sh -version
# أو
zaproxy -version
```

---

## 📊 الاختبارات المتاحة

### 1. Basic ZAP Scan
**الملف:** `basic-zap-scan.js`  
**الوصف:** فحص أساسي سريع باستخدام ZAP Baseline

**الميزات:**
- فحص سريع (5-10 دقائق)
- آمن للاستخدام في الإنتاج
- اكتشاف الثغرات الشائعة
- تقرير HTML + JSON

**الاستخدام:**
```bash
# من سطر الأوامر
node basic-zap-scan.js https://example.com

# من Dashboard
# اختر "OWASP ZAP: Basic Security Scan"
```

---

## 🛠️ الاستخدام المتقدم

### ZAP Baseline Scan (سريع وآمن)
```bash
zap-baseline.py -t https://example.com -r report.html
```

### ZAP Full Scan (شامل ولكن بطيء)
```bash
zap-full-scan.py -t https://example.com -r report.html
```

### ZAP API Scan (لـ APIs)
```bash
zap-api-scan.py -t https://example.com/openapi.json -f openapi -r report.html
```

### ZAP مع Proxy
```bash
# تشغيل ZAP كـ Proxy
zap.sh -daemon -port 8080

# استخدام Proxy في المتصفح
# HTTP Proxy: localhost:8080
```

---

## 📈 أنواع الثغرات التي يكتشفها ZAP

| الثغرة | الوصف | الخطورة |
|--------|-------|---------|
| **XSS** | Cross-Site Scripting | 🔴 High |
| **SQLi** | SQL Injection | 🔴 High |
| **CSRF** | Cross-Site Request Forgery | 🟠 Medium |
| **XXE** | XML External Entity | 🔴 High |
| **Path Traversal** | Directory Traversal | 🟠 Medium |
| **Security Headers** | Missing Headers | 🟡 Low |
| **Cookie Security** | Insecure Cookies | 🟠 Medium |
| **SSL/TLS Issues** | Weak Encryption | 🟠 Medium |

---

## 📚 الخيارات المتقدمة

### تخصيص الفحص
```bash
# استبعاد URLs معينة
zap-baseline.py -t https://example.com -r report.html -x exclude.txt

# تحديد مستوى الخطورة
zap-baseline.py -t https://example.com -r report.html -l WARN

# استخدام ملف تكوين
zap-baseline.py -t https://example.com -r report.html -c config.conf
```

### Authentication
```bash
# استخدام Session
zap-baseline.py -t https://example.com -r report.html -z "-config api.key=YOUR_API_KEY"
```

---

## ⚠️ تحذيرات مهمة

1. ❌ **لا تفحص مواقع لا تملك إذناً لفحصها** - قد يكون غير قانوني
2. ⚠️ **Active Scan قد يؤثر على الأداء** - استخدم في بيئة الاختبار
3. ⚠️ **قد يُنشئ بيانات وهمية** - نظف قاعدة البيانات بعد الفحص
4. ✅ **استخدم Baseline Scan للإنتاج** - آمن وسريع
5. 🔄 **حدّث ZAP بانتظام** - للحصول على أحدث القواعد

---

## 📊 تفسير النتائج

### مستويات الخطورة
- **🔴 High** - ثغرة خطيرة تحتاج إصلاح فوري
- **🟠 Medium** - ثغرة متوسطة يجب إصلاحها قريباً
- **🟡 Low** - ثغرة بسيطة يُفضل إصلاحها
- **ℹ️ Informational** - معلومات فقط، ليست ثغرة

### مستويات الثقة
- **High Confidence** - نتيجة مؤكدة
- **Medium Confidence** - نتيجة محتملة
- **Low Confidence** - قد تكون False Positive

---

## 🔗 موارد إضافية

- **الموقع الرسمي:** https://www.zaproxy.org
- **الوثائق:** https://www.zaproxy.org/docs/
- **GitHub:** https://github.com/zaproxy/zaproxy
- **OWASP:** https://owasp.org/www-project-zap/

---

## 💡 نصائح

1. **ابدأ بـ Baseline Scan** - سريع وآمن
2. **استخدم Full Scan في بيئة الاختبار فقط**
3. **راجع النتائج يدوياً** - قد تكون هناك False Positives
4. **أصلح الثغرات الحرجة أولاً** (High Risk)
5. **كرر الفحص بعد الإصلاح** - للتأكد من الحل

---

**✅ جاهز للاستخدام!**

