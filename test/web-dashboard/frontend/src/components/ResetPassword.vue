<template>
  <div class="reset-password-page">
    <div class="auth-container">
      <div class="auth-card">
        <!-- Logo/Header -->
        <div class="auth-header">
          <div class="auth-logo">🔑</div>
          <h1 class="auth-title">إعادة تعيين كلمة المرور</h1>
          <p class="auth-subtitle">
            أدخل كلمة المرور الجديدة لحسابك
          </p>
        </div>
        
        <!-- Token Invalid -->
        <div v-if="tokenInvalid" class="error-state">
          <div class="error-icon">❌</div>
          <h2>رابط غير صالح</h2>
          <p>
            انتهت صلاحية رابط إعادة تعيين كلمة المرور أو أنه غير صالح.
            <br />
            يرجى طلب رابط جديد.
          </p>
          <button @click="goToForgotPassword" class="btn btn-primary">
            📧 طلب رابط جديد
          </button>
        </div>
        
        <!-- Success Message -->
        <div v-else-if="isSuccess" class="success-message">
          <div class="success-animation">
            <div class="success-circle">
              <svg viewBox="0 0 52 52">
                <circle class="circle" cx="26" cy="26" r="25" fill="none"/>
                <path class="check" fill="none" d="M14.1 27.2l7.1 7.2 16.7-16.8"/>
              </svg>
            </div>
          </div>
          <h2>تم تغيير كلمة المرور بنجاح!</h2>
          <p>يمكنك الآن تسجيل الدخول بكلمة المرور الجديدة</p>
          <button @click="goToLogin" class="btn btn-primary btn-block">
            🔐 تسجيل الدخول الآن
          </button>
        </div>
        
        <!-- Form -->
        <form v-else @submit.prevent="handleSubmit" class="auth-form">
          <!-- New Password -->
          <div class="form-group">
            <label for="password" class="form-label">
              <span class="label-icon">🔑</span>
              كلمة المرور الجديدة
            </label>
            <div class="password-input-wrapper">
              <input
                :type="showPassword ? 'text' : 'password'"
                id="password"
                v-model="password"
                class="form-input"
                :class="{ 'is-error': errors.password }"
                placeholder="أدخل كلمة المرور الجديدة"
                required
                :disabled="isLoading"
                autocomplete="new-password"
                @input="validatePassword"
              />
              <button
                type="button"
                class="password-toggle"
                @click="showPassword = !showPassword"
              >
                {{ showPassword ? '🙈' : '👁️' }}
              </button>
            </div>
            <span v-if="errors.password" class="form-error">{{ errors.password }}</span>
            
            <!-- Password Strength -->
            <div class="password-strength" v-if="password">
              <div class="strength-bar">
                <div 
                  class="strength-fill" 
                  :style="{ width: `${passwordStrength.score * 25}%` }"
                  :class="passwordStrength.class"
                ></div>
              </div>
              <span class="strength-text" :class="passwordStrength.class">
                {{ passwordStrength.label }}
              </span>
            </div>
            
            <!-- Password Requirements -->
            <div class="password-requirements">
              <div 
                v-for="req in passwordRequirements" 
                :key="req.id"
                class="requirement"
                :class="{ 'met': req.met }"
              >
                <span class="req-icon">{{ req.met ? '✅' : '⬜' }}</span>
                {{ req.label }}
              </div>
            </div>
          </div>
          
          <!-- Confirm Password -->
          <div class="form-group">
            <label for="confirmPassword" class="form-label">
              <span class="label-icon">🔐</span>
              تأكيد كلمة المرور
            </label>
            <div class="password-input-wrapper">
              <input
                :type="showConfirmPassword ? 'text' : 'password'"
                id="confirmPassword"
                v-model="confirmPassword"
                class="form-input"
                :class="{ 'is-error': errors.confirmPassword }"
                placeholder="أعد إدخال كلمة المرور"
                required
                :disabled="isLoading"
                autocomplete="new-password"
              />
              <button
                type="button"
                class="password-toggle"
                @click="showConfirmPassword = !showConfirmPassword"
              >
                {{ showConfirmPassword ? '🙈' : '👁️' }}
              </button>
            </div>
            <span v-if="errors.confirmPassword" class="form-error">{{ errors.confirmPassword }}</span>
            
            <!-- Match Indicator -->
            <div v-if="confirmPassword" class="match-indicator" :class="{ 'matched': passwordsMatch }">
              <span>{{ passwordsMatch ? '✅ كلمات المرور متطابقة' : '❌ كلمات المرور غير متطابقة' }}</span>
            </div>
          </div>
          
          <!-- Error Message -->
          <div v-if="errorMessage" class="alert alert-error">
            <span class="alert-icon">⚠️</span>
            {{ errorMessage }}
          </div>
          
          <!-- Submit Button -->
          <button 
            type="submit" 
            class="btn btn-primary btn-block" 
            :disabled="isLoading || !canSubmit"
          >
            <span v-if="isLoading" class="btn-loader"></span>
            <span v-else>🔒 تغيير كلمة المرور</span>
          </button>
          
          <!-- Back to Login -->
          <div class="form-footer">
            <a href="#" @click.prevent="goToLogin" class="form-link">
              ← العودة لتسجيل الدخول
            </a>
          </div>
        </form>
      </div>
      
      <!-- Background Decoration -->
      <div class="bg-decoration">
        <div class="grid-lines"></div>
        <div class="glow-orb glow-1"></div>
        <div class="glow-orb glow-2"></div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted } from 'vue'

const props = defineProps({
  token: {
    type: String,
    default: ''
  }
})

const emit = defineEmits(['submit', 'navigate'])

// State
const password = ref('')
const confirmPassword = ref('')
const showPassword = ref(false)
const showConfirmPassword = ref(false)
const isLoading = ref(false)
const isSuccess = ref(false)
const tokenInvalid = ref(false)
const errorMessage = ref('')

const errors = reactive({
  password: '',
  confirmPassword: ''
})

// Password Requirements
const passwordRequirements = computed(() => [
  {
    id: 'length',
    label: '8 أحرف على الأقل',
    met: password.value.length >= 8
  },
  {
    id: 'uppercase',
    label: 'حرف كبير واحد على الأقل',
    met: /[A-Z]/.test(password.value)
  },
  {
    id: 'lowercase',
    label: 'حرف صغير واحد على الأقل',
    met: /[a-z]/.test(password.value)
  },
  {
    id: 'number',
    label: 'رقم واحد على الأقل',
    met: /[0-9]/.test(password.value)
  },
  {
    id: 'special',
    label: 'رمز خاص واحد على الأقل (!@#$%^&*)',
    met: /[!@#$%^&*(),.?":{}|<>]/.test(password.value)
  }
])

// Password Strength
const passwordStrength = computed(() => {
  const metCount = passwordRequirements.value.filter(r => r.met).length
  
  if (metCount <= 1) {
    return { score: 1, label: 'ضعيفة جداً', class: 'very-weak' }
  } else if (metCount === 2) {
    return { score: 2, label: 'ضعيفة', class: 'weak' }
  } else if (metCount === 3) {
    return { score: 3, label: 'متوسطة', class: 'medium' }
  } else if (metCount === 4) {
    return { score: 4, label: 'قوية', class: 'strong' }
  } else {
    return { score: 4, label: 'قوية جداً', class: 'very-strong' }
  }
})

// Passwords match
const passwordsMatch = computed(() => {
  return password.value === confirmPassword.value && password.value.length > 0
})

// Can submit
const canSubmit = computed(() => {
  const allRequirementsMet = passwordRequirements.value.every(r => r.met)
  return allRequirementsMet && passwordsMatch.value
})

// Validate password
const validatePassword = () => {
  if (password.value.length < 8) {
    errors.password = 'كلمة المرور يجب أن تكون 8 أحرف على الأقل'
  } else {
    errors.password = ''
  }
}

// Verify token on mount
onMounted(async () => {
  if (!props.token) {
    // Try to get token from URL
    const urlParams = new URLSearchParams(window.location.search)
    const tokenFromUrl = urlParams.get('token')
    
    if (!tokenFromUrl) {
      tokenInvalid.value = true
      return
    }
    
    // Verify token
    await verifyToken(tokenFromUrl)
  } else {
    await verifyToken(props.token)
  }
})

// Verify token
const verifyToken = async (token) => {
  try {
    const response = await fetch(`/api/auth/verify-reset-token?token=${token}`)
    const data = await response.json()
    
    if (!response.ok || !data.valid) {
      tokenInvalid.value = true
    }
  } catch (error) {
    console.error('Token verification error:', error)
    tokenInvalid.value = true
  }
}

// Handle form submission
const handleSubmit = async () => {
  // Reset errors
  errors.password = ''
  errors.confirmPassword = ''
  errorMessage.value = ''
  
  // Validate
  if (!password.value) {
    errors.password = 'كلمة المرور مطلوبة'
    return
  }
  
  if (!passwordRequirements.value.every(r => r.met)) {
    errors.password = 'كلمة المرور لا تستوفي المتطلبات'
    return
  }
  
  if (password.value !== confirmPassword.value) {
    errors.confirmPassword = 'كلمات المرور غير متطابقة'
    return
  }
  
  isLoading.value = true
  
  try {
    const urlParams = new URLSearchParams(window.location.search)
    const token = props.token || urlParams.get('token')
    
    const response = await fetch('/api/auth/reset-password', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        token,
        password: password.value,
        confirmPassword: confirmPassword.value
      })
    })
    
    const data = await response.json()
    
    if (response.ok && data.success) {
      isSuccess.value = true
      emit('submit', { success: true })
    } else {
      if (data.error === 'INVALID_TOKEN') {
        tokenInvalid.value = true
      } else {
        errorMessage.value = data.error || 'حدث خطأ أثناء تغيير كلمة المرور'
      }
    }
  } catch (error) {
    console.error('Reset password error:', error)
    errorMessage.value = 'حدث خطأ في الاتصال بالخادم'
  } finally {
    isLoading.value = false
  }
}

// Navigation
const goToLogin = () => {
  emit('navigate', 'login')
}

const goToForgotPassword = () => {
  emit('navigate', 'forgot-password')
}
</script>

<style scoped>
.reset-password-page {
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
  max-width: 480px;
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

.password-input-wrapper {
  position: relative;
}

.form-input {
  width: 100%;
  padding: 0.875rem 3rem 0.875rem 1rem;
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

.password-toggle {
  position: absolute;
  left: 0.75rem;
  top: 50%;
  transform: translateY(-50%);
  background: none;
  border: none;
  cursor: pointer;
  font-size: 1.25rem;
  padding: 0.25rem;
}

.form-error {
  color: #ff4444;
  font-size: 0.85rem;
}

/* Password Strength */
.password-strength {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  margin-top: 0.5rem;
}

.strength-bar {
  flex: 1;
  height: 6px;
  background: #2a2a4a;
  border-radius: 3px;
  overflow: hidden;
}

.strength-fill {
  height: 100%;
  transition: all 0.3s ease;
  border-radius: 3px;
}

.strength-fill.very-weak { background: #ff4444; }
.strength-fill.weak { background: #ff8844; }
.strength-fill.medium { background: #ffcc00; }
.strength-fill.strong { background: #88cc00; }
.strength-fill.very-strong { background: #00ff88; }

.strength-text {
  font-size: 0.8rem;
  min-width: 80px;
  text-align: left;
}

.strength-text.very-weak { color: #ff4444; }
.strength-text.weak { color: #ff8844; }
.strength-text.medium { color: #ffcc00; }
.strength-text.strong { color: #88cc00; }
.strength-text.very-strong { color: #00ff88; }

/* Password Requirements */
.password-requirements {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 0.5rem;
  margin-top: 0.75rem;
  padding: 1rem;
  background: rgba(0, 0, 0, 0.2);
  border-radius: 8px;
}

.requirement {
  font-size: 0.8rem;
  color: #888;
  display: flex;
  align-items: center;
  gap: 0.5rem;
  transition: color 0.2s;
}

.requirement.met {
  color: #00ff88;
}

.req-icon {
  font-size: 0.9rem;
}

/* Match Indicator */
.match-indicator {
  font-size: 0.85rem;
  color: #ff4444;
  margin-top: 0.5rem;
}

.match-indicator.matched {
  color: #00ff88;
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

/* Success State */
.success-message {
  text-align: center;
  padding: 1rem 0;
}

.success-animation {
  margin-bottom: 1.5rem;
}

.success-circle {
  width: 80px;
  height: 80px;
  margin: 0 auto;
}

.success-circle svg {
  width: 100%;
  height: 100%;
}

.success-circle .circle {
  stroke-dasharray: 166;
  stroke-dashoffset: 166;
  stroke-width: 2;
  stroke-miterlimit: 10;
  stroke: #00ff88;
  fill: none;
  animation: stroke 0.6s cubic-bezier(0.65, 0, 0.45, 1) forwards;
}

.success-circle .check {
  transform-origin: 50% 50%;
  stroke-dasharray: 48;
  stroke-dashoffset: 48;
  stroke-width: 3;
  stroke: #00ff88;
  animation: stroke 0.3s cubic-bezier(0.65, 0, 0.45, 1) 0.8s forwards;
}

@keyframes stroke {
  100% {
    stroke-dashoffset: 0;
  }
}

.success-message h2 {
  color: #00ff88;
  margin: 0 0 1rem;
}

.success-message p {
  color: #888;
  margin: 0 0 1.5rem;
}

/* Error State */
.error-state {
  text-align: center;
  padding: 1rem 0;
}

.error-icon {
  font-size: 4rem;
  margin-bottom: 1rem;
}

.error-state h2 {
  color: #ff4444;
  margin: 0 0 1rem;
}

.error-state p {
  color: #888;
  margin: 0 0 1.5rem;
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

.glow-orb {
  position: absolute;
  border-radius: 50%;
  filter: blur(80px);
  opacity: 0.3;
}

.glow-1 {
  width: 300px;
  height: 300px;
  background: #00ff88;
  top: 20%;
  right: -10%;
}

.glow-2 {
  width: 250px;
  height: 250px;
  background: #00d4ff;
  bottom: 20%;
  left: -10%;
}

/* Responsive */
@media (max-width: 480px) {
  .auth-card {
    padding: 1.5rem;
  }
  
  .password-requirements {
    grid-template-columns: 1fr;
  }
}
</style>

