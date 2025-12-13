<template>
  <div class="error-page" :class="pageType">
    <!-- 404 Not Found -->
    <div v-if="code === '404'" class="error-content">
      <div class="error-animation">
        <span class="glitch" data-text="404">404</span>
      </div>
      <h1>الصفحة غير موجودة</h1>
      <p class="error-description">
        عذراً، الصفحة التي تبحث عنها غير موجودة أو تم نقلها.
      </p>
      <div class="error-suggestions">
        <h3>قد تكون مهتماً بـ:</h3>
        <div class="suggestion-links">
          <a href="/" class="suggestion-link">
            <span class="icon">🏠</span>
            <span>الصفحة الرئيسية</span>
          </a>
          <a href="/tests" class="suggestion-link">
            <span class="icon">🧪</span>
            <span>الاختبارات</span>
          </a>
          <a href="/reports" class="suggestion-link">
            <span class="icon">📊</span>
            <span>التقارير</span>
          </a>
        </div>
      </div>
      <button @click="goBack" class="btn btn-primary">
        ← العودة للخلف
      </button>
    </div>

    <!-- 403 Forbidden -->
    <div v-else-if="code === '403'" class="error-content">
      <div class="error-animation">
        <div class="lock-icon">
          <svg viewBox="0 0 24 24" fill="currentColor" width="120" height="120">
            <path d="M12 1C8.676 1 6 3.676 6 7v2H4c-1.105 0-2 .895-2 2v10c0 1.105.895 2 2 2h16c1.105 0 2-.895 2-2V11c0-1.105-.895-2-2-2h-2V7c0-3.324-2.676-6-6-6zm0 2c2.276 0 4 1.724 4 4v2H8V7c0-2.276 1.724-4 4-4zm0 10c1.105 0 2 .895 2 2 0 .738-.405 1.376-1 1.723V18c0 .552-.448 1-1 1s-1-.448-1-1v-1.277c-.595-.347-1-.985-1-1.723 0-1.105.895-2 2-2z"/>
          </svg>
        </div>
      </div>
      <h1>الوصول مرفوض</h1>
      <p class="error-description">
        عذراً، ليس لديك صلاحية للوصول إلى هذه الصفحة.
      </p>
      <div class="error-details">
        <div class="detail-item">
          <span class="detail-icon">🔒</span>
          <span>قد تحتاج إلى تسجيل الدخول</span>
        </div>
        <div class="detail-item">
          <span class="detail-icon">👤</span>
          <span>تأكد من أن لديك الصلاحيات المطلوبة</span>
        </div>
        <div class="detail-item">
          <span class="detail-icon">📧</span>
          <span>تواصل مع المسؤول إذا كنت تعتقد أن هذا خطأ</span>
        </div>
      </div>
      <div class="action-buttons">
        <button @click="goToLogin" class="btn btn-primary">
          تسجيل الدخول
        </button>
        <button @click="goBack" class="btn btn-secondary">
          العودة للخلف
        </button>
      </div>
    </div>

    <!-- 500 Server Error -->
    <div v-else-if="code === '500'" class="error-content">
      <div class="error-animation">
        <span class="glitch error-500" data-text="500">500</span>
      </div>
      <h1>خطأ في الخادم</h1>
      <p class="error-description">
        حدث خطأ غير متوقع. فريقنا يعمل على حل المشكلة.
      </p>
      <div class="error-id" v-if="errorId">
        <span>معرف الخطأ:</span>
        <code>{{ errorId }}</code>
        <button @click="copyErrorId" class="copy-btn" title="نسخ">
          📋
        </button>
      </div>
      <div class="action-buttons">
        <button @click="retry" class="btn btn-primary">
          إعادة المحاولة
        </button>
        <button @click="reportError" class="btn btn-secondary">
          الإبلاغ عن المشكلة
        </button>
      </div>
    </div>

    <!-- 401 Unauthorized -->
    <div v-else-if="code === '401'" class="error-content">
      <div class="error-animation session-expired">
        <div class="clock-icon">⏰</div>
      </div>
      <h1>انتهت الجلسة</h1>
      <p class="error-description">
        انتهت صلاحية جلستك. يرجى تسجيل الدخول مرة أخرى.
      </p>
      <button @click="goToLogin" class="btn btn-primary btn-large">
        تسجيل الدخول
      </button>
    </div>

    <!-- 402 Payment Required -->
    <div v-else-if="code === '402'" class="error-content">
      <div class="error-animation">
        <div class="payment-icon">💳</div>
      </div>
      <h1>الدفع مطلوب</h1>
      <p class="error-description">
        هذه الميزة تتطلب اشتراكاً مدفوعاً. يرجى ترقية حسابك للوصول إلى هذا المحتوى.
      </p>
      <div class="subscription-info">
        <div class="plan-card">
          <span class="plan-icon">⭐</span>
          <div class="plan-content">
            <h4>الباقة الاحترافية</h4>
            <p>احصل على جميع الميزات المتقدمة</p>
          </div>
          <span class="plan-price">$9.99/شهر</span>
        </div>
      </div>
      <div class="action-buttons">
        <button @click="goToSubscription" class="btn btn-primary">
          💎 ترقية الآن
        </button>
        <button @click="goBack" class="btn btn-secondary">
          العودة للخلف
        </button>
      </div>
    </div>

    <!-- 405 Method Not Allowed -->
    <div v-else-if="code === '405'" class="error-content">
      <div class="error-animation">
        <span class="glitch error-405" data-text="405">405</span>
      </div>
      <h1>الطريقة غير مسموحة</h1>
      <p class="error-description">
        طريقة الطلب المستخدمة غير مدعومة لهذا المورد.
      </p>
      <div class="technical-info">
        <div class="tech-card">
          <span class="tech-label">الطريقة المستخدمة:</span>
          <code>{{ requestMethod || 'POST' }}</code>
        </div>
        <div class="tech-card">
          <span class="tech-label">الطرق المسموحة:</span>
          <code>{{ allowedMethods || 'GET, HEAD' }}</code>
        </div>
      </div>
      <div class="error-details">
        <div class="detail-item">
          <span class="detail-icon">🔧</span>
          <span>تأكد من استخدام الطريقة الصحيحة</span>
        </div>
        <div class="detail-item">
          <span class="detail-icon">📖</span>
          <span>راجع وثائق API للطرق المدعومة</span>
        </div>
      </div>
      <div class="action-buttons">
        <button @click="goBack" class="btn btn-primary">
          العودة للخلف
        </button>
        <button @click="viewDocs" class="btn btn-secondary">
          📚 عرض الوثائق
        </button>
      </div>
    </div>

    <!-- 406 Not Acceptable -->
    <div v-else-if="code === '406'" class="error-content">
      <div class="error-animation">
        <span class="glitch error-406" data-text="406">406</span>
      </div>
      <h1>غير مقبول</h1>
      <p class="error-description">
        الخادم لا يمكنه إنتاج استجابة تتوافق مع رؤوس Accept المرسلة في الطلب.
      </p>
      <div class="technical-info">
        <div class="tech-card">
          <span class="tech-label">نوع المحتوى المطلوب:</span>
          <code>{{ requestedType || 'application/xml' }}</code>
        </div>
        <div class="tech-card">
          <span class="tech-label">الأنواع المدعومة:</span>
          <code>application/json, text/html</code>
        </div>
      </div>
      <div class="error-details">
        <div class="detail-item">
          <span class="detail-icon">📝</span>
          <span>تحقق من رأس Accept في طلبك</span>
        </div>
        <div class="detail-item">
          <span class="detail-icon">🔄</span>
          <span>جرب تغيير تنسيق الاستجابة المطلوب</span>
        </div>
      </div>
      <div class="action-buttons">
        <button @click="goBack" class="btn btn-primary">
          العودة للخلف
        </button>
        <button @click="reportError" class="btn btn-secondary">
          الإبلاغ عن المشكلة
        </button>
      </div>
    </div>

    <!-- 429 Too Many Requests -->
    <div v-else-if="code === '429'" class="error-content">
      <div class="error-animation">
        <div class="throttle-icon">🚫</div>
      </div>
      <h1>طلبات كثيرة جداً</h1>
      <p class="error-description">
        لقد تجاوزت الحد المسموح من الطلبات. يرجى الانتظار قبل المحاولة مرة أخرى.
      </p>
      <div class="countdown" v-if="retryAfter">
        <span>المحاولة بعد:</span>
        <span class="countdown-timer">{{ formatTime(retryAfter) }}</span>
      </div>
      <button @click="goBack" class="btn btn-secondary">
        العودة للخلف
      </button>
    </div>

    <!-- 501 Not Implemented -->
    <div v-else-if="code === '501'" class="error-content">
      <div class="error-animation">
        <span class="glitch error-501" data-text="501">501</span>
        <div class="construction-icon">🚧</div>
      </div>
      <h1>غير منفذ</h1>
      <p class="error-description">
        الخادم لا يدعم الوظيفة المطلوبة لإتمام الطلب. هذه الميزة قيد التطوير.
      </p>
      <div class="coming-soon-info">
        <div class="info-card">
          <span class="info-icon">🔨</span>
          <div class="info-content">
            <h4>قيد التطوير</h4>
            <p>نعمل على إضافة هذه الميزة قريباً</p>
          </div>
        </div>
      </div>
      <div class="error-details">
        <div class="detail-item">
          <span class="detail-icon">📅</span>
          <span>متوقع الإصدار: قريباً</span>
        </div>
        <div class="detail-item">
          <span class="detail-icon">📧</span>
          <span>اشترك للحصول على إشعار عند الإطلاق</span>
        </div>
      </div>
      <div class="action-buttons">
        <button @click="goBack" class="btn btn-primary">
          العودة للخلف
        </button>
        <button @click="subscribeFeature" class="btn btn-secondary">
          🔔 أبلغني عند الإطلاق
        </button>
      </div>
    </div>

    <!-- 502 Bad Gateway -->
    <div v-else-if="code === '502'" class="error-content">
      <div class="error-animation">
        <span class="glitch error-502" data-text="502">502</span>
      </div>
      <h1>خطأ في البوابة</h1>
      <p class="error-description">
        الخادم الوسيط تلقى استجابة غير صالحة من الخادم الأصلي.
      </p>
      <div class="error-details">
        <div class="detail-item">
          <span class="detail-icon">🔄</span>
          <span>جاري إعادة المحاولة تلقائياً...</span>
        </div>
        <div class="detail-item">
          <span class="detail-icon">🌐</span>
          <span>تحقق من اتصال الشبكة</span>
        </div>
        <div class="detail-item">
          <span class="detail-icon">⏱️</span>
          <span>الخدمة قد تكون قيد الصيانة</span>
        </div>
      </div>
      <div class="action-buttons">
        <button @click="retry" class="btn btn-primary">
          🔄 إعادة المحاولة
        </button>
        <button @click="checkStatus" class="btn btn-secondary">
          📊 حالة الخدمة
        </button>
      </div>
    </div>

    <!-- 503 Service Unavailable -->
    <div v-else-if="code === '503'" class="error-content">
      <div class="error-animation">
        <div class="maintenance-icon">
          <svg viewBox="0 0 24 24" fill="currentColor" width="100" height="100">
            <path d="M22.7 19l-9.1-9.1c.9-2.3.4-5-1.5-6.9-2-2-5-2.4-7.4-1.3L9 6 6 9 1.6 4.7C.4 7.1.9 10.1 2.9 12.1c1.9 1.9 4.6 2.4 6.9 1.5l9.1 9.1c.4.4 1 .4 1.4 0l2.3-2.3c.5-.4.5-1.1.1-1.4z"/>
          </svg>
        </div>
      </div>
      <h1>الخدمة غير متاحة</h1>
      <p class="error-description">
        الخادم غير قادر على معالجة الطلب حالياً. قد يكون في وضع الصيانة.
      </p>
      <div class="maintenance-info">
        <div class="info-card">
          <span class="info-icon">🛠️</span>
          <div class="info-content">
            <h4>صيانة مجدولة</h4>
            <p>نعمل على تحسين الخدمة. سنعود قريباً.</p>
          </div>
        </div>
      </div>
      <div class="estimated-time" v-if="retryAfter">
        <span>الوقت المتوقع للعودة:</span>
        <span class="time-badge">{{ formatTime(retryAfter) }}</span>
      </div>
      <div class="action-buttons">
        <button @click="retry" class="btn btn-primary">
          🔄 تحديث الصفحة
        </button>
        <button @click="subscribeNotification" class="btn btn-secondary">
          🔔 أبلغني عند العودة
        </button>
      </div>
    </div>

    <!-- 504 Gateway Timeout -->
    <div v-else-if="code === '504'" class="error-content">
      <div class="error-animation">
        <span class="glitch error-504" data-text="504">504</span>
        <div class="timeout-indicator">
          <div class="timeout-circle"></div>
        </div>
      </div>
      <h1>انتهت مهلة البوابة</h1>
      <p class="error-description">
        الخادم لم يستجب في الوقت المحدد. قد يكون مشغولاً أو غير متاح.
      </p>
      <div class="error-details">
        <div class="detail-item">
          <span class="detail-icon">⏰</span>
          <span>انتهت مهلة الاتصال ({{ timeout || 30 }} ثانية)</span>
        </div>
        <div class="detail-item">
          <span class="detail-icon">📶</span>
          <span>تحقق من سرعة الإنترنت لديك</span>
        </div>
        <div class="detail-item">
          <span class="detail-icon">🔁</span>
          <span>حاول مرة أخرى بعد قليل</span>
        </div>
      </div>
      <div class="action-buttons">
        <button @click="retryWithTimeout" class="btn btn-primary">
          🔄 إعادة المحاولة (مهلة أطول)
        </button>
        <button @click="goBack" class="btn btn-secondary">
          العودة للخلف
        </button>
      </div>
    </div>

    <!-- 505 HTTP Version Not Supported -->
    <div v-else-if="code === '505'" class="error-content">
      <div class="error-animation">
        <span class="glitch error-505" data-text="505">505</span>
      </div>
      <h1>إصدار HTTP غير مدعوم</h1>
      <p class="error-description">
        الخادم لا يدعم إصدار بروتوكول HTTP المستخدم في الطلب.
      </p>
      <div class="technical-info">
        <div class="tech-card">
          <span class="tech-label">الإصدار المطلوب:</span>
          <code>{{ httpVersion || 'HTTP/2.0' }}</code>
        </div>
        <div class="tech-card">
          <span class="tech-label">الإصدارات المدعومة:</span>
          <code>HTTP/1.1, HTTP/2.0</code>
        </div>
      </div>
      <div class="error-details">
        <div class="detail-item">
          <span class="detail-icon">🌐</span>
          <span>تأكد من تحديث المتصفح إلى أحدث إصدار</span>
        </div>
        <div class="detail-item">
          <span class="detail-icon">🔧</span>
          <span>تحقق من إعدادات البروكسي</span>
        </div>
      </div>
      <div class="action-buttons">
        <button @click="goBack" class="btn btn-primary">
          العودة للخلف
        </button>
        <button @click="reportError" class="btn btn-secondary">
          الإبلاغ عن المشكلة
        </button>
      </div>
    </div>

    <!-- 506 Variant Also Negotiates -->
    <div v-else-if="code === '506'" class="error-content">
      <div class="error-animation">
        <span class="glitch error-506" data-text="506">506</span>
      </div>
      <h1>خطأ في التفاوض</h1>
      <p class="error-description">
        حدث خطأ في تكوين الخادم أثناء التفاوض على محتوى الاستجابة.
      </p>
      <div class="error-details">
        <div class="detail-item">
          <span class="detail-icon">⚙️</span>
          <span>خطأ في تكوين الخادم</span>
        </div>
        <div class="detail-item">
          <span class="detail-icon">📧</span>
          <span>تم إبلاغ فريق الدعم الفني</span>
        </div>
        <div class="detail-item">
          <span class="detail-icon">🔄</span>
          <span>جاري العمل على إصلاح المشكلة</span>
        </div>
      </div>
      <div class="action-buttons">
        <button @click="goBack" class="btn btn-primary">
          العودة للخلف
        </button>
        <button @click="contactSupport" class="btn btn-secondary">
          📞 تواصل مع الدعم
        </button>
      </div>
    </div>

    <!-- Generic Error -->
    <div v-else class="error-content">
      <div class="error-animation">
        <span class="glitch" :data-text="code">{{ code }}</span>
      </div>
      <h1>حدث خطأ</h1>
      <p class="error-description">
        {{ message || 'حدث خطأ غير متوقع. يرجى المحاولة مرة أخرى.' }}
      </p>
      <button @click="goBack" class="btn btn-primary">
        العودة للخلف
      </button>
    </div>

    <!-- Background decoration -->
    <div class="bg-decoration">
      <div class="grid-lines"></div>
      <div class="floating-shapes">
        <div class="shape shape-1">🔐</div>
        <div class="shape shape-2">🛡️</div>
        <div class="shape shape-3">⚡</div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue';
import { useRouter } from 'vue-router';

const props = defineProps({
  code: {
    type: String,
    default: '404'
  },
  message: {
    type: String,
    default: ''
  },
  errorId: {
    type: String,
    default: ''
  },
  retryAfter: {
    type: Number,
    default: 0
  },
  timeout: {
    type: Number,
    default: 30
  },
  httpVersion: {
    type: String,
    default: 'HTTP/2.0'
  },
  requestMethod: {
    type: String,
    default: 'POST'
  },
  allowedMethods: {
    type: String,
    default: 'GET, HEAD'
  },
  requestedType: {
    type: String,
    default: 'application/xml'
  }
});

const emit = defineEmits(['retry', 'report', 'subscribe', 'contact', 'upgrade', 'docs', 'feature-subscribe']);

const router = useRouter ? useRouter() : { push: () => {}, go: () => {} };

const countdown = ref(props.retryAfter);
let countdownInterval = null;

const pageType = computed(() => `error-${props.code}`);

const goBack = () => {
  if (window.history.length > 1) {
    window.history.back();
  } else {
    window.location.href = '/';
  }
};

const goToLogin = () => {
  window.location.href = '/login';
};

const retry = () => {
  emit('retry');
  window.location.reload();
};

const reportError = () => {
  emit('report', props.errorId);
  // Open issue reporting
  window.open(`https://github.com/your-repo/issues/new?title=Error%20${props.code}&body=Error%20ID:%20${props.errorId}`, '_blank');
};

const copyErrorId = async () => {
  try {
    await navigator.clipboard.writeText(props.errorId);
    alert('تم نسخ معرف الخطأ');
  } catch (e) {
    console.error('Copy failed:', e);
  }
};

const formatTime = (seconds) => {
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
};

const checkStatus = () => {
  // Open status page
  window.open('/status', '_blank');
};

const subscribeNotification = () => {
  emit('subscribe');
  alert('سيتم إبلاغك عند عودة الخدمة');
};

const retryWithTimeout = () => {
  emit('retry', { extendedTimeout: true });
  window.location.reload();
};

const contactSupport = () => {
  emit('contact');
  window.open('mailto:support@example.com?subject=Error%20506%20Report', '_blank');
};

const goToSubscription = () => {
  emit('upgrade');
  window.location.href = '/subscription';
};

const viewDocs = () => {
  emit('docs');
  window.open('/docs/api', '_blank');
};

const subscribeFeature = () => {
  emit('feature-subscribe');
  alert('سيتم إبلاغك عند إطلاق هذه الميزة');
};

onMounted(() => {
  if (props.retryAfter > 0) {
    countdown.value = props.retryAfter;
    countdownInterval = setInterval(() => {
      countdown.value--;
      if (countdown.value <= 0) {
        clearInterval(countdownInterval);
      }
    }, 1000);
  }
});

onUnmounted(() => {
  if (countdownInterval) {
    clearInterval(countdownInterval);
  }
});
</script>

<style scoped>
.error-page {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #0a0a0f 0%, #1a1a2e 50%, #16213e 100%);
  position: relative;
  overflow: hidden;
  padding: 2rem;
  direction: rtl;
}

.error-content {
  text-align: center;
  z-index: 10;
  max-width: 600px;
}

.error-animation {
  margin-bottom: 2rem;
}

.glitch {
  font-size: 8rem;
  font-weight: 900;
  font-family: 'Fira Code', monospace;
  color: #00ff88;
  text-shadow: 
    0 0 10px rgba(0, 255, 136, 0.5),
    0 0 20px rgba(0, 255, 136, 0.3),
    0 0 40px rgba(0, 255, 136, 0.2);
  position: relative;
  animation: glitch 1s infinite;
}

.glitch::before,
.glitch::after {
  content: attr(data-text);
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
}

.glitch::before {
  color: #ff0044;
  animation: glitch-1 0.3s infinite;
  clip-path: polygon(0 0, 100% 0, 100% 45%, 0 45%);
  left: 2px;
}

.glitch::after {
  color: #00d4ff;
  animation: glitch-2 0.3s infinite;
  clip-path: polygon(0 55%, 100% 55%, 100% 100%, 0 100%);
  left: -2px;
}

.error-500 {
  color: #ff4444;
  text-shadow: 
    0 0 10px rgba(255, 68, 68, 0.5),
    0 0 20px rgba(255, 68, 68, 0.3);
}

@keyframes glitch {
  0%, 100% { transform: translate(0); }
  20% { transform: translate(-2px, 2px); }
  40% { transform: translate(-2px, -2px); }
  60% { transform: translate(2px, 2px); }
  80% { transform: translate(2px, -2px); }
}

@keyframes glitch-1 {
  0%, 100% { transform: translate(0); opacity: 0.8; }
  50% { transform: translate(-3px, 0); opacity: 0.5; }
}

@keyframes glitch-2 {
  0%, 100% { transform: translate(0); opacity: 0.8; }
  50% { transform: translate(3px, 0); opacity: 0.5; }
}

.lock-icon {
  color: #ff8800;
  animation: shake 0.5s ease-in-out infinite;
}

@keyframes shake {
  0%, 100% { transform: rotate(0); }
  25% { transform: rotate(-5deg); }
  75% { transform: rotate(5deg); }
}

.clock-icon {
  font-size: 6rem;
  animation: pulse 2s ease-in-out infinite;
}

.throttle-icon {
  font-size: 6rem;
  animation: bounce 1s ease-in-out infinite;
}

@keyframes pulse {
  0%, 100% { transform: scale(1); opacity: 1; }
  50% { transform: scale(1.1); opacity: 0.8; }
}

@keyframes bounce {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-20px); }
}

h1 {
  font-size: 2rem;
  color: #fff;
  margin-bottom: 1rem;
}

.error-description {
  color: #888;
  font-size: 1.1rem;
  line-height: 1.6;
  margin-bottom: 2rem;
}

.error-suggestions {
  background: rgba(0, 212, 255, 0.05);
  border: 1px solid rgba(0, 212, 255, 0.2);
  border-radius: 12px;
  padding: 1.5rem;
  margin-bottom: 2rem;
}

.error-suggestions h3 {
  color: #00d4ff;
  font-size: 1rem;
  margin-bottom: 1rem;
}

.suggestion-links {
  display: flex;
  gap: 1rem;
  justify-content: center;
  flex-wrap: wrap;
}

.suggestion-link {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.75rem 1.5rem;
  background: rgba(0, 255, 136, 0.1);
  border: 1px solid rgba(0, 255, 136, 0.2);
  border-radius: 8px;
  color: #00ff88;
  text-decoration: none;
  transition: all 0.3s ease;
}

.suggestion-link:hover {
  background: rgba(0, 255, 136, 0.2);
  transform: translateY(-2px);
}

.error-details {
  text-align: right;
  margin-bottom: 2rem;
}

.detail-item {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.75rem 1rem;
  background: rgba(255, 255, 255, 0.02);
  border-radius: 8px;
  margin-bottom: 0.5rem;
  color: #888;
}

.detail-icon {
  font-size: 1.25rem;
}

.error-id {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  margin-bottom: 2rem;
  color: #666;
}

.error-id code {
  background: #2a2a4a;
  padding: 0.5rem 1rem;
  border-radius: 4px;
  font-family: 'Fira Code', monospace;
  color: #00d4ff;
}

.copy-btn {
  background: transparent;
  border: none;
  cursor: pointer;
  font-size: 1rem;
  padding: 0.5rem;
  transition: transform 0.2s;
}

.copy-btn:hover {
  transform: scale(1.1);
}

.countdown {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 1rem;
  margin-bottom: 2rem;
  color: #888;
}

.countdown-timer {
  font-size: 2rem;
  font-family: 'Fira Code', monospace;
  color: #ff8800;
}

.action-buttons {
  display: flex;
  gap: 1rem;
  justify-content: center;
}

.btn {
  padding: 0.875rem 2rem;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  font-size: 1rem;
  font-weight: 600;
  transition: all 0.3s ease;
}

.btn-primary {
  background: linear-gradient(135deg, #00ff88 0%, #00cc6a 100%);
  color: #000;
}

.btn-primary:hover {
  transform: translateY(-2px);
  box-shadow: 0 10px 30px rgba(0, 255, 136, 0.3);
}

.btn-secondary {
  background: rgba(255, 255, 255, 0.1);
  color: #fff;
  border: 1px solid rgba(255, 255, 255, 0.2);
}

.btn-secondary:hover {
  background: rgba(255, 255, 255, 0.15);
}

.btn-large {
  padding: 1rem 3rem;
  font-size: 1.125rem;
}

/* Background Decoration */
.bg-decoration {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  pointer-events: none;
  overflow: hidden;
}

.grid-lines {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-image: 
    linear-gradient(rgba(0, 212, 255, 0.03) 1px, transparent 1px),
    linear-gradient(90deg, rgba(0, 212, 255, 0.03) 1px, transparent 1px);
  background-size: 50px 50px;
}

.floating-shapes {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
}

.shape {
  position: absolute;
  font-size: 2rem;
  opacity: 0.1;
  animation: float 20s infinite;
}

.shape-1 {
  top: 10%;
  left: 10%;
  animation-delay: 0s;
}

.shape-2 {
  top: 60%;
  right: 15%;
  animation-delay: -5s;
}

.shape-3 {
  bottom: 20%;
  left: 20%;
  animation-delay: -10s;
}

@keyframes float {
  0%, 100% { transform: translateY(0) rotate(0deg); }
  25% { transform: translateY(-20px) rotate(5deg); }
  50% { transform: translateY(0) rotate(0deg); }
  75% { transform: translateY(20px) rotate(-5deg); }
}

/* Error 502 Styles */
.error-502 {
  color: #ff6b35;
  text-shadow: 
    0 0 10px rgba(255, 107, 53, 0.5),
    0 0 20px rgba(255, 107, 53, 0.3);
}

/* Error 503 Styles - Service Unavailable */
.maintenance-icon {
  color: #ffd93d;
  animation: gear-rotate 4s linear infinite;
}

@keyframes gear-rotate {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}

.maintenance-info {
  margin: 2rem 0;
}

.info-card {
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 1.5rem;
  background: rgba(255, 217, 61, 0.1);
  border: 1px solid rgba(255, 217, 61, 0.3);
  border-radius: 12px;
}

.info-icon {
  font-size: 2.5rem;
}

.info-content h4 {
  color: #ffd93d;
  margin: 0 0 0.5rem 0;
}

.info-content p {
  color: #888;
  margin: 0;
}

.estimated-time {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 1rem;
  margin-bottom: 2rem;
  color: #888;
}

.time-badge {
  background: rgba(255, 217, 61, 0.2);
  color: #ffd93d;
  padding: 0.5rem 1rem;
  border-radius: 8px;
  font-family: 'Fira Code', monospace;
  font-weight: 600;
}

/* Error 504 Styles - Gateway Timeout */
.error-504 {
  color: #ff9f1c;
  text-shadow: 
    0 0 10px rgba(255, 159, 28, 0.5),
    0 0 20px rgba(255, 159, 28, 0.3);
}

.timeout-indicator {
  margin-top: 1rem;
}

.timeout-circle {
  width: 60px;
  height: 60px;
  border: 4px solid rgba(255, 159, 28, 0.2);
  border-top-color: #ff9f1c;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin: 0 auto;
}

@keyframes spin {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}

/* Error 505 Styles - HTTP Version Not Supported */
.error-505 {
  color: #e056fd;
  text-shadow: 
    0 0 10px rgba(224, 86, 253, 0.5),
    0 0 20px rgba(224, 86, 253, 0.3);
}

.technical-info {
  display: flex;
  gap: 1rem;
  justify-content: center;
  margin-bottom: 2rem;
  flex-wrap: wrap;
}

.tech-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.5rem;
  padding: 1rem 1.5rem;
  background: rgba(224, 86, 253, 0.1);
  border: 1px solid rgba(224, 86, 253, 0.3);
  border-radius: 8px;
}

.tech-label {
  color: #888;
  font-size: 0.85rem;
}

.tech-card code {
  color: #e056fd;
  font-family: 'Fira Code', monospace;
  font-size: 0.9rem;
}

/* Error 402 Styles - Payment Required */
.payment-icon {
  font-size: 6rem;
  animation: bounce-slow 2s ease-in-out infinite;
}

@keyframes bounce-slow {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-15px); }
}

.subscription-info {
  margin: 2rem 0;
}

.plan-card {
  display: flex;
  align-items: center;
  gap: 1rem;
  padding: 1.5rem;
  background: linear-gradient(135deg, rgba(255, 215, 0, 0.1) 0%, rgba(255, 165, 0, 0.1) 100%);
  border: 2px solid rgba(255, 215, 0, 0.3);
  border-radius: 12px;
  transition: all 0.3s ease;
}

.plan-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 10px 30px rgba(255, 215, 0, 0.2);
}

.plan-icon {
  font-size: 2.5rem;
}

.plan-content h4 {
  color: #ffd700;
  margin: 0 0 0.25rem 0;
}

.plan-content p {
  color: #888;
  margin: 0;
  font-size: 0.9rem;
}

.plan-price {
  margin-right: auto;
  font-size: 1.25rem;
  font-weight: 700;
  color: #00ff88;
}

/* Error 405 Styles - Method Not Allowed */
.error-405 {
  color: #fd79a8;
  text-shadow: 
    0 0 10px rgba(253, 121, 168, 0.5),
    0 0 20px rgba(253, 121, 168, 0.3);
}

/* Error 406 Styles - Not Acceptable */
.error-406 {
  color: #74b9ff;
  text-shadow: 
    0 0 10px rgba(116, 185, 255, 0.5),
    0 0 20px rgba(116, 185, 255, 0.3);
}

/* Error 501 Styles - Not Implemented */
.error-501 {
  color: #81ecec;
  text-shadow: 
    0 0 10px rgba(129, 236, 236, 0.5),
    0 0 20px rgba(129, 236, 236, 0.3);
}

.construction-icon {
  font-size: 3rem;
  margin-top: 1rem;
  animation: sway 2s ease-in-out infinite;
}

@keyframes sway {
  0%, 100% { transform: rotate(-5deg); }
  50% { transform: rotate(5deg); }
}

.coming-soon-info {
  margin: 2rem 0;
}

.coming-soon-info .info-card {
  background: rgba(129, 236, 236, 0.1);
  border: 1px solid rgba(129, 236, 236, 0.3);
}

.coming-soon-info .info-content h4 {
  color: #81ecec;
}

/* Error 506 Styles - Variant Also Negotiates */
.error-506 {
  color: #a29bfe;
  text-shadow: 
    0 0 10px rgba(162, 155, 254, 0.5),
    0 0 20px rgba(162, 155, 254, 0.3);
}

/* Responsive */
@media (max-width: 768px) {
  .glitch {
    font-size: 5rem;
  }
  
  .suggestion-links {
    flex-direction: column;
  }
  
  .action-buttons {
    flex-direction: column;
  }
  
  .technical-info {
    flex-direction: column;
  }
  
  .info-card {
    flex-direction: column;
    text-align: center;
  }
}
</style>

