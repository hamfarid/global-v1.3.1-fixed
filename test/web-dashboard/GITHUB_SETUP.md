# إعداد GitHub - Ultimate Security Testing Dashboard

**دليل رفع المشروع إلى GitHub**

---

## 📋 الخطوات

### 1. إنشاء مستودع جديد على GitHub

1. اذهب إلى [GitHub](https://github.com)
2. انقر على "New repository"
3. أدخل اسم المستودع: `ultimate-security-testing-dashboard`
4. اختر Public أو Private
5. **لا** تضع علامة على "Initialize with README"
6. انقر "Create repository"

---

## 🚀 رفع الملفات

### الطريقة 1: استخدام Git من سطر الأوامر

```bash
# الانتقال إلى مجلد المشروع
cd "D:\APPS_AI\Test Site\global - V1.3\test\web-dashboard"

# تهيئة Git (إذا لم يكن موجوداً)
git init

# إضافة جميع الملفات
git add .

# إنشاء commit أولي
git commit -m "Initial commit: Ultimate Security Testing Dashboard v2.0"

# إضافة remote (استبدل YOUR_USERNAME و REPO_NAME)
git remote add origin https://github.com/YOUR_USERNAME/ultimate-security-testing-dashboard.git

# رفع الملفات
git branch -M main
git push -u origin main
```

### الطريقة 2: استخدام GitHub Desktop

1. افتح GitHub Desktop
2. File → Add Local Repository
3. اختر مجلد المشروع
4. Publish repository
5. أدخل اسم المستودع واختر Public/Private
6. انقر "Publish repository"

### الطريقة 3: استخدام VS Code

1. افتح المشروع في VS Code
2. Source Control (Ctrl+Shift+G)
3. Initialize Repository
4. Stage All Changes (+)
5. Commit Message: "Initial commit: Ultimate Security Testing Dashboard v2.0"
6. Commit (✓)
7. Publish Branch
8. اختر GitHub واتبع التعليمات

---

## 📝 أوامر Git الأساسية

```bash
# التحقق من الحالة
git status

# إضافة ملفات
git add .
git add filename.txt

# إنشاء commit
git commit -m "Your commit message"

# رفع التغييرات
git push origin main

# سحب التحديثات
git pull origin main

# إنشاء branch جديد
git checkout -b feature/new-feature

# عرض branches
git branch

# دمج branch
git merge feature/new-feature
```

---

## 🔐 إعدادات الأمان

### قبل الرفع

1. **تأكد من وجود `.gitignore`** ✅ (تم إنشاؤه)
2. **لا ترفع ملفات `.env`** - تحتوي على معلومات حساسة
3. **لا ترفع `node_modules/`** - كبير جداً
4. **لا ترفع ملفات قاعدة البيانات** - `.db`, `.sqlite`

### ملفات يجب عدم رفعها

- `.env` و `.env.*`
- `node_modules/`
- `*.db`, `*.sqlite`
- `logs/`
- `dist/`, `build/`
- `.vscode/`, `.idea/`

---

## 📦 محتوى المستودع

### الملفات المرفوعة

✅ **Frontend**
- `frontend/src/` - كود Vue.js
- `frontend/public/` - ملفات عامة
- `frontend/package.json` - التبعيات
- `frontend/vite.config.js` - إعدادات Vite

✅ **Backend**
- `backend/src/` - كود Express.js
- `backend/routes/` - مسارات API
- `backend/middleware/` - Middleware
- `backend/models/` - نماذج قاعدة البيانات
- `backend/package.json` - التبعيات

✅ **Docker**
- `Dockerfile` (frontend & backend)
- `docker-compose.yml`
- `docker-compose.dev.yml`

✅ **Documentation**
- `README.md`
- `CHANGELOG.md`
- `DEPLOYMENT.md`
- جميع ملفات التوثيق

✅ **Scripts**
- `scripts/setup.sh`
- `scripts/setup.ps1`
- `Makefile`

### الملفات غير المرفوعة (في .gitignore)

❌ `node_modules/`
❌ `.env`
❌ `*.db`
❌ `logs/`
❌ `dist/`
❌ `.vscode/`

---

## 🔄 تحديثات لاحقة

### بعد إجراء تغييرات

```bash
# إضافة التغييرات
git add .

# إنشاء commit
git commit -m "Description of changes"

# رفع التغييرات
git push origin main
```

---

## 📚 إعدادات GitHub Repository

### بعد الرفع

1. **إضافة وصف**
   - Settings → General → Description
   - "Ultimate Security Testing Dashboard - Complete security testing platform with Vue.js frontend and Express.js backend"

2. **إضافة Topics**
   - Topics: `security`, `testing`, `vuejs`, `express`, `docker`, `jwt`, `dashboard`

3. **إضافة README Badges**
   ```markdown
   ![Version](https://img.shields.io/badge/version-2.0.0-blue)
   ![License](https://img.shields.io/badge/license-MIT-green)
   ```

4. **إضافة License**
   - Add file → Create new file
   - Name: `LICENSE`
   - Choose MIT License template

---

## 🎯 Checklist قبل الرفع

- [x] إنشاء `.gitignore`
- [ ] التحقق من عدم وجود ملفات حساسة
- [ ] التحقق من عدم وجود `node_modules/`
- [ ] التحقق من عدم وجود `.env`
- [ ] إنشاء README.md جيد
- [ ] إضافة LICENSE
- [ ] اختبار المشروع محلياً
- [ ] إنشاء commit أولي
- [ ] رفع إلى GitHub

---

## 🚨 حل المشاكل

### خطأ: "remote origin already exists"
```bash
git remote remove origin
git remote add origin https://github.com/YOUR_USERNAME/REPO_NAME.git
```

### خطأ: "failed to push"
```bash
git pull origin main --rebase
git push origin main
```

### خطأ: "authentication failed"
```bash
# استخدام Personal Access Token
git remote set-url origin https://YOUR_TOKEN@github.com/YOUR_USERNAME/REPO_NAME.git
```

---

## 📖 روابط مفيدة

- [GitHub Docs](https://docs.github.com)
- [Git Handbook](https://guides.github.com/introduction/git-handbook/)
- [GitHub Desktop](https://desktop.github.com)

---

**ملاحظة:** تأكد من عدم رفع أي معلومات حساسة مثل:
- API keys
- Database passwords
- JWT secrets
- Private keys

---

*آخر تحديث: 8 ديسمبر 2025*

