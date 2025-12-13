# 🎯 Ultimate Testing Suite v5.0

نظام اختبار شامل ومتكامل للأمان والأداء مع لوحة تحكم ويب تفاعلية

## 🌟 الميزات الجديدة في v5.0

### 🖥️ لوحة تحكم ويب متكاملة
- **Backend API** (Port 1001) - Express.js
- **Frontend Dashboard** (Port 1051) - Vue 3
- إدارة جميع الاختبارات من الواجهة الأمامية
- عرض التقارير والإحصائيات في الوقت الفعلي

### 🔒 اختبارات أمان متقدمة (8 اختبارات)
1. **CSRF Protection Test** - حماية CSRF
2. **XSS Detection Test** - كشف XSS (30 payload)
3. **CORS Configuration Test** - إعدادات CORS
4. **Session Management Test** - إدارة الجلسات
5. **API Rate Limiting Test** - تحديد معدل API
6. **Username Enumeration Test** - تعداد أسماء المستخدمين
7. **Password Brute Force Test** - هجمات القوة الغاشمة
8. **Database Penetration Test** - اختراق قواعد البيانات

### ⚡ اختبارات أداء (3 اختبارات)
1. **Memory Profiling Test** - تحليل الذاكرة
2. **Database Performance Test** - أداء قاعدة البيانات
3. **CDN Performance Test** - أداء CDN

### 💾 نظام نسخ احتياطي متقدم
- نسخ احتياطي تلقائي قبل الاختبارات التدميرية
- نسخ احتياطي لقواعد البيانات (MySQL, PostgreSQL, MongoDB)
- نسخ احتياطي تزايدي
- استعادة تلقائية بأمر واحد

### 🔄 تكامل CI/CD
- **GitHub Actions** - اختبارات تلقائية
- **Docker Support** - حاويات جاهزة
- **Webhooks** - إشعارات Slack/Discord

## 🚀 البدء السريع

### الطريقة 1: لوحة التحكم الويب (موصى بها)

```bash
# 1. تشغيل Backend
cd test/web-dashboard/backend
npm install
npm start  # Port 1001

# 2. تشغيل Frontend (في terminal آخر)
cd test/web-dashboard/frontend
npm install
npm run dev  # Port 1051

# 3. افتح المتصفح
# http://localhost:1051
```

### الطريقة 2: سطر الأوامر

```bash
cd test
./run-ultimate-scan.sh
```

### الطريقة 3: Docker

```bash
cd test
docker-compose up -d
```

## 📋 الاختبارات المتاحة

### 🔒 اختبارات الأمان

| الاختبار | الوصف | الملف |
|----------|-------|------|
| CSRF | حماية CSRF | `security-tests/advanced/csrf-test.js` |
| XSS | كشف XSS | `security-tests/advanced/xss-test.js` |
| CORS | إعدادات CORS | `security-tests/advanced/cors-test.js` |
| Session | إدارة الجلسات | `security-tests/advanced/session-test.js` |
| API Rate Limit | تحديد معدل API | `security-tests/advanced/api-rate-limit-test.js` |
| Username Enum | تعداد المستخدمين | `security-tests/username-enumeration-test.js` |
| Password Brute | هجمات القوة الغاشمة | `security-tests/password-brute-force-test.js` |
| DB Penetration | اختراق قواعد البيانات | `security-tests/database-penetration-test.js` |

### ⚡ اختبارات الأداء

| الاختبار | الوصف | الملف |
|----------|-------|------|
| Memory Profiling | تحليل الذاكرة | `performance-tests/memory-profiling-test.js` |
| DB Performance | أداء قاعدة البيانات | `performance-tests/database-performance-test.js` |
| CDN Performance | أداء CDN | `performance-tests/cdn-performance-test.js` |

## 💾 النسخ الاحتياطي

### نسخ احتياطي للمشروع
```bash
./scripts/auto-backup.sh /path/to/project /path/to/backup
```

### نسخ احتياطي لقاعدة البيانات
```bash
./scripts/db-backup.sh mysql database_name /path/to/backup
```

### نسخ احتياطي تزايدي
```bash
./scripts/incremental-backup.sh /path/to/project /path/to/backup
```

### استعادة
```bash
./scripts/auto-restore.sh /path/to/backup.tar.gz
```

## 📊 لوحة التحكم الويب

### الميزات
- ✅ تشغيل جميع الاختبارات بنقرة واحدة
- ✅ عرض التقارير والإحصائيات
- ✅ إدارة النتائج (عرض/حذف)
- ✅ واجهة عربية سهلة الاستخدام
- ✅ رسوم بيانية تفاعلية

### API Endpoints

#### Tests
- `GET /api/tests` - قائمة الاختبارات
- `POST /api/tests/run` - تشغيل اختبار

#### Reports
- `GET /api/reports` - جميع التقارير
- `GET /api/reports/:filename` - تقرير محدد
- `DELETE /api/reports/:filename` - حذف تقرير

#### Statistics
- `GET /api/stats` - إحصائيات شاملة

#### Backup
- `POST /api/backup` - إنشاء نسخة احتياطية

## 🔄 CI/CD

### GitHub Actions

```yaml
# .github/workflows/testing-suite.yml
# يتم تشغيله تلقائياً عند:
# - Push إلى main/develop
# - Pull Request
# - أسبوعياً (كل أحد)
```

### Docker

```bash
# بناء الصورة
docker build -t ultimate-testing-suite .

# تشغيل الحاوية
docker run -p 1001:1001 -p 1051:1051 ultimate-testing-suite

# أو استخدم docker-compose
docker-compose up -d
```

## 📢 الإشعارات

### Slack
```bash
export SLACK_WEBHOOK_URL="your-webhook-url"
./notifications/send-notification.sh slack "Test completed!"
```

### Discord
```bash
export DISCORD_WEBHOOK_URL="your-webhook-url"
./notifications/send-notification.sh discord "Test completed!"
```

### Email
```bash
export EMAIL_TO="your@email.com"
./notifications/send-notification.sh email "Test completed!"
```

## 📚 التوثيق

- **[ULTIMATE_TESTING_GUIDE.md](ULTIMATE_TESTING_GUIDE.md)** - دليل شامل
- **[web-dashboard/README.md](web-dashboard/README.md)** - دليل لوحة التحكم
- **[README.md](README.md)** - دليل الإصدارات السابقة

## ⚠️ ملاحظات مهمة

### الاختبارات الآمنة
- ✅ جميع اختبارات الأمان المتقدمة
- ✅ جميع اختبارات الأداء
- ⚠️ قد تؤدي إلى تفعيل rate limiting

### الاختبارات التدميرية
- ❌ **لا تشغلها على الإنتاج أبداً**
- ✅ تتطلب تأكيد صريح
- ✅ نسخ احتياطي تلقائي
- ⚠️ قد تعطل التطبيق

## 🎯 الإصدارات

### v5.0.0 (2025-11-18)
- ✨ لوحة تحكم ويب متكاملة
- ✨ 8 اختبارات أمان جديدة
- ✨ 3 اختبارات أداء
- ✨ نظام نسخ احتياطي متقدم
- ✨ تكامل CI/CD
- ✨ نظام إشعارات

### v4.0.0 (2025-11-18)
- ✨ اختبارات أمان أساسية
- ✨ نسخ احتياطي تلقائي
- ✨ تقارير HTML/JSON

---

**صنع بـ ❤️ من Ultimate Testing Suite Team**

**الإصدار**: 5.0.0  
**التاريخ**: 2025-11-18  
**الحالة**: ✅ جاهز للاستخدام

🎯 **ابدأ الآن**: `cd test/web-dashboard/backend && npm install && npm start`

