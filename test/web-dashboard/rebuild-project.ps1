# 🔄 Rebuild Project Script
# Version: 1.0
# Date: 2025-11-20
# Purpose: Clean rebuild of the entire project

Write-Host "╔══════════════════════════════════════════════════════════════╗" -ForegroundColor Magenta
Write-Host "║                                                              ║" -ForegroundColor Magenta
Write-Host "║          🔄 إعادة بناء المشروع من الصفر                     ║" -ForegroundColor Magenta
Write-Host "║          Clean Rebuild - Ultimate Security Dashboard         ║" -ForegroundColor Magenta
Write-Host "║                                                              ║" -ForegroundColor Magenta
Write-Host "╚══════════════════════════════════════════════════════════════╝" -ForegroundColor Magenta

# Step 1: Check Docker
Write-Host "`n🔍 Step 1: فحص Docker..." -ForegroundColor Cyan
try {
    $dockerVersion = docker version 2>&1
    if ($LASTEXITCODE -ne 0) {
        throw "Docker not running"
    }
    Write-Host "   ✅ Docker مثبت" -ForegroundColor Green
    
    # Check if Docker daemon is running
    docker ps > $null 2>&1
    if ($LASTEXITCODE -ne 0) {
        Write-Host "   ❌ Docker Desktop غير مشغل!" -ForegroundColor Red
        Write-Host "`n⚠️  الرجاء:" -ForegroundColor Yellow
        Write-Host "   1. تشغيل Docker Desktop" -ForegroundColor White
        Write-Host "   2. انتظار حتى يصبح جاهزاً (أيقونة خضراء)" -ForegroundColor White
        Write-Host "   3. إعادة تشغيل هذا السكريبت" -ForegroundColor White
        Write-Host "`n   ثم شغّل: .\rebuild-project.ps1" -ForegroundColor Cyan
        exit 1
    }
    Write-Host "   ✅ Docker Desktop يعمل" -ForegroundColor Green
} catch {
    Write-Host "   ❌ Docker غير مثبت!" -ForegroundColor Red
    Write-Host "`n⚠️  الرجاء تثبيت Docker Desktop من:" -ForegroundColor Yellow
    Write-Host "   https://www.docker.com/products/docker-desktop" -ForegroundColor White
    exit 1
}

# Step 2: Stop and remove old build
Write-Host "`n🗑️  Step 2: إيقاف وحذف البناء القديم..." -ForegroundColor Cyan

Write-Host "   إيقاف الحاويات..." -ForegroundColor Yellow
docker-compose down 2>&1 | Out-Null

Write-Host "   حذف الصور والأحجام..." -ForegroundColor Yellow
docker-compose down --rmi all --volumes --remove-orphans 2>&1 | Out-Null

Write-Host "   تنظيف node_modules..." -ForegroundColor Yellow
$cleaned = 0
if (Test-Path "backend/node_modules") {
    Remove-Item -Recurse -Force "backend/node_modules" -ErrorAction SilentlyContinue
    Write-Host "      ✅ backend/node_modules" -ForegroundColor Green
    $cleaned++
}
if (Test-Path "frontend/node_modules") {
    Remove-Item -Recurse -Force "frontend/node_modules" -ErrorAction SilentlyContinue
    Write-Host "      ✅ frontend/node_modules" -ForegroundColor Green
    $cleaned++
}
if (Test-Path "testing/node_modules") {
    Remove-Item -Recurse -Force "testing/node_modules" -ErrorAction SilentlyContinue
    Write-Host "      ✅ testing/node_modules" -ForegroundColor Green
    $cleaned++
}

Write-Host "   ✅ تم تنظيف $cleaned مجلد" -ForegroundColor Green

# Step 3: Build new images
Write-Host "`n🔨 Step 3: بناء الصور الجديدة..." -ForegroundColor Cyan
Write-Host "   (قد يستغرق 2-5 دقائق...)" -ForegroundColor Yellow

docker-compose build --no-cache
if ($LASTEXITCODE -ne 0) {
    Write-Host "`n❌ فشل البناء!" -ForegroundColor Red
    Write-Host "   راجع الأخطاء أعلاه" -ForegroundColor Yellow
    exit 1
}

Write-Host "   ✅ تم بناء الصور بنجاح" -ForegroundColor Green

# Step 4: Start containers
Write-Host "`n🚀 Step 4: تشغيل الحاويات..." -ForegroundColor Cyan

docker-compose up -d
if ($LASTEXITCODE -ne 0) {
    Write-Host "`n❌ فشل تشغيل الحاويات!" -ForegroundColor Red
    exit 1
}

Write-Host "   ✅ الحاويات تعمل" -ForegroundColor Green

# Step 5: Wait for services
Write-Host "`n⏳ Step 5: انتظار بدء الخدمات..." -ForegroundColor Cyan
Write-Host "   انتظار 15 ثانية..." -ForegroundColor Yellow
Start-Sleep -Seconds 15

# Step 6: Check services
Write-Host "`n🔍 Step 6: التحقق من الخدمات..." -ForegroundColor Cyan

Write-Host "   Backend:  " -NoNewline -ForegroundColor White
$backendOk = $false
for ($i = 1; $i -le 3; $i++) {
    try {
        $response = Invoke-WebRequest -Uri "http://localhost:4005/api/tests" -UseBasicParsing -TimeoutSec 5 -ErrorAction Stop
        Write-Host "✅ يعمل! (Status: $($response.StatusCode))" -ForegroundColor Green
        $backendOk = $true
        break
    } catch {
        if ($i -lt 3) {
            Write-Host "⏳ محاولة $i/3..." -NoNewline -ForegroundColor Yellow
            Start-Sleep -Seconds 5
        } else {
            Write-Host "❌ غير متاح بعد 3 محاولات" -ForegroundColor Red
        }
    }
}

Write-Host "   Frontend: " -NoNewline -ForegroundColor White
$frontendOk = $false
for ($i = 1; $i -le 3; $i++) {
    try {
        $response = Invoke-WebRequest -Uri "http://localhost:4505" -UseBasicParsing -TimeoutSec 5 -ErrorAction Stop
        Write-Host "✅ يعمل! (Status: $($response.StatusCode))" -ForegroundColor Green
        $frontendOk = $true
        break
    } catch {
        if ($i -lt 3) {
            Write-Host "⏳ محاولة $i/3..." -NoNewline -ForegroundColor Yellow
            Start-Sleep -Seconds 5
        } else {
            Write-Host "❌ غير متاح بعد 3 محاولات" -ForegroundColor Red
        }
    }
}

# Step 7: Initialize database
Write-Host "`n🗄️  Step 7: تهيئة قاعدة البيانات..." -ForegroundColor Cyan
if ($backendOk) {
    docker-compose exec -T backend node database/init-db.js
    if ($LASTEXITCODE -eq 0) {
        Write-Host "   ✅ قاعدة البيانات جاهزة" -ForegroundColor Green
    } else {
        Write-Host "   ⚠️  فشل تهيئة قاعدة البيانات" -ForegroundColor Yellow
    }
} else {
    Write-Host "   ⏭️  تخطي (Backend غير متاح)" -ForegroundColor Yellow
}

# Step 8: Show status
Write-Host "`n╔══════════════════════════════════════════════════════════════╗" -ForegroundColor Green
Write-Host "║                                                              ║" -ForegroundColor Green
Write-Host "║                  ✅ البناء الجديد جاهز!                     ║" -ForegroundColor Green
Write-Host "║                                                              ║" -ForegroundColor Green
Write-Host "╚══════════════════════════════════════════════════════════════╝" -ForegroundColor Green

Write-Host "`n📊 الحالة النهائية:" -ForegroundColor Cyan
Write-Host "   Backend:  " -NoNewline -ForegroundColor White
if ($backendOk) { 
    Write-Host "✅ http://localhost:4005" -ForegroundColor Green 
} else { 
    Write-Host "❌ غير متاح - راجع السجلات: docker-compose logs backend" -ForegroundColor Red 
}

Write-Host "   Frontend: " -NoNewline -ForegroundColor White
if ($frontendOk) { 
    Write-Host "✅ http://localhost:4505" -ForegroundColor Green 
} else { 
    Write-Host "❌ غير متاح - راجع السجلات: docker-compose logs frontend" -ForegroundColor Red 
}

Write-Host "`n🐳 حالة الحاويات:" -ForegroundColor Cyan
docker-compose ps

Write-Host "`n🧪 لتشغيل الاختبارات:" -ForegroundColor Cyan
Write-Host "   cd testing" -ForegroundColor White
Write-Host "   npm install" -ForegroundColor White
Write-Host "   node run-all-tests.js" -ForegroundColor White

Write-Host "`n📚 التوثيق:" -ForegroundColor Cyan
Write-Host "   كيفية_تشغيل_الاختبارات.md" -ForegroundColor White
Write-Host "   README_TESTING.md" -ForegroundColor White
Write-Host "   TESTING_GUIDE.md" -ForegroundColor White

if ($backendOk -and $frontendOk) {
    Write-Host "`n🎉 كل شيء يعمل بنجاح!" -ForegroundColor Green
} else {
    Write-Host "`n⚠️  بعض الخدمات لا تعمل. راجع السجلات:" -ForegroundColor Yellow
    Write-Host "   docker-compose logs" -ForegroundColor White
}

