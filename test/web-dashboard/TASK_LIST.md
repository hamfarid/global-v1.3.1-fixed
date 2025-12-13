# 📋 قائمة المهام - Ultimate Security Testing Dashboard

**التاريخ:** 2025-11-21  
**المصدر:** prompts/new.md

---

## 🎯 الميزات المطلوبة

### 1. ✅ زر تفعيل VPN (7 خيارات)
- [ ] NordVPN
- [ ] Mullvad VPN
- [ ] ProtonVPN
- [ ] ExpressVPN
- [ ] Tor Network
- [ ] Proxychains
- [ ] Custom Proxy

### 2. ✅ زر "تشغيل جميع الاختبارات" (ما عدا المدمرة)
- [ ] Progress tracking
- [ ] Live logs
- [ ] Pause/Resume/Stop controls

### 3. ✅ التقرير الذكي الشامل
- [ ] تصنيف: ثغرات حقيقية / أخطاء برمجية / آمن
- [ ] توصيات المعالجة
- [ ] تصدير (PDF/JSON/CSV/HTML/Markdown)

### 4. ✅ إضافة 15+ اختبار جديد
- [ ] Nmap Port Scan
- [ ] RustScan Fast Scan
- [ ] Nikto Web Server Scan
- [ ] Nuclei Template Scan
- [ ] SQLMap SQL Injection
- [ ] **Sublist3r Subdomain Enumeration** ⭐
- [ ] OWASP Amass Subdomain
- [ ] theHarvester OSINT
- [ ] WhatWeb Fingerprinting
- [ ] Wafw00f WAF Detection
- [ ] Retire.js JS Vulnerabilities
- [ ] Dirb Directory Scan
- [ ] Gobuster Brute Force
- [ ] FFuf Fast Fuzzing
- [ ] WPScan WordPress

---

## 🔧 المرحلة 1: Backend

### الخطوة 1.1: تحديث Dependencies
- [ ] تحديث `backend/requirements.txt`
- [ ] إضافة PySocks, stem, python-nmap
- [ ] إضافة beautifulsoup4, lxml, validators
- [ ] إضافة dnspython, cryptography, pyOpenSSL
- [ ] إضافة jinja2, markdown, weasyprint, reportlab
- [ ] إضافة celery, redis, sqlalchemy
- [ ] تثبيت المكتبات: `pip install -r requirements.txt`

### الخطوة 1.2: إنشاء VPN Handler
- [ ] إنشاء `backend/vpn_handler.py`
- [ ] تنفيذ `VPNHandler` class
- [ ] تنفيذ `connect()` method
- [ ] تنفيذ `disconnect()` method
- [ ] تنفيذ `_connect_tor()`
- [ ] تنفيذ `_connect_proxychains()`
- [ ] تنفيذ `_connect_commercial_vpn()`
- [ ] تنفيذ `_connect_custom_proxy()`
- [ ] تنفيذ `get_current_ip()`

### الخطوة 1.3: إنشاء Test Runner
- [ ] إنشاء `backend/test_runner.py`
- [ ] تنفيذ `TestRun` class
- [ ] تنفيذ `TestRunner` class
- [ ] تنفيذ `create_test_run()`
- [ ] تنفيذ `start_test_run()`
- [ ] تنفيذ `_run_tests_worker()`
- [ ] تنفيذ `_categorize_result()`
- [ ] تنفيذ `pause_test_run()`
- [ ] تنفيذ `resume_test_run()`
- [ ] تنفيذ `stop_test_run()`

### الخطوة 1.4: تحديث Backend APIs
- [ ] استيراد `vpn_handler` و `test_runner` في `app.py`
- [ ] إضافة `/api/vpn/connect` endpoint
- [ ] إضافة `/api/vpn/disconnect` endpoint
- [ ] إضافة `/api/vpn/status` endpoint
- [ ] إضافة `/api/run-all-tests` endpoint
- [ ] إضافة `/api/test-run-status/<id>` endpoint
- [ ] إضافة `/api/test-run-pause/<id>` endpoint
- [ ] إضافة `/api/test-run-resume/<id>` endpoint
- [ ] إضافة `/api/test-run-stop/<id>` endpoint
- [ ] إضافة `/api/intelligent-report/<id>` endpoint

### الخطوة 1.5: تنفيذ الاختبارات الجديدة
- [ ] تنفيذ `execute_nmap_scan()`
- [ ] تنفيذ `execute_nikto_scan()`
- [ ] تنفيذ `execute_sqlmap_scan()`
- [ ] تنفيذ `execute_nuclei_scan()`
- [ ] **تنفيذ `execute_sublist3r_scan()`** ⭐
- [ ] تنفيذ `execute_amass_scan()`
- [ ] تنفيذ `execute_theharvester_scan()`
- [ ] تنفيذ `execute_whatweb_scan()`
- [ ] تنفيذ `execute_wafw00f_scan()`
- [ ] تنفيذ `execute_retirejs_scan()`
- [ ] تنفيذ `execute_dirb_scan()`
- [ ] تنفيذ `execute_gobuster_scan()`
- [ ] تنفيذ `execute_ffuf_scan()`
- [ ] تنفيذ `execute_wpscan_scan()`
- [ ] تنفيذ `execute_rustscan_scan()`

### الخطوة 1.6: اختبار Backend
- [ ] إنشاء `backend/test_backend.py`
- [ ] اختبار VPN APIs
- [ ] اختبار Run All Tests API
- [ ] اختبار Intelligent Report API
- [ ] تشغيل الاختبارات: `python test_backend.py`

---

## 🎨 المرحلة 2: Frontend

### الخطوة 2.1: تحديث Dependencies
- [ ] تحديث `frontend/package.json`
- [ ] إضافة chart.js, vue-chartjs
- [ ] تثبيت المكتبات: `npm install`

### الخطوة 2.2: إضافة VPN Control
- [ ] إضافة VPN control في `App.vue`
- [ ] إضافة `vpnEnabled` ref
- [ ] إضافة `vpnConnecting` ref
- [ ] إضافة `selectedVPN` ref
- [ ] إضافة `maskedIP` ref
- [ ] إضافة `vpnLocation` ref
- [ ] تنفيذ `toggleVPN()` function
- [ ] إضافة CSS للـ VPN control

### الخطوة 2.3: إضافة زر "تشغيل جميع الاختبارات"
- [ ] إضافة Run All Tests button في Tests Tab
- [ ] تنفيذ `runAllTestsExcludeDestructive()` function
- [ ] تنفيذ `monitorTestRun()` function
- [ ] إضافة Progress tracking UI
- [ ] إضافة Live logs display
- [ ] إضافة Pause/Resume/Stop buttons
- [ ] إضافة CSS للـ Run All Tests

### الخطوة 2.4: إضافة Intelligent Report Tab
- [ ] إنشاء Intelligent Report tab
- [ ] عرض Summary (Total, Secure, Vulnerabilities, Errors)
- [ ] عرض Vulnerabilities list
- [ ] عرض Errors list
- [ ] عرض Secure tests list
- [ ] عرض Recommendations
- [ ] إضافة Export buttons (PDF/JSON/CSV/HTML/Markdown)

---

## 🧪 المرحلة 3: Testing

### الخطوة 3.1: اختبار Backend
- [ ] تشغيل Backend: `python app.py`
- [ ] اختبار VPN connection
- [ ] اختبار Run All Tests
- [ ] اختبار Intelligent Report

### الخطوة 3.2: اختبار Frontend
- [ ] تشغيل Frontend: `npm run dev`
- [ ] اختبار VPN UI
- [ ] اختبار Run All Tests UI
- [ ] اختبار Progress tracking
- [ ] اختبار Live logs
- [ ] اختبار Pause/Resume/Stop
- [ ] اختبار Intelligent Report display
- [ ] اختبار Export functionality

### الخطوة 3.3: اختبار Integration
- [ ] اختبار VPN + Tests
- [ ] اختبار Run All Tests end-to-end
- [ ] اختبار Report generation
- [ ] اختبار Export في جميع الصيغ

---

## 🔧 المرحلة 4: تثبيت الأدوات

### الخطوة 4.1: تثبيت أدوات الأمان
- [ ] تثبيت Tor: `sudo apt-get install tor`
- [ ] تثبيت Nmap: `sudo apt-get install nmap`
- [ ] تثبيت Nikto: `sudo apt-get install nikto`
- [ ] تثبيت SQLMap: `sudo apt-get install sqlmap`
- [ ] تثبيت Nuclei: `go install -v github.com/projectdiscovery/nuclei/v2/cmd/nuclei@latest`
- [ ] **تثبيت Sublist3r: `git clone https://github.com/aboul3la/Sublist3r.git`** ⭐
- [ ] تثبيت Amass: `sudo apt-get install amass`
- [ ] تثبيت theHarvester: `sudo apt-get install theharvester`
- [ ] تثبيت WhatWeb: `sudo apt-get install whatweb`
- [ ] تثبيت Wafw00f: `pip install wafw00f`
- [ ] تثبيت Retire.js: `npm install -g retire`
- [ ] تثبيت Dirb: `sudo apt-get install dirb`
- [ ] تثبيت Gobuster: `sudo apt-get install gobuster`
- [ ] تثبيت FFuf: `go install github.com/ffuf/ffuf@latest`
- [ ] تثبيت WPScan: `gem install wpscan`
- [ ] تثبيت RustScan: `cargo install rustscan`

---

## 📊 الحالة الحالية

**المكتمل:**
- ✅ جميع المهام ذات الأولوية العالية (100%)
- ✅ جميع المهام ذات الأولوية المتوسطة (100%)
- ✅ تبويب المراقبة (Charts.js + Live Metrics)
- ✅ تبويب المقارنة (واجهة كاملة)
- ✅ ميزة التصدير (PDF/JSON/CSV)

**المطلوب:**
- ⏳ إضافة VPN Control
- ⏳ إضافة Run All Tests
- ⏳ إضافة Intelligent Report
- ⏳ إضافة 15+ اختبار جديد (بما فيها Sublist3r)

---

## 🎯 الأولويات

### 🔴 أولوية عالية
1. إضافة Sublist3r Subdomain Enumeration
2. إضافة VPN Control (Tor على الأقل)
3. إضافة Run All Tests button

### 🟡 أولوية متوسطة
4. إضافة Intelligent Report
5. إضافة باقي الاختبارات (Nmap, Nikto, SQLMap, إلخ)

### 🟢 أولوية منخفضة
6. تحسينات UI/UX
7. توثيق إضافي

---

**🚀 جاهز للبدء!**

