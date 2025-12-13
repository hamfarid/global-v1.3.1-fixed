<script setup>
import { ShieldX, Home, LogIn } from 'lucide-vue-next'
import { Button, Card, CardContent } from '@/components/ui'

const emit = defineEmits(['navigate'])
</script>

<template>
  <div class="min-h-screen flex items-center justify-center bg-background p-4">
    <!-- Background effects -->
    <div class="fixed inset-0 overflow-hidden pointer-events-none">
      <div class="absolute top-1/4 right-1/4 w-1/3 h-1/3 bg-warning/5 rounded-full blur-3xl" />
    </div>
    
    <Card class="w-full max-w-lg text-center glass animate-fade-in">
      <CardContent class="py-12">
        <div class="mx-auto mb-6 p-4 rounded-full bg-warning/10 w-fit">
          <ShieldX class="h-16 w-16 text-warning" />
        </div>
        
        <h1 class="text-7xl font-bold text-warning mb-4">403</h1>
        <h2 class="text-2xl font-semibold mb-2">الوصول محظور</h2>
        <p class="text-muted-foreground mb-8 max-w-sm mx-auto">
          ليس لديك صلاحية للوصول إلى هذه الصفحة. إذا كنت تعتقد أن هذا خطأ، يرجى التواصل مع المسؤول.
        </p>
        
        <div class="flex items-center justify-center gap-4">
          <Button @click="$emit('navigate', '/')">
            <Home class="h-4 w-4 ml-2" />
            العودة للرئيسية
          </Button>
          <Button variant="outline" @click="$emit('navigate', '/login')">
            <LogIn class="h-4 w-4 ml-2" />
            تسجيل الدخول
          </Button>
        </div>
      </CardContent>
    </Card>
  </div>
</template>

