<script setup>
import { ServerCrash, Home, RefreshCw } from 'lucide-vue-next'
import { Button, Card, CardContent } from '@/components/ui'

const emit = defineEmits(['navigate', 'retry'])
</script>

<template>
  <div class="min-h-screen flex items-center justify-center bg-background p-4">
    <!-- Background effects -->
    <div class="fixed inset-0 overflow-hidden pointer-events-none">
      <div class="absolute top-1/4 right-1/4 w-1/3 h-1/3 bg-destructive/5 rounded-full blur-3xl" />
    </div>
    
    <Card class="w-full max-w-lg text-center glass animate-fade-in">
      <CardContent class="py-12">
        <div class="mx-auto mb-6 p-4 rounded-full bg-destructive/10 w-fit">
          <ServerCrash class="h-16 w-16 text-destructive" />
        </div>
        
        <h1 class="text-7xl font-bold text-destructive mb-4">500</h1>
        <h2 class="text-2xl font-semibold mb-2">خطأ في الخادم</h2>
        <p class="text-muted-foreground mb-8 max-w-sm mx-auto">
          حدث خطأ غير متوقع في الخادم. نحن نعمل على إصلاح المشكلة. يرجى المحاولة مرة أخرى لاحقاً.
        </p>
        
        <div class="flex items-center justify-center gap-4">
          <Button @click="$emit('retry')">
            <RefreshCw class="h-4 w-4 ml-2" />
            إعادة المحاولة
          </Button>
          <Button variant="outline" @click="$emit('navigate', '/')">
            <Home class="h-4 w-4 ml-2" />
            العودة للرئيسية
          </Button>
        </div>
      </CardContent>
    </Card>
  </div>
</template>

