<script setup>
import { SearchX, Home, ArrowRight } from 'lucide-vue-next'
import { Button, Card, CardContent } from '@/components/ui'

const emit = defineEmits(['navigate'])
</script>

<template>
  <div class="min-h-screen flex items-center justify-center bg-background p-4">
    <!-- Background effects -->
    <div class="fixed inset-0 overflow-hidden pointer-events-none">
      <div class="absolute top-1/4 right-1/4 w-1/3 h-1/3 bg-destructive/5 rounded-full blur-3xl" />
    </div>
    
    <Card class="w-full max-w-lg text-center glass animate-fade-in">
      <CardContent class="py-12">
        <div class="mx-auto mb-6 p-4 rounded-full bg-muted w-fit">
          <SearchX class="h-16 w-16 text-muted-foreground" />
        </div>
        
        <h1 class="text-7xl font-bold text-gradient mb-4">404</h1>
        <h2 class="text-2xl font-semibold mb-2">الصفحة غير موجودة</h2>
        <p class="text-muted-foreground mb-8 max-w-sm mx-auto">
          عذراً، لم نتمكن من العثور على الصفحة التي تبحث عنها. ربما تم نقلها أو حذفها.
        </p>
        
        <div class="flex items-center justify-center gap-4">
          <Button @click="$emit('navigate', '/')">
            <Home class="h-4 w-4 ml-2" />
            العودة للرئيسية
          </Button>
          <Button variant="outline" @click="$router?.back?.()">
            <ArrowRight class="h-4 w-4 ml-2" />
            الرجوع
          </Button>
        </div>
      </CardContent>
    </Card>
  </div>
</template>

