# 🌐 Nmap - Network Mapper & Port Scanner

## نظرة عامة

**Nmap** (Network Mapper) هي أقوى أداة مفتوحة المصدر لفحص الشبكات واكتشاف المنافذ.

تُستخدم من قبل محترفي الأمن السيبراني في جميع أنحاء العالم.

---

## ✨ المميزات

- ✅ **فحص المنافذ** - اكتشاف المنافذ المفتوحة
- ✅ **اكتشاف الخدمات** - تحديد الخدمات والإصدارات
- ✅ **اكتشاف نظام التشغيل** - OS Fingerprinting
- ✅ **NSE Scripts** - مئات السكريبتات للفحص المتقدم
- ✅ **سريع ودقيق** - أداء عالي
- ✅ **مرن** - خيارات متعددة للتخصيص

---

## 🚀 التثبيت

### على Kali Linux
```bash
# Nmap مثبت مسبقاً
nmap --version
```

### على Ubuntu/Debian
```bash
sudo apt update
sudo apt install nmap -y
```

### التحقق من التثبيت
```bash
nmap --version
```

---

## 📊 الاختبارات المتاحة

### 1. Network & Port Scan
**الملف:** `network-port-scan.js`  
**الوصف:** فحص شامل للشبكة والمنافذ

**الميزات:**
- فحص المنافذ المفتوحة
- اكتشاف الخدمات والإصدارات
- اكتشاف نظام التشغيل
- تقرير XML

**الاستخدام:**
```bash
# من سطر الأوامر
node network-port-scan.js example.com

# من Dashboard
# اختر "Nmap: Network & Port Scanner"
```

---

## 🛠️ الاستخدام الأساسي

### فحص بسيط
```bash
# فحص المنافذ الشائعة
nmap example.com

# فحص منفذ محدد
nmap -p 80 example.com

# فحص نطاق من المنافذ
nmap -p 1-1000 example.com

# فحص جميع المنافذ
nmap -p- example.com
```

### فحص متقدم
```bash
# اكتشاف الخدمات والإصدارات
nmap -sV example.com

# اكتشاف نظام التشغيل
nmap -O example.com

# استخدام السكريبتات الافتراضية
nmap -sC example.com

# فحص شامل
nmap -sV -sC -O example.com
```

---

## 📈 أنواع الفحص

### 1. TCP SYN Scan (الافتراضي)
```bash
nmap -sS example.com
```
- الأسرع والأكثر شيوعاً
- يحتاج صلاحيات root

### 2. TCP Connect Scan
```bash
nmap -sT example.com
```
- لا يحتاج صلاحيات root
- أبطأ من SYN Scan

### 3. UDP Scan
```bash
nmap -sU example.com
```
- فحص منافذ UDP
- بطيء جداً

### 4. Version Detection
```bash
nmap -sV example.com
```
- اكتشاف إصدارات الخدمات

### 5. OS Detection
```bash
nmap -O example.com
```
- اكتشاف نظام التشغيل
- يحتاج صلاحيات root

---

## 🔍 NSE Scripts (Nmap Scripting Engine)

### فحص الثغرات
```bash
# فحص الثغرات الشائعة
nmap --script vuln example.com

# فحص ثغرات SSL
nmap --script ssl-* example.com

# فحص ثغرات HTTP
nmap --script http-* example.com
```

### فحص الأمان
```bash
# فحص كلمات المرور الضعيفة
nmap --script brute example.com

# فحص التكوينات الخاطئة
nmap --script default example.com
```

---

## 📊 المنافذ الحرجة

| المنفذ | الخدمة | الخطورة | الوصف |
|--------|--------|---------|-------|
| **21** | FTP | 🔴 High | نقل الملفات (غير مشفر) |
| **22** | SSH | 🟠 Medium | الوصول عن بعد |
| **23** | Telnet | 🔴 High | الوصول عن بعد (غير مشفر) |
| **25** | SMTP | 🟡 Low | البريد الإلكتروني |
| **80** | HTTP | 🟡 Low | الويب (غير مشفر) |
| **443** | HTTPS | 🟢 Safe | الويب (مشفر) |
| **3306** | MySQL | 🟠 Medium | قاعدة بيانات |
| **3389** | RDP | 🔴 High | سطح المكتب البعيد |
| **5432** | PostgreSQL | 🟠 Medium | قاعدة بيانات |
| **27017** | MongoDB | 🟠 Medium | قاعدة بيانات |

---

## 📚 الخيارات المتقدمة

### التحكم في السرعة
```bash
# سريع (قد يفوت بعض المنافذ)
nmap -T4 example.com

# بطيء (دقيق ولكن يستغرق وقتاً)
nmap -T2 example.com
```

### حفظ النتائج
```bash
# حفظ بصيغة XML
nmap -oX scan.xml example.com

# حفظ بصيغة نصية
nmap -oN scan.txt example.com

# حفظ بجميع الصيغ
nmap -oA scan example.com
```

### فحص نطاق من الأجهزة
```bash
# فحص شبكة كاملة
nmap 192.168.1.0/24

# فحص نطاق من IPs
nmap 192.168.1.1-254
```

---

## ⚠️ تحذيرات مهمة

1. ❌ **لا تفحص شبكات لا تملكها** - قد يكون غير قانوني
2. ⚠️ **الفحص قد يُكتشف** - قد يُعتبر هجوماً
3. ⚠️ **بعض الفحوصات تحتاج root** - استخدم sudo
4. ⚠️ **الفحص الشامل بطيء** - قد يستغرق ساعات
5. ✅ **استخدم في بيئة الاختبار فقط**

---

## 💡 نصائح

1. **ابدأ بفحص بسيط** - `nmap example.com`
2. **استخدم -sV لاكتشاف الإصدارات** - مهم للثغرات
3. **فحص المنافذ الحرجة أولاً** - 21, 22, 23, 3389
4. **استخدم NSE Scripts** - للفحص المتقدم
5. **احفظ النتائج** - للمقارنة لاحقاً

---

## 🔗 موارد إضافية

- **الموقع الرسمي:** https://nmap.org
- **الوثائق:** https://nmap.org/docs.html
- **NSE Scripts:** https://nmap.org/nsedoc/
- **الكتاب:** https://nmap.org/book/

---

**✅ جاهز للاستخدام!**

