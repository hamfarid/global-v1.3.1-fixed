<template>
  <footer class="dashboard-footer">
    <div class="footer-content">
      <div class="footer-section">
        <h4>🔐 Security Testing Dashboard</h4>
        <p class="footer-description">
          منصة شاملة لاختبار الأمان والأداء وتحليل الثغرات
        </p>
        <div class="version-info">
          <span class="version-badge">v2.0.0</span>
          <span class="status-badge" :class="{ online: isBackendOnline }">
            {{ isBackendOnline ? '🟢 متصل' : '🔴 غير متصل' }}
          </span>
        </div>
      </div>

      <div class="footer-section">
        <h5>🧪 الاختبارات</h5>
        <ul class="footer-links">
          <li><a href="#" @click.prevent="$emit('navigate', 'tests')">جميع الاختبارات</a></li>
          <li><a href="#" @click.prevent="$emit('navigate', 'security')">اختبارات الأمان</a></li>
          <li><a href="#" @click.prevent="$emit('navigate', 'performance')">اختبارات الأداء</a></li>
          <li><a href="#" @click.prevent="$emit('navigate', 'session-hijacking')">اختبار اختطاف الجلسة</a></li>
        </ul>
      </div>

      <div class="footer-section">
        <h5>📊 التقارير</h5>
        <ul class="footer-links">
          <li><a href="#" @click.prevent="$emit('navigate', 'reports')">جميع التقارير</a></li>
          <li><a href="#" @click.prevent="$emit('navigate', 'intelligent-report')">التقرير الذكي</a></li>
          <li><a href="#" @click.prevent="$emit('navigate', 'comparison')">المقارنة</a></li>
          <li><a href="#" @click.prevent="$emit('navigate', 'monitoring')">المراقبة</a></li>
        </ul>
      </div>

      <div class="footer-section">
        <h5>🔧 الأدوات</h5>
        <ul class="footer-links">
          <li><a href="#" @click.prevent="$emit('navigate', 'analysis')">التحليل الأولي</a></li>
          <li><a href="#" @click.prevent="$emit('navigate', 'vpn')">إعدادات VPN</a></li>
          <li><a href="#" @click.prevent="$emit('navigate', 'settings')">الإعدادات</a></li>
          <li><a href="#" @click.prevent="showShortcuts = true">اختصارات لوحة المفاتيح</a></li>
        </ul>
      </div>

      <div class="footer-section">
        <h5>📚 المساعدة</h5>
        <ul class="footer-links">
          <li><a href="https://github.com/your-repo/docs" target="_blank" rel="noopener">التوثيق</a></li>
          <li><a href="https://github.com/your-repo/issues" target="_blank" rel="noopener">الإبلاغ عن مشكلة</a></li>
          <li><a href="https://owasp.org/www-project-web-security-testing-guide/" target="_blank" rel="noopener">OWASP Guide</a></li>
          <li><a href="#" @click.prevent="showAbout = true">حول المنصة</a></li>
        </ul>
      </div>
    </div>

    <div class="footer-bottom">
      <div class="footer-stats">
        <span class="stat">
          <span class="stat-icon">🧪</span>
          <span class="stat-value">{{ testCount }}</span>
          <span class="stat-label">اختبار</span>
        </span>
        <span class="stat">
          <span class="stat-icon">📄</span>
          <span class="stat-value">{{ reportCount }}</span>
          <span class="stat-label">تقرير</span>
        </span>
        <span class="stat">
          <span class="stat-icon">🛡️</span>
          <span class="stat-value">{{ vulnerabilityCount }}</span>
          <span class="stat-label">ثغرة مكتشفة</span>
        </span>
      </div>

      <div class="footer-copyright">
        <p>
          © {{ currentYear }} Security Testing Dashboard. جميع الحقوق محفوظة.
        </p>
        <p class="footer-disclaimer">
          تحذير: استخدم هذه الأدوات فقط على الأنظمة التي تملك صلاحية اختبارها.
        </p>
      </div>

      <div class="footer-social">
        <a href="https://github.com/your-repo" target="_blank" rel="noopener" class="social-link" title="GitHub">
          <svg viewBox="0 0 24 24" fill="currentColor" width="20" height="20">
            <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z"/>
          </svg>
        </a>
        <a href="https://twitter.com/your-handle" target="_blank" rel="noopener" class="social-link" title="Twitter">
          <svg viewBox="0 0 24 24" fill="currentColor" width="20" height="20">
            <path d="M23.953 4.57a10 10 0 01-2.825.775 4.958 4.958 0 002.163-2.723c-.951.555-2.005.959-3.127 1.184a4.92 4.92 0 00-8.384 4.482C7.69 8.095 4.067 6.13 1.64 3.162a4.822 4.822 0 00-.666 2.475c0 1.71.87 3.213 2.188 4.096a4.904 4.904 0 01-2.228-.616v.06a4.923 4.923 0 003.946 4.827 4.996 4.996 0 01-2.212.085 4.936 4.936 0 004.604 3.417 9.867 9.867 0 01-6.102 2.105c-.39 0-.779-.023-1.17-.067a13.995 13.995 0 007.557 2.209c9.053 0 13.998-7.496 13.998-13.985 0-.21 0-.42-.015-.63A9.935 9.935 0 0024 4.59z"/>
          </svg>
        </a>
      </div>
    </div>

    <!-- Keyboard Shortcuts Modal -->
    <div v-if="showShortcuts" class="modal-overlay" @click="showShortcuts = false">
      <div class="modal-content shortcuts-modal" @click.stop>
        <h3>⌨️ اختصارات لوحة المفاتيح</h3>
        <div class="shortcuts-grid">
          <div class="shortcut">
            <kbd>Ctrl</kbd> + <kbd>K</kbd>
            <span>البحث السريع</span>
          </div>
          <div class="shortcut">
            <kbd>Ctrl</kbd> + <kbd>R</kbd>
            <span>تشغيل جميع الاختبارات</span>
          </div>
          <div class="shortcut">
            <kbd>Ctrl</kbd> + <kbd>Shift</kbd> + <kbd>R</kbd>
            <span>تحديث التقارير</span>
          </div>
          <div class="shortcut">
            <kbd>Esc</kbd>
            <span>إغلاق النوافذ المنبثقة</span>
          </div>
          <div class="shortcut">
            <kbd>1</kbd> - <kbd>6</kbd>
            <span>التنقل بين التبويبات</span>
          </div>
          <div class="shortcut">
            <kbd>?</kbd>
            <span>عرض هذه النافذة</span>
          </div>
        </div>
        <button @click="showShortcuts = false" class="btn btn-primary">إغلاق</button>
      </div>
    </div>

    <!-- About Modal -->
    <div v-if="showAbout" class="modal-overlay" @click="showAbout = false">
      <div class="modal-content about-modal" @click.stop>
        <h3>🔐 حول منصة اختبار الأمان</h3>
        <div class="about-content">
          <p>
            منصة شاملة لاختبار أمان تطبيقات الويب، تتضمن أكثر من 58 اختباراً متنوعاً
            تغطي جميع جوانب الأمان والأداء.
          </p>
          <h4>الميزات الرئيسية:</h4>
          <ul>
            <li>🔐 اختبارات اختطاف الجلسة (Session Hijacking)</li>
            <li>🛡️ كشف سرقة التوكن (Token Theft Detection)</li>
            <li>🍪 تدقيق أمان الكوكيز (Cookie Security Audit)</li>
            <li>📊 تقارير ذكية مع توصيات</li>
            <li>🔍 تحليل شامل للبنية التحتية</li>
            <li>📈 مراقبة الأداء في الوقت الفعلي</li>
          </ul>
          <h4>التقنيات المستخدمة:</h4>
          <div class="tech-badges">
            <span class="tech-badge">Vue.js 3</span>
            <span class="tech-badge">Node.js</span>
            <span class="tech-badge">SQLite</span>
            <span class="tech-badge">Playwright</span>
            <span class="tech-badge">k6</span>
            <span class="tech-badge">OWASP ZAP</span>
            <span class="tech-badge">Nuclei</span>
          </div>
        </div>
        <button @click="showAbout = false" class="btn btn-primary">إغلاق</button>
      </div>
    </div>
  </footer>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue';

const props = defineProps({
  testCount: {
    type: Number,
    default: 58
  },
  reportCount: {
    type: Number,
    default: 0
  },
  vulnerabilityCount: {
    type: Number,
    default: 0
  }
});

const emit = defineEmits(['navigate']);

const showShortcuts = ref(false);
const showAbout = ref(false);
const isBackendOnline = ref(false);

const currentYear = computed(() => new Date().getFullYear());

// Check backend status
const checkBackendStatus = async () => {
  try {
    const response = await fetch('http://localhost:1005/health');
    isBackendOnline.value = response.ok;
  } catch {
    isBackendOnline.value = false;
  }
};

// Keyboard shortcuts
const handleKeydown = (e) => {
  if (e.key === '?' && !e.ctrlKey && !e.metaKey) {
    showShortcuts.value = true;
  }
  if (e.key === 'Escape') {
    showShortcuts.value = false;
    showAbout.value = false;
  }
};

onMounted(() => {
  checkBackendStatus();
  setInterval(checkBackendStatus, 30000);
  document.addEventListener('keydown', handleKeydown);
});

onUnmounted(() => {
  document.removeEventListener('keydown', handleKeydown);
});
</script>

<style scoped>
.dashboard-footer {
  background: linear-gradient(180deg, #0d0d12 0%, #1a1a2e 100%);
  border-top: 1px solid #2a2a4a;
  padding: 3rem 2rem 1.5rem;
  margin-top: 4rem;
}

.footer-content {
  display: grid;
  grid-template-columns: 2fr repeat(4, 1fr);
  gap: 2rem;
  max-width: 1400px;
  margin: 0 auto;
}

.footer-section h4 {
  color: #00ff88;
  font-size: 1.25rem;
  margin-bottom: 1rem;
}

.footer-section h5 {
  color: #00d4ff;
  font-size: 0.95rem;
  margin-bottom: 1rem;
  font-weight: 600;
}

.footer-description {
  color: #888;
  font-size: 0.9rem;
  line-height: 1.6;
  margin-bottom: 1rem;
}

.version-info {
  display: flex;
  gap: 0.75rem;
  align-items: center;
}

.version-badge {
  background: rgba(0, 255, 136, 0.1);
  color: #00ff88;
  padding: 0.25rem 0.75rem;
  border-radius: 4px;
  font-size: 0.8rem;
  font-family: 'Fira Code', monospace;
}

.status-badge {
  color: #ff4444;
  font-size: 0.8rem;
  transition: color 0.3s;
}

.status-badge.online {
  color: #00ff88;
}

.footer-links {
  list-style: none;
  padding: 0;
  margin: 0;
}

.footer-links li {
  margin-bottom: 0.5rem;
}

.footer-links a {
  color: #888;
  text-decoration: none;
  font-size: 0.85rem;
  transition: color 0.2s;
}

.footer-links a:hover {
  color: #00d4ff;
}

.footer-bottom {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 1.5rem;
  max-width: 1400px;
  margin: 2rem auto 0;
  padding-top: 2rem;
  border-top: 1px solid #2a2a4a;
}

.footer-stats {
  display: flex;
  gap: 2rem;
}

.stat {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  color: #666;
  font-size: 0.85rem;
}

.stat-icon {
  font-size: 1rem;
}

.stat-value {
  color: #00ff88;
  font-weight: 600;
  font-family: 'Fira Code', monospace;
}

.footer-copyright {
  text-align: center;
  flex: 1;
}

.footer-copyright p {
  color: #666;
  font-size: 0.8rem;
  margin: 0;
}

.footer-disclaimer {
  color: #ff8800 !important;
  margin-top: 0.5rem !important;
  font-size: 0.75rem !important;
}

.footer-social {
  display: flex;
  gap: 1rem;
}

.social-link {
  color: #666;
  transition: color 0.2s, transform 0.2s;
}

.social-link:hover {
  color: #00d4ff;
  transform: translateY(-2px);
}

/* Modal Styles */
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.8);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  backdrop-filter: blur(4px);
}

.modal-content {
  background: #1a1a2e;
  border: 1px solid #2a2a4a;
  border-radius: 12px;
  padding: 2rem;
  max-width: 600px;
  width: 90%;
  max-height: 80vh;
  overflow-y: auto;
}

.modal-content h3 {
  color: #00ff88;
  margin-bottom: 1.5rem;
  font-size: 1.25rem;
}

.shortcuts-grid {
  display: grid;
  gap: 1rem;
  margin-bottom: 1.5rem;
}

.shortcut {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0.75rem 1rem;
  background: rgba(0, 212, 255, 0.05);
  border-radius: 8px;
}

.shortcut span {
  color: #888;
}

kbd {
  background: #2a2a4a;
  color: #00d4ff;
  padding: 0.25rem 0.5rem;
  border-radius: 4px;
  font-family: 'Fira Code', monospace;
  font-size: 0.85rem;
  border: 1px solid #3a3a5a;
}

.about-content {
  color: #888;
  line-height: 1.8;
  margin-bottom: 1.5rem;
}

.about-content h4 {
  color: #00d4ff;
  margin: 1.5rem 0 0.75rem;
  font-size: 1rem;
}

.about-content ul {
  padding-left: 1.5rem;
}

.about-content li {
  margin-bottom: 0.5rem;
}

.tech-badges {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  margin-top: 0.75rem;
}

.tech-badge {
  background: rgba(0, 255, 136, 0.1);
  color: #00ff88;
  padding: 0.25rem 0.75rem;
  border-radius: 4px;
  font-size: 0.8rem;
}

.btn {
  padding: 0.75rem 1.5rem;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  font-size: 0.9rem;
  font-weight: 600;
  transition: all 0.2s;
}

.btn-primary {
  background: #00ff88;
  color: #000;
}

.btn-primary:hover {
  background: #00cc6a;
  transform: translateY(-1px);
}

/* Responsive */
@media (max-width: 1024px) {
  .footer-content {
    grid-template-columns: repeat(3, 1fr);
  }
  
  .footer-section:first-child {
    grid-column: span 3;
  }
}

@media (max-width: 768px) {
  .footer-content {
    grid-template-columns: repeat(2, 1fr);
  }
  
  .footer-section:first-child {
    grid-column: span 2;
  }
  
  .footer-bottom {
    flex-direction: column;
    text-align: center;
  }
  
  .footer-stats {
    justify-content: center;
  }
}

@media (max-width: 480px) {
  .footer-content {
    grid-template-columns: 1fr;
  }
  
  .footer-section:first-child {
    grid-column: span 1;
  }
}
</style>

