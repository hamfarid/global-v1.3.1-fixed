<script setup>
import { ref } from 'vue'
import { Shield, Lock, User, Eye, EyeOff, LogIn } from 'lucide-vue-next'
import { Button, Input, Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter, Label, Alert } from '@/components/ui'

const email = ref('')
const password = ref('')
const showPassword = ref(false)
const loading = ref(false)
const error = ref('')

const emit = defineEmits(['login'])

async function handleSubmit() {
  if (!email.value || !password.value) {
    error.value = 'الرجاء إدخال البريد الإلكتروني وكلمة المرور'
    return
  }
  
  loading.value = true
  error.value = ''
  
  try {
    // Simulate login - in production, this would call the API
    await new Promise(resolve => setTimeout(resolve, 1500))
    
    emit('login', { email: email.value })
  } catch (err) {
    error.value = 'فشل تسجيل الدخول. الرجاء المحاولة مرة أخرى.'
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div class="min-h-screen flex items-center justify-center bg-background pattern-grid p-4">
    <!-- Background effects -->
    <div class="fixed inset-0 overflow-hidden pointer-events-none">
      <div class="absolute top-1/4 -right-1/4 w-1/2 h-1/2 bg-primary/10 rounded-full blur-3xl" />
      <div class="absolute bottom-1/4 -left-1/4 w-1/2 h-1/2 bg-success/10 rounded-full blur-3xl" />
    </div>
    
    <Card class="w-full max-w-md glass animate-fade-in">
      <CardHeader class="text-center">
        <div class="mx-auto mb-4 p-3 rounded-full bg-primary/10 w-fit">
          <Shield class="h-8 w-8 text-primary" />
        </div>
        <CardTitle class="text-2xl">تسجيل الدخول</CardTitle>
        <CardDescription>
          قم بتسجيل الدخول للوصول إلى لوحة التحكم الأمنية
        </CardDescription>
      </CardHeader>
      
      <CardContent>
        <form @submit.prevent="handleSubmit" class="space-y-4">
          <!-- Error Alert -->
          <Alert v-if="error" variant="destructive" :title="error" dismissible @dismiss="error = ''" />
          
          <!-- Email Field -->
          <div class="space-y-2">
            <Label for="email" required>البريد الإلكتروني</Label>
            <div class="relative">
              <User class="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                id="email"
                v-model="email"
                type="email"
                placeholder="admin@example.com"
                class="pr-10"
                :disabled="loading"
              />
            </div>
          </div>
          
          <!-- Password Field -->
          <div class="space-y-2">
            <Label for="password" required>كلمة المرور</Label>
            <div class="relative">
              <Lock class="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                id="password"
                v-model="password"
                :type="showPassword ? 'text' : 'password'"
                placeholder="••••••••"
                class="pr-10 pl-10"
                :disabled="loading"
              />
              <button
                type="button"
                @click="showPassword = !showPassword"
                class="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
              >
                <Eye v-if="!showPassword" class="h-4 w-4" />
                <EyeOff v-else class="h-4 w-4" />
              </button>
            </div>
          </div>
          
          <!-- Remember me & Forgot password -->
          <div class="flex items-center justify-between text-sm">
            <label class="flex items-center gap-2 cursor-pointer">
              <input type="checkbox" class="rounded border-input" />
              <span class="text-muted-foreground">تذكرني</span>
            </label>
            <a href="#" class="text-primary hover:underline">نسيت كلمة المرور؟</a>
          </div>
          
          <!-- Submit Button -->
          <Button 
            type="submit" 
            class="w-full" 
            size="lg"
            :loading="loading"
            :disabled="loading"
          >
            <LogIn class="h-4 w-4 ml-2" />
            تسجيل الدخول
          </Button>
        </form>
      </CardContent>
      
      <CardFooter class="justify-center">
        <p class="text-sm text-muted-foreground">
          ليس لديك حساب؟
          <a href="#" class="text-primary hover:underline mr-1">سجل الآن</a>
        </p>
      </CardFooter>
    </Card>
  </div>
</template>

