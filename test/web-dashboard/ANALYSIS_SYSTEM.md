# 🔍 نظام التحليل الشامل - Ultimate Testing Dashboard

## 📋 نظرة عامة

نظام التحليل الشامل هو ميزة متقدمة تقوم بفحص شامل للموقع المستهدف قبل بدء الاختبارات، وتوفر تقريرًا مفصلاً عن:

- 🌐 معلومات DNS والدومين
- 📍 معلومات IP والموقع الجغرافي
- 🔒 معلومات SSL/TLS والأمان
- ⚡ معلومات الأداء وسرعة التحميل
- 🛠️ التقنيات والأطر المستخدمة
- 🔐 تقييم الأمان الأساسي

---

## 🏗️ البنية المعمارية

### Backend Analyzers

```
backend/analyzers/
├── dns-analyzer.js         # تحليل DNS والدومين
├── ip-analyzer.js          # تحليل IP والموقع الجغرافي
├── ssl-analyzer.js         # تحليل SSL/TLS
├── performance-analyzer.js # تحليل الأداء
├── tech-analyzer.js        # كشف التقنيات
└── security-analyzer.js    # تقييم الأمان
```

### API Endpoints

- `POST /api/analysis/comprehensive` - تشغيل التحليل الشامل
- `GET /api/analysis/reports` - الحصول على التقارير السابقة

---

## 📊 المراحل الرئيسية

### 1️⃣ تحليل DNS والدومين

**الميزات:**
- DNS Records (A, AAAA, MX, NS, TXT, CNAME)
- معلومات WHOIS (المسجل، تاريخ التسجيل، تاريخ الانتهاء)
- Name Servers

**الملف:** `dns-analyzer.js`

**مثال على النتيجة:**
```json
{
  "hostname": "example.com",
  "records": {
    "A": ["93.184.216.34"],
    "AAAA": ["2606:2800:220:1:248:1893:25c8:1946"],
    "MX": ["mail.example.com"],
    "NS": ["ns1.example.com", "ns2.example.com"]
  },
  "nameservers": ["ns1.example.com", "ns2.example.com"]
}
```

---

### 2️⃣ تحليل IP والموقع الجغرافي

**الميزات:**
- IPv4 و IPv6
- الموقع الجغرافي (البلد، المدينة، الإحداثيات)
- مزود الاستضافة (ISP)
- رقم النظام المستقل (ASN)
- Reverse DNS

**الملف:** `ip-analyzer.js`

**API المستخدمة:** ipapi.co (مجانية)

**مثال على النتيجة:**
```json
{
  "ipv4": "93.184.216.34",
  "geolocation": {
    "country": "United States",
    "city": "Los Angeles",
    "latitude": 34.0522,
    "longitude": -118.2437
  },
  "isp": "Edgecast Inc.",
  "asn": "AS15133"
}
```

---

### 3️⃣ تحليل SSL/TLS

**الميزات:**
- معلومات الشهادة (المصدر، الصلاحية، الأيام المتبقية)
- إصدار TLS (TLSv1.2, TLSv1.3)
- Cipher Suite
- تقييم الأمان (A+ إلى F)

**الملف:** `ssl-analyzer.js`

**معايير التقييم:**
- A+: TLS 1.3 + شهادة صالحة + Cipher قوي
- A: TLS 1.2+ + شهادة صالحة
- B: TLS 1.2 + مشاكل بسيطة
- C: TLS قديم أو شهادة قريبة من الانتهاء
- F: شهادة منتهية أو TLS غير آمن

**مثال على النتيجة:**
```json
{
  "grade": "A+",
  "tlsVersion": "TLSv1.3",
  "certificate": {
    "issuer": { "O": "Let's Encrypt" },
    "subject": { "CN": "example.com" },
    "valid_from": "2024-01-01",
    "valid_to": "2025-01-01",
    "daysRemaining": 180
  }
}
```

---

### 4️⃣ تحليل الأداء

**الميزات:**
- TTFB (Time To First Byte)
- تفصيل الأوقات (DNS, TCP, TLS, Download)
- حجم الصفحة
- كشف CDN (Cloudflare, CloudFront, Akamai, Fastly)
- درجة الأداء (0-100)

**الملف:** `performance-analyzer.js`

**معايير التقييم:**
- 90-100: ممتاز (TTFB < 200ms)
- 75-89: جيد (TTFB < 500ms)
- 60-74: مقبول (TTFB < 1000ms)
- < 60: ضعيف (TTFB > 1000ms)

**مثال على النتيجة:**
```json
{
  "ttfb": 150,
  "totalTime": 450,
  "dnsTime": 20,
  "tcpTime": 30,
  "tlsTime": 50,
  "downloadTime": 350,
  "responseSize": 524288,
  "cdn": "Cloudflare",
  "performanceScore": 95
}
```

---

### 5️⃣ كشف التقنيات

**الميزات:**
- الخادم (nginx, Apache, IIS)
- Frameworks (React, Vue, Angular, Next.js, Nuxt.js)
- CMS (WordPress, Drupal, Joomla, Shopify)
- Analytics (Google Analytics, GTM, Facebook Pixel)
- المكتبات (jQuery, Lodash, Chart.js)

**الملف:** `tech-analyzer.js`

**مثال على النتيجة:**
```json
{
  "server": "nginx/1.21.0",
  "frameworks": ["React", "Next.js"],
  "cms": "WordPress",
  "analytics": ["Google Analytics", "Google Tag Manager"],
  "libraries": [
    { "name": "jQuery", "version": "3.6.0" }
  ]
}
```

---

### 6️⃣ تقييم الأمان

**الميزات:**
- Security Headers (HSTS, CSP, X-Frame-Options, إلخ)
- درجة الأمان (0-100)
- التوصيات الأمنية
- كشف الثغرات الأساسية

**الملف:** `security-analyzer.js`

**Security Headers المفحوصة:**
- Strict-Transport-Security (10 نقاط)
- Content-Security-Policy (15 نقطة)
- X-Frame-Options (10 نقاط)
- X-Content-Type-Options (10 نقاط)
- Referrer-Policy (10 نقاط)
- Permissions-Policy (10 نقاط)
- X-XSS-Protection (5 نقاط)

**مثال على النتيجة:**
```json
{
  "securityScore": 85,
  "securityHeaders": {
    "Strict-Transport-Security": { "present": true, "score": 10 },
    "Content-Security-Policy": { "present": true, "score": 15 }
  },
  "recommendations": [
    {
      "severity": "HIGH",
      "header": "Content-Security-Policy",
      "message": "إضافة CSP للحماية من XSS"
    }
  ]
}
```

---

## 🚀 الاستخدام

### من الواجهة

1. افتح لوحة التحكم: `http://localhost:1051`
2. اذهب إلى تبويب **🔍 التحليل الأولي**
3. أدخل عنوان URL المستهدف
4. اضغط **🚀 بدء التحليل الشامل**
5. انتظر النتائج (عادة 5-10 ثواني)

### من API

```bash
curl -X POST http://localhost:1001/api/analysis/comprehensive \
  -H "Content-Type: application/json" \
  -d '{"targetUrl": "https://example.com"}'
```

---

## 📦 المتطلبات

### Backend Dependencies

```json
{
  "axios": "^1.6.0"
}
```

تثبيت:
```bash
cd test/web-dashboard/backend
npm install
```

---

## 🎯 الدرجة الإجمالية

يتم حساب الدرجة الإجمالية من:
- SSL Grade (A+ = 100, A = 95, B = 85, C = 75, D = 65, F = 50)
- Performance Score (0-100)
- Security Score (0-100)

**الصيغة:**
```
Overall Score = (SSL Score + Performance Score + Security Score) / 3
```

---

## 📁 التقارير

يتم حفظ التقارير في:
```
test/reports/analysis/analysis-{timestamp}.json
```

---

## 🔄 التحديثات المستقبلية

- [ ] تكامل مع SSL Labs API للتقييم الأعمق
- [ ] تكامل مع SecurityHeaders.com API
- [ ] تكامل مع Wappalyzer API لكشف أفضل للتقنيات
- [ ] فحص Google Safe Browsing للقوائم السوداء
- [ ] تصدير التقارير إلى PDF
- [ ] مقارنة التقارير عبر الزمن
- [ ] إشعارات عند تغير الدرجات

---

**تم التطوير بواسطة Ultimate Testing Dashboard**  
© 2025

