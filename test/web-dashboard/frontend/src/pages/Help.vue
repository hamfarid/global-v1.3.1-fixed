<script setup>
import { ref } from 'vue'
import {
  HelpCircle,
  Book,
  Keyboard,
  MessageCircle,
  ExternalLink,
  ChevronDown,
  ChevronUp,
  Shield,
  TestTube2,
  BarChart3,
  Settings2,
  FileText,
  GitCompare,
  Activity
} from 'lucide-vue-next'
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  Badge,
  Separator
} from '@/components/ui'

// State
const expandedFaq = ref(null)

// Navigation sections
const sections = [
  {
    icon: Shield,
    title: 'لوحة التحكم',
    description: 'الصفحة الرئيسية لإدارة الاختبارات',
    features: [
      'عرض إحصائيات الاختبارات',
      'التحليل الشامل للمواقع',
      'إدارة اتصال VPN',
      'تشغيل الاختبارات الفردية'
    ]
  },
  {
    icon: FileText,
    title: 'التقارير',
    description: 'عرض وإدارة تقارير الاختبارات',
    features: [
      'عرض جميع التقارير المحفوظة',
      'البحث والتصفية',
      'تصدير بصيغ PDF, CSV, Excel',
      'حذف التقارير القديمة'
    ]
  },
  {
    icon: Activity,
    title: 'المراقبة',
    description: 'مراقبة النظام في الوقت الفعلي',
    features: [
      'استخدام المعالج والذاكرة',
      'رسوم بيانية حية',
      'سجل الأنشطة',
      'تصفية السجلات حسب النوع'
    ]
  },
  {
    icon: GitCompare,
    title: 'المقارنة',
    description: 'مقارنة نتائج الاختبارات',
    features: [
      'اختيار تقريرين للمقارنة',
      'عرض التغييرات',
      'توصيات التحسين',
      'رسوم بيانية مقارنة'
    ]
  },
  {
    icon: Settings2,
    title: 'الإعدادات',
    description: 'تخصيص تجربة التطبيق',
    features: [
      'تغيير السمة (داكن/فاتح)',
      'إعدادات الإشعارات',
      'تكوين API',
      'استيراد/تصدير الإعدادات'
    ]
  }
]

// Keyboard shortcuts
const shortcuts = [
  { keys: ['Ctrl', 'G'], description: 'الذهاب للوحة التحكم' },
  { keys: ['Ctrl', ','], description: 'فتح الإعدادات' },
  { keys: ['Ctrl', 'Shift', 'R'], description: 'فتح التقارير' },
  { keys: ['Ctrl', 'Shift', 'D'], description: 'تبديل السمة' },
  { keys: ['Shift', '?'], description: 'عرض المساعدة' },
  { keys: ['Escape'], description: 'إغلاق النوافذ' }
]

// FAQs
const faqs = [
  {
    id: 1,
    question: 'كيف أبدأ تحليل موقع؟',
    answer: 'من لوحة التحكم، أدخل عنوان URL المستهدف في حقل التحليل واضغط على "بدء التحليل الشامل". سيقوم النظام بتحليل DNS، SSL، الأمان، والأداء.'
  },
  {
    id: 2,
    question: 'ما هي أنواع الاختبارات المتاحة؟',
    answer: 'يوفر النظام 67 اختباراً في فئات: الأمان (Security)، الأداء (Performance)، الاستطلاع (Recon)، الشبكة (Network)، و E2E Testing.'
  },
  {
    id: 3,
    question: 'كيف أصدر تقريراً بصيغة PDF؟',
    answer: 'من صفحة التقارير، اختر التقرير المطلوب واضغط على أيقونة التصدير. اختر صيغة PDF وحدد الخيارات المطلوبة ثم اضغط "تصدير".'
  },
  {
    id: 4,
    question: 'هل يمكنني تشغيل الاختبارات عبر VPN؟',
    answer: 'نعم، يدعم النظام الاتصال عبر Tor Network، Proxychains، أو بروكسي مخصص. اختر نوع VPN واضغط "اتصال" قبل تشغيل الاختبارات.'
  },
  {
    id: 5,
    question: 'كيف أقارن بين تقريرين؟',
    answer: 'انتقل إلى صفحة "المقارنة"، اختر تقريرين مختلفين من القوائم المنسدلة، ثم اضغط "مقارنة التقارير" لعرض الفروقات والتوصيات.'
  },
  {
    id: 6,
    question: 'هل يتم حفظ الإعدادات تلقائياً؟',
    answer: 'نعم، جميع الإعدادات تُحفظ تلقائياً في المتصفح. يمكنك أيضاً تصديرها واستيرادها من صفحة الإعدادات.'
  }
]

// Methods
function toggleFaq(id) {
  expandedFaq.value = expandedFaq.value === id ? null : id
}
</script>

<template>
  <div class="space-y-6">
    <!-- Page Header -->
    <div class="text-center py-8">
      <div class="p-4 rounded-full bg-primary/10 w-fit mx-auto mb-4">
        <HelpCircle class="h-12 w-12 text-primary" />
      </div>
      <h1 class="text-3xl font-bold">مركز المساعدة</h1>
      <p class="text-muted-foreground mt-2 max-w-2xl mx-auto">
        مرحباً بك في مركز مساعدة Ultimate Security Testing Dashboard. 
        ستجد هنا كل ما تحتاجه لاستخدام التطبيق بفعالية.
      </p>
    </div>

    <!-- Quick Start Guide -->
    <Card>
      <CardHeader>
        <CardTitle class="flex items-center gap-2">
          <Book class="h-5 w-5" />
          دليل البدء السريع
        </CardTitle>
        <CardDescription>
          تعلم أساسيات استخدام التطبيق
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <div 
            v-for="(section, index) in sections" 
            :key="section.title"
            class="p-4 rounded-lg border bg-muted/30 hover:bg-muted/50 transition-colors"
          >
            <div class="flex items-center gap-3 mb-3">
              <div class="p-2 rounded-lg bg-primary/10">
                <component :is="section.icon" class="h-5 w-5 text-primary" />
              </div>
              <div>
                <h3 class="font-semibold">{{ section.title }}</h3>
                <p class="text-xs text-muted-foreground">{{ section.description }}</p>
              </div>
            </div>
            <ul class="space-y-1">
              <li 
                v-for="feature in section.features" 
                :key="feature"
                class="text-sm text-muted-foreground flex items-center gap-2"
              >
                <span class="w-1 h-1 rounded-full bg-primary" />
                {{ feature }}
              </li>
            </ul>
          </div>
        </div>
      </CardContent>
    </Card>

    <!-- Keyboard Shortcuts -->
    <Card>
      <CardHeader>
        <CardTitle class="flex items-center gap-2">
          <Keyboard class="h-5 w-5" />
          اختصارات لوحة المفاتيح
        </CardTitle>
        <CardDescription>
          استخدم هذه الاختصارات للتنقل بسرعة
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          <div 
            v-for="shortcut in shortcuts" 
            :key="shortcut.description"
            class="flex items-center justify-between p-3 rounded-lg bg-muted/30"
          >
            <span class="text-sm">{{ shortcut.description }}</span>
            <div class="flex items-center gap-1">
              <kbd 
                v-for="(key, i) in shortcut.keys" 
                :key="i"
                class="px-2 py-1 text-xs font-mono bg-background border rounded shadow-sm"
              >
                {{ key }}
              </kbd>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>

    <!-- FAQs -->
    <Card>
      <CardHeader>
        <CardTitle class="flex items-center gap-2">
          <MessageCircle class="h-5 w-5" />
          الأسئلة الشائعة
        </CardTitle>
        <CardDescription>
          إجابات على الأسئلة الأكثر شيوعاً
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div class="space-y-2">
          <div 
            v-for="faq in faqs" 
            :key="faq.id"
            class="border rounded-lg overflow-hidden"
          >
            <button
              @click="toggleFaq(faq.id)"
              class="w-full flex items-center justify-between p-4 text-right hover:bg-muted/50 transition-colors"
            >
              <span class="font-medium">{{ faq.question }}</span>
              <ChevronDown 
                :class="[
                  'h-5 w-5 text-muted-foreground transition-transform',
                  expandedFaq === faq.id && 'rotate-180'
                ]"
              />
            </button>
            <div 
              v-if="expandedFaq === faq.id"
              class="p-4 pt-0 text-muted-foreground"
            >
              {{ faq.answer }}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>

    <!-- Additional Resources -->
    <Card>
      <CardHeader>
        <CardTitle>موارد إضافية</CardTitle>
      </CardHeader>
      <CardContent>
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <a 
            href="#" 
            class="flex items-center gap-3 p-4 rounded-lg border hover:bg-muted/50 transition-colors"
          >
            <Book class="h-5 w-5 text-primary" />
            <div>
              <p class="font-medium">الوثائق الكاملة</p>
              <p class="text-xs text-muted-foreground">دليل المستخدم التفصيلي</p>
            </div>
            <ExternalLink class="h-4 w-4 text-muted-foreground mr-auto" />
          </a>
          
          <a 
            href="#" 
            class="flex items-center gap-3 p-4 rounded-lg border hover:bg-muted/50 transition-colors"
          >
            <TestTube2 class="h-5 w-5 text-primary" />
            <div>
              <p class="font-medium">دليل الاختبارات</p>
              <p class="text-xs text-muted-foreground">شرح كل اختبار</p>
            </div>
            <ExternalLink class="h-4 w-4 text-muted-foreground mr-auto" />
          </a>
          
          <a 
            href="#" 
            class="flex items-center gap-3 p-4 rounded-lg border hover:bg-muted/50 transition-colors"
          >
            <MessageCircle class="h-5 w-5 text-primary" />
            <div>
              <p class="font-medium">الدعم الفني</p>
              <p class="text-xs text-muted-foreground">تواصل معنا</p>
            </div>
            <ExternalLink class="h-4 w-4 text-muted-foreground mr-auto" />
          </a>
        </div>
      </CardContent>
    </Card>

    <!-- Version Info -->
    <div class="text-center text-sm text-muted-foreground py-4">
      <p>Ultimate Security Testing Dashboard v2.0</p>
      <p class="mt-1">67 اختبار متاح • API Port 1005</p>
    </div>
  </div>
</template>

