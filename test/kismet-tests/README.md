# 📡 Kismet Wireless Network Scanner

## 📋 نظرة عامة

**Kismet** هي أداة قوية ومفتوحة المصدر لاكتشاف وتحليل الشبكات اللاسلكية.

### ✨ المميزات الرئيسية

- ✅ **مراقبة الشبكات اللاسلكية**: التقاط جميع الحزم في المنطقة
- ✅ **وضع المراقبة (Monitor Mode)**: عمل بطاقة الشبكة في وضع الالتقاط الكامل
- ✅ **تحليل شامل**: معلومات تفصيلية عن الشبكات والأجهزة
- ✅ **كشف الشبكات المخفية**: اكتشاف الشبكات ذات SSID المخفي
- ✅ **تحليل التشفير**: معرفة نوع التشفير المستخدم

---

## 🚀 التثبيت

### على Kali Linux

```bash
# التثبيت من المستودعات
sudo apt update
sudo apt install kismet -y

# التحقق من التثبيت
kismet --version
```

### تثبيت الأدوات المساعدة

```bash
# تثبيت aircrack-ng (لوضع المراقبة)
sudo apt install aircrack-ng -y

# تثبيت wireless-tools
sudo apt install wireless-tools -y
```

---

## 🔧 الإعداد الأولي

### 1. إضافة المستخدم لمجموعة kismet

```bash
sudo usermod -aG kismet $USER
```

### 2. تكوين Kismet

```bash
# تحرير ملف الإعدادات
sudo nano /etc/kismet/kismet.conf

# إضافة واجهة الشبكة
source=wlan0
```

### 3. التحقق من واجهة الشبكة

```bash
# عرض جميع واجهات الشبكة
ip link show

# أو
iwconfig
```

---

## 📡 آلية العمل

### 1. التجميع (Capture)
- تفعيل وضع المراقبة على بطاقة الشبكة
- التقاط جميع الحزم اللاسلكية في المنطقة
- جمع معلومات عن الشبكات ونقاط الوصول

### 2. التحليل (Analysis)
- تصنيف الشبكات حسب النوع
- تحديد نوع التشفير (WPA, WPA2, WEP, Open)
- قياس قوة الإشارة
- تتبع الأجهزة المتصلة

### 3. التقارير (Reporting)
- عرض البيانات في واجهة رسومية
- حفظ النتائج في ملفات
- تصدير التقارير بصيغ مختلفة

---

## 🎯 الاستخدام

### 1. الفحص الأساسي

```bash
# تشغيل Kismet
sudo kismet

# أو تحديد واجهة معينة
sudo kismet -c wlan0
```

### 2. وضع سطر الأوامر

```bash
# تشغيل بدون واجهة رسومية
sudo kismet -c wlan0 --daemonize

# حفظ النتائج في ملف
sudo kismet -c wlan0 -t scan-results
```

### 3. تفعيل وضع المراقبة يدوياً

```bash
# باستخدام airmon-ng
sudo airmon-ng start wlan0

# أو باستخدام iwconfig
sudo iwconfig wlan0 mode monitor
sudo ifconfig wlan0 up
```

---

## 📊 الاختبارات المتاحة

### 1. Wireless Network Scan

```javascript
const wirelessScan = require('./wireless-network-scan');

await wirelessScan.run({
  interface: 'wlan0',
  duration: 60,  // مدة الفحص بالثواني
  channel: 'all' // all أو رقم قناة محدد
});
```

**النتائج:**
- قائمة بجميع الشبكات المكتشفة
- معلومات عن كل شبكة (SSID, BSSID, Channel, Encryption)
- قائمة بالأجهزة المتصلة
- إحصائيات شاملة

---

## 📈 تحليل النتائج

### معلومات الشبكة

```json
{
  "ssid": "MyNetwork",
  "bssid": "00:11:22:33:44:55",
  "channel": 6,
  "encryption": "WPA2",
  "signal_strength": -45,
  "clients": 5,
  "hidden": false
}
```

### معلومات الأجهزة

```json
{
  "mac": "AA:BB:CC:DD:EE:FF",
  "manufacturer": "Apple",
  "connected_to": "00:11:22:33:44:55",
  "signal_strength": -50,
  "packets": 1234
}
```

---

## 🔍 أنواع التشفير

| النوع | الأمان | الوصف |
|------|--------|-------|
| **Open** | ❌ غير آمن | بدون تشفير |
| **WEP** | ⚠️ ضعيف | تشفير قديم وسهل الاختراق |
| **WPA** | ⚠️ متوسط | أفضل من WEP لكن قديم |
| **WPA2** | ✅ جيد | التشفير القياسي الحالي |
| **WPA3** | ✅ ممتاز | أحدث وأقوى تشفير |

---

## 🛠️ الأوامر المفيدة

### إدارة واجهة الشبكة

```bash
# عرض حالة الواجهة
iwconfig wlan0

# تفعيل الواجهة
sudo ifconfig wlan0 up

# إيقاف الواجهة
sudo ifconfig wlan0 down

# تغيير وضع الواجهة
sudo iwconfig wlan0 mode monitor
sudo iwconfig wlan0 mode managed
```

### مراقبة Kismet

```bash
# عرض العمليات الجارية
ps aux | grep kismet

# إيقاف Kismet
sudo killall kismet

# عرض السجلات
tail -f /var/log/kismet/kismet.log
```

---

## 📁 ملفات Kismet

### مواقع الملفات

```bash
# ملفات الإعدادات
/etc/kismet/kismet.conf

# ملفات السجلات
/var/log/kismet/

# ملفات البيانات المحفوظة
~/.kismet/
```

### صيغ الملفات

- `.kismet` - ملف قاعدة البيانات الرئيسي
- `.pcapdump` - ملف التقاط الحزم
- `.nettxt` - ملف نصي بالشبكات
- `.netxml` - ملف XML بالشبكات

---

## 🎨 الواجهة الرسومية

### الوصول للواجهة

```bash
# تشغيل Kismet
sudo kismet

# فتح المتصفح على
http://localhost:2501
```

### الميزات:
- خريطة تفاعلية للشبكات
- رسوم بيانية للإشارات
- تصفية وبحث متقدم
- تصدير البيانات

---

## ⚠️ تحذيرات مهمة

### 1. القانونية
- ❌ **لا تراقب شبكات لا تملكها**
- ✅ استخدم فقط على شبكاتك الخاصة
- ✅ احصل على إذن كتابي قبل الفحص

### 2. التقنية
- ⚠️ وضع المراقبة يعطل الاتصال بالإنترنت
- ⚠️ بعض البطاقات لا تدعم وضع المراقبة
- ⚠️ قد تحتاج صلاحيات root

### 3. الأمان
- 🔒 لا تحفظ كلمات المرور
- 🔒 احذف البيانات الحساسة بعد الفحص
- 🔒 استخدم في بيئة آمنة

---

## 🔧 حل المشاكل

### المشكلة: واجهة الشبكة لا تدعم وضع المراقبة

```bash
# تحقق من الدعم
iw list | grep monitor

# جرب بطاقة شبكة خارجية تدعم Monitor Mode
```

### المشكلة: Kismet لا يكتشف شبكات

```bash
# تأكد من تفعيل وضع المراقبة
sudo airmon-ng check kill
sudo airmon-ng start wlan0

# تحقق من القناة
sudo iwconfig wlan0 channel 6
```

### المشكلة: Permission Denied

```bash
# أضف المستخدم لمجموعة kismet
sudo usermod -aG kismet $USER

# أو شغل بصلاحيات root
sudo kismet
```

---

## 📚 موارد إضافية

- **الموقع الرسمي**: https://www.kismetwireless.net
- **الوثائق**: https://www.kismetwireless.net/docs/
- **GitHub**: https://github.com/kismetwireless/kismet
- **المنتدى**: https://www.kismetwireless.net/forums/

---

**✅ جاهز للاستخدام!**

