<template>
  <div class="forgot-password-page">
    <div class="auth-container">
      <div class="auth-card">
        <!-- Logo/Header -->
        <div class="auth-header">
          <div class="auth-logo">🔐</div>
          <h1 class="auth-title">نسيت كلمة المرور؟</h1>
          <p class="auth-subtitle">
            أدخل بريدك الإلكتروني وسنرسل لك رابطاً لإعادة تعيين كلمة المرور
          </p>
        </div>
        
        <!-- Success Message -->
        <div v-if="isSubmitted" class="success-message">
          <div class="success-icon">✅</div>
          <h2>تم إرسال الرابط!</h2>
          <p>
            تم إرسال رابط إعادة تعيين كلمة المرور إلى
            <strong>{{ email }}</strong>
          </p>
          <p class="success-note">
            يرجى التحقق من بريدك الإلكتروني (بما في ذلك مجلد البريد المزعج)
          </p>
          <div class="success-actions">
            <button @click="goToLogin" class="btn btn-primary">
              🔙 العودة لتسجيل الدخول
            </button>
            <button @click="resendEmail" class="btn btn-secondary" :disabled="resendCooldown > 0">
              {{ resendCooldown > 0 ? `إعادة الإرسال (${resendCooldown}ث)` : '📧 إعادة الإرسال' }}
            </button>
          </div>
        </div>
        
        <!-- Form -->
        <form v-else @submit.prevent="handleSubmit" class="auth-form">
          <!-- Email Field -->
          <div class="form-group">
            <label for="email" class="form-label">
              <span class="label-icon">📧</span>
              البريد الإلكتروني
            </label>
            <input
              type="email"
              id="email"
              v-model="email"
              class="form-input"
              :class="{ 'is-error': errors.email }"
              placeholder="أدخل بريدك الإلكتروني"
              required
              :disabled="isLoading"
              autocomplete="email"
            />
            <span v-if="errors.email" class="form-error">{{ errors.email }}</span>
          </div>
          
          <!-- Error Message -->
          <div v-if="errorMessage" class="alert alert-error">
            <span class="alert-icon">⚠️</span>
            {{ errorMessage }}
          </div>
          
          <!-- Submit Button -->
          <button type="submit" class="btn btn-primary btn-block" :disabled="isLoading">
            <span v-if="isLoading" class="btn-loader"></span>
            <span v-else>📩 إرسال رابط إعادة التعيين</span>
          </button>
          
          <!-- Back to Login -->
          <div class="form-footer">
            <a href="#" @click.prevent="goToLogin" class="form-link">
              ← العودة لتسجيل الدخول
            </a>
          </div>
        </form>
        
        <!-- Security Note -->
        <div class="security-note">
          <span class="note-icon">🔒</span>
          <p>
            نحن نأخذ أمان حسابك على محمل الجد. 
            لن يتم مشاركة بريدك الإلكتروني مع أي طرف ثالث.
          </p>
        </div>
      </div>
      
      <!-- Background Decoration -->
      <div class="bg-decoration">
        <div class="grid-lines"></div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'

const emit = defineEmits(['submit', 'navigate'])

// State
const email = ref('')
const isLoading = ref(false)
const isSubmitted = ref(false)
const errorMessage = ref('')
const resendCooldown = ref(0)
const errors = reactive({
  email: ''
})

// Validate email
const validateEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  return emailRegex.test(email)
}

// Handle form submission
const handleSubmit = async () => {
  // Reset errors
  errors.email = ''
  errorMessage.value = ''
  
  // Validate
  if (!email.value) {
    errors.email = 'البريد الإلكتروني مطلوب'
    return
  }
  
  if (!validateEmail(email.value)) {
    errors.email = 'البريد الإلكتروني غير صالح'
    return
  }
  
  isLoading.value = true
  
  try {
    // Send password reset request
    const response = await fetch('/api/auth/forgot-password', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: email.value })
    })
    
    const data = await response.json()
    
    if (response.ok && data.success) {
      isSubmitted.value = true
      emit('submit', { email: email.value })
    } else {
      errorMessage.value = data.error || 'حدث خطأ أثناء إرسال الرابط'
    }
  } catch (error) {
    console.error('Forgot password error:', error)
    errorMessage.value = 'حدث خطأ في الاتصال بالخادم'
  } finally {
    isLoading.value = false
  }
}

// Resend email
const resendEmail = async () => {
  if (resendCooldown.value > 0) return
  
  isLoading.value = true
  
  try {
    const response = await fetch('/api/auth/forgot-password', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: email.value })
    })
    
    if (response.ok) {
      // Start cooldown
      resendCooldown.value = 60
      const interval = setInterval(() => {
        resendCooldown.value--
        if (resendCooldown.value <= 0) {
          clearInterval(interval)
        }
      }, 1000)
    }
  } catch (error) {
    console.error('Resend error:', error)
  } finally {
    isLoading.value = false
  }
}

// Navigation
const goToLogin = () => {
  emit('navigate', 'login')
  // Or use router: router.push('/login')
}
</script>

<style scoped>
.forgot-password-page {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #0a0a0f 0%, #1a1a2e 50%, #16213e 100%);
  padding: 2rem;
  direction: rtl;
}

.auth-container {
  position: relative;
  width: 100%;
  max-width: 450px;
}

.auth-card {
  background: rgba(26, 26, 46, 0.8);
  border: 1px solid #2a2a4a;
  border-radius: 16px;
  padding: 2.5rem;
  backdrop-filter: blur(10px);
  position: relative;
  z-index: 10;
}

.auth-header {
  text-align: center;
  margin-bottom: 2rem;
}

.auth-logo {
  font-size: 4rem;
  margin-bottom: 1rem;
}

.auth-title {
  font-size: 1.75rem;
  color: #fff;
  margin: 0 0 0.5rem;
}

.auth-subtitle {
  color: #888;
  font-size: 0.95rem;
  line-height: 1.6;
  margin: 0;
}

/* Form Styles */
.auth-form {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.form-label {
  color: #ccc;
  font-size: 0.9rem;
  font-weight: 500;
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.label-icon {
  font-size: 1rem;
}

.form-input {
  padding: 0.875rem 1rem;
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid #3a3a5a;
  border-radius: 8px;
  color: #fff;
  font-size: 1rem;
  transition: all 0.3s ease;
}

.form-input:focus {
  outline: none;
  border-color: #00d4ff;
  box-shadow: 0 0 0 3px rgba(0, 212, 255, 0.1);
}

.form-input.is-error {
  border-color: #ff4444;
}

.form-input:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.form-error {
  color: #ff4444;
  font-size: 0.85rem;
}

/* Alerts */
.alert {
  padding: 1rem;
  border-radius: 8px;
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.alert-error {
  background: rgba(255, 68, 68, 0.1);
  border: 1px solid rgba(255, 68, 68, 0.3);
  color: #ff6b6b;
}

.alert-icon {
  font-size: 1.25rem;
}

/* Buttons */
.btn {
  padding: 0.875rem 1.5rem;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  font-size: 1rem;
  font-weight: 600;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
}

.btn-primary {
  background: linear-gradient(135deg, #00ff88 0%, #00cc6a 100%);
  color: #000;
}

.btn-primary:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 10px 30px rgba(0, 255, 136, 0.3);
}

.btn-secondary {
  background: rgba(255, 255, 255, 0.1);
  color: #fff;
  border: 1px solid rgba(255, 255, 255, 0.2);
}

.btn-block {
  width: 100%;
}

.btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
  transform: none;
}

.btn-loader {
  width: 20px;
  height: 20px;
  border: 2px solid transparent;
  border-top-color: currentColor;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

/* Form Footer */
.form-footer {
  text-align: center;
}

.form-link {
  color: #00d4ff;
  text-decoration: none;
  font-size: 0.95rem;
  transition: color 0.2s;
}

.form-link:hover {
  color: #00ff88;
}

/* Success Message */
.success-message {
  text-align: center;
  padding: 1rem 0;
}

.success-icon {
  font-size: 4rem;
  margin-bottom: 1rem;
}

.success-message h2 {
  color: #00ff88;
  margin: 0 0 1rem;
}

.success-message p {
  color: #888;
  margin: 0 0 0.5rem;
}

.success-message strong {
  color: #00d4ff;
}

.success-note {
  font-size: 0.85rem;
  color: #666;
  margin-bottom: 1.5rem;
}

.success-actions {
  display: flex;
  gap: 1rem;
  justify-content: center;
  flex-wrap: wrap;
}

/* Security Note */
.security-note {
  margin-top: 2rem;
  padding: 1rem;
  background: rgba(0, 212, 255, 0.05);
  border: 1px solid rgba(0, 212, 255, 0.2);
  border-radius: 8px;
  display: flex;
  gap: 0.75rem;
  align-items: flex-start;
}

.note-icon {
  font-size: 1.25rem;
}

.security-note p {
  color: #888;
  font-size: 0.85rem;
  margin: 0;
  line-height: 1.6;
}

/* Background */
.bg-decoration {
  position: absolute;
  top: -50%;
  left: -50%;
  right: -50%;
  bottom: -50%;
  pointer-events: none;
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

/* Responsive */
@media (max-width: 480px) {
  .auth-card {
    padding: 1.5rem;
  }
  
  .success-actions {
    flex-direction: column;
  }
  
  .success-actions .btn {
    width: 100%;
  }
}
</style>

