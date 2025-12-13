<script setup>
import { ref, computed } from 'vue'
import { useSettingsStore } from '@/stores/settings'
import { useNotificationStore } from '@/stores/notifications'
import {
  Settings2,
  Palette,
  Bell,
  Monitor,
  Globe,
  Zap,
  Download,
  Upload,
  RotateCcw,
  Save,
  Moon,
  Sun,
  Check
} from 'lucide-vue-next'
import {
  Button,
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  Input,
  Label,
  Switch,
  Select,
  Separator,
  Alert,
  Badge
} from '@/components/ui'

const settingsStore = useSettingsStore()
const notificationStore = useNotificationStore()

// File input ref
const fileInput = ref(null)

// Settings sections
const sections = [
  { id: 'appearance', label: 'المظهر', icon: Palette },
  { id: 'notifications', label: 'الإشعارات', icon: Bell },
  { id: 'display', label: 'العرض', icon: Monitor },
  { id: 'api', label: 'API', icon: Globe },
  { id: 'tests', label: 'الاختبارات', icon: Zap }
]

const activeSection = ref('appearance')

// Language options
const languageOptions = [
  { value: 'ar', label: 'العربية' },
  { value: 'en', label: 'English' }
]

// Theme options
const themeOptions = [
  { value: 'dark', label: 'داكن', icon: Moon },
  { value: 'light', label: 'فاتح', icon: Sun }
]

// Category options
const categoryOptions = [
  { value: 'all', label: 'الكل' },
  { value: 'security', label: 'الأمان' },
  { value: 'performance', label: 'الأداء' },
  { value: 'recon', label: 'الاستطلاع' },
  { value: 'network', label: 'الشبكة' }
]

// Handlers
function handleExport() {
  settingsStore.exportSettings()
  notificationStore.success('تم تصدير الإعدادات بنجاح')
}

async function handleImport() {
  fileInput.value?.click()
}

async function handleFileChange(event) {
  const file = event.target.files?.[0]
  if (!file) return
  
  try {
    await settingsStore.importSettings(file)
    notificationStore.success('تم استيراد الإعدادات بنجاح')
  } catch (err) {
    notificationStore.error(err.message)
  }
  
  // Reset file input
  event.target.value = ''
}

function handleReset() {
  if (confirm('هل أنت متأكد من إعادة تعيين جميع الإعدادات؟')) {
    settingsStore.resetToDefaults()
    notificationStore.success('تم إعادة تعيين الإعدادات')
  }
}

function handleThemeChange(theme) {
  settingsStore.setTheme(theme)
}
</script>

<template>
  <div class="space-y-6">
    <!-- Page Header -->
    <div class="flex items-center justify-between">
      <div>
        <h1 class="text-2xl font-bold flex items-center gap-2">
          <Settings2 class="h-6 w-6" />
          الإعدادات
        </h1>
        <p class="text-muted-foreground mt-1">
          تخصيص تجربة لوحة التحكم
        </p>
      </div>
      
      <div class="flex items-center gap-2">
        <Button variant="outline" size="sm" @click="handleExport">
          <Download class="h-4 w-4 ml-2" />
          تصدير
        </Button>
        <Button variant="outline" size="sm" @click="handleImport">
          <Upload class="h-4 w-4 ml-2" />
          استيراد
        </Button>
        <Button variant="destructive" size="sm" @click="handleReset">
          <RotateCcw class="h-4 w-4 ml-2" />
          إعادة تعيين
        </Button>
        
        <!-- Hidden file input -->
        <input
          ref="fileInput"
          type="file"
          accept=".json"
          class="hidden"
          @change="handleFileChange"
        />
      </div>
    </div>

    <div class="grid grid-cols-1 lg:grid-cols-4 gap-6">
      <!-- Settings Navigation -->
      <Card class="lg:col-span-1 h-fit">
        <CardContent class="p-2">
          <nav class="space-y-1">
            <button
              v-for="section in sections"
              :key="section.id"
              @click="activeSection = section.id"
              :class="[
                'w-full flex items-center gap-3 px-3 py-2 rounded-md text-sm font-medium transition-colors',
                activeSection === section.id
                  ? 'bg-primary text-primary-foreground'
                  : 'hover:bg-muted text-muted-foreground hover:text-foreground'
              ]"
            >
              <component :is="section.icon" class="h-4 w-4" />
              {{ section.label }}
            </button>
          </nav>
        </CardContent>
      </Card>

      <!-- Settings Content -->
      <div class="lg:col-span-3 space-y-6">
        <!-- Appearance Section -->
        <Card v-show="activeSection === 'appearance'">
          <CardHeader>
            <CardTitle class="flex items-center gap-2">
              <Palette class="h-5 w-5" />
              المظهر
            </CardTitle>
            <CardDescription>
              تخصيص مظهر لوحة التحكم
            </CardDescription>
          </CardHeader>
          <CardContent class="space-y-6">
            <!-- Theme Selection -->
            <div class="space-y-3">
              <Label>السمة</Label>
              <div class="grid grid-cols-2 gap-3">
                <button
                  v-for="option in themeOptions"
                  :key="option.value"
                  @click="handleThemeChange(option.value)"
                  :class="[
                    'relative flex items-center gap-3 p-4 rounded-lg border-2 transition-all',
                    settingsStore.theme === option.value
                      ? 'border-primary bg-primary/5'
                      : 'border-border hover:border-primary/50'
                  ]"
                >
                  <component :is="option.icon" class="h-5 w-5" />
                  <span class="font-medium">{{ option.label }}</span>
                  <Check 
                    v-if="settingsStore.theme === option.value"
                    class="absolute top-2 left-2 h-4 w-4 text-primary"
                  />
                </button>
              </div>
            </div>

            <Separator />

            <!-- Language Selection -->
            <div class="space-y-3">
              <Label>اللغة</Label>
              <Select
                :model-value="settingsStore.language"
                :options="languageOptions"
                @update:model-value="settingsStore.setLanguage($event)"
              />
            </div>

            <Separator />

            <!-- Animations -->
            <div class="flex items-center justify-between">
              <div>
                <Label>الرسوم المتحركة</Label>
                <p class="text-sm text-muted-foreground">تفعيل الرسوم المتحركة والانتقالات</p>
              </div>
              <Switch
                :model-value="settingsStore.settings.display.animationsEnabled"
                @update:model-value="settingsStore.updateSetting('display.animationsEnabled', $event)"
              />
            </div>
          </CardContent>
        </Card>

        <!-- Notifications Section -->
        <Card v-show="activeSection === 'notifications'">
          <CardHeader>
            <CardTitle class="flex items-center gap-2">
              <Bell class="h-5 w-5" />
              الإشعارات
            </CardTitle>
            <CardDescription>
              إدارة إعدادات الإشعارات
            </CardDescription>
          </CardHeader>
          <CardContent class="space-y-4">
            <div class="flex items-center justify-between">
              <div>
                <Label>تفعيل الإشعارات</Label>
                <p class="text-sm text-muted-foreground">عرض إشعارات التطبيق</p>
              </div>
              <Switch
                :model-value="settingsStore.settings.notifications.enabled"
                @update:model-value="settingsStore.updateSetting('notifications.enabled', $event)"
              />
            </div>

            <Separator />

            <div class="flex items-center justify-between">
              <div>
                <Label>الصوت</Label>
                <p class="text-sm text-muted-foreground">تشغيل صوت عند الإشعارات</p>
              </div>
              <Switch
                :model-value="settingsStore.settings.notifications.sound"
                @update:model-value="settingsStore.updateSetting('notifications.sound', $event)"
                :disabled="!settingsStore.settings.notifications.enabled"
              />
            </div>

            <Separator />

            <div class="flex items-center justify-between">
              <div>
                <Label>إشعارات النجاح</Label>
                <p class="text-sm text-muted-foreground">عرض إشعار عند نجاح العمليات</p>
              </div>
              <Switch
                :model-value="settingsStore.settings.notifications.onSuccess"
                @update:model-value="settingsStore.updateSetting('notifications.onSuccess', $event)"
                :disabled="!settingsStore.settings.notifications.enabled"
              />
            </div>

            <div class="flex items-center justify-between">
              <div>
                <Label>إشعارات الأخطاء</Label>
                <p class="text-sm text-muted-foreground">عرض إشعار عند حدوث أخطاء</p>
              </div>
              <Switch
                :model-value="settingsStore.settings.notifications.onError"
                @update:model-value="settingsStore.updateSetting('notifications.onError', $event)"
                :disabled="!settingsStore.settings.notifications.enabled"
              />
            </div>
          </CardContent>
        </Card>

        <!-- Display Section -->
        <Card v-show="activeSection === 'display'">
          <CardHeader>
            <CardTitle class="flex items-center gap-2">
              <Monitor class="h-5 w-5" />
              العرض
            </CardTitle>
            <CardDescription>
              تخصيص طريقة عرض المحتوى
            </CardDescription>
          </CardHeader>
          <CardContent class="space-y-4">
            <div class="flex items-center justify-between">
              <div>
                <Label>الوضع المضغوط</Label>
                <p class="text-sm text-muted-foreground">عرض المزيد من المحتوى في مساحة أقل</p>
              </div>
              <Switch
                :model-value="settingsStore.settings.display.compactMode"
                @update:model-value="settingsStore.updateSetting('display.compactMode', $event)"
              />
            </div>

            <Separator />

            <div class="flex items-center justify-between">
              <div>
                <Label>وصف الاختبارات</Label>
                <p class="text-sm text-muted-foreground">عرض وصف تفصيلي للاختبارات</p>
              </div>
              <Switch
                :model-value="settingsStore.settings.display.showTestDescriptions"
                @update:model-value="settingsStore.updateSetting('display.showTestDescriptions', $event)"
              />
            </div>

            <Separator />

            <div class="flex items-center justify-between">
              <div>
                <Label>الطوابع الزمنية</Label>
                <p class="text-sm text-muted-foreground">عرض وقت تشغيل الاختبارات</p>
              </div>
              <Switch
                :model-value="settingsStore.settings.display.showTimestamps"
                @update:model-value="settingsStore.updateSetting('display.showTimestamps', $event)"
              />
            </div>
          </CardContent>
        </Card>

        <!-- API Section -->
        <Card v-show="activeSection === 'api'">
          <CardHeader>
            <CardTitle class="flex items-center gap-2">
              <Globe class="h-5 w-5" />
              إعدادات API
            </CardTitle>
            <CardDescription>
              تكوين اتصال الخادم
            </CardDescription>
          </CardHeader>
          <CardContent class="space-y-4">
            <div class="space-y-2">
              <Label>عنوان API</Label>
              <Input
                :model-value="settingsStore.settings.api.baseUrl"
                @update:model-value="settingsStore.updateSetting('api.baseUrl', $event)"
                placeholder="http://localhost:1005/api"
                dir="ltr"
              />
            </div>

            <div class="space-y-2">
              <Label>المهلة (ثانية)</Label>
              <Input
                type="number"
                :model-value="settingsStore.settings.api.timeout / 1000"
                @update:model-value="settingsStore.updateSetting('api.timeout', $event * 1000)"
                min="5"
                max="120"
              />
            </div>

            <Separator />

            <div class="flex items-center justify-between">
              <div>
                <Label>التحديث التلقائي</Label>
                <p class="text-sm text-muted-foreground">تحديث البيانات تلقائياً</p>
              </div>
              <Switch
                :model-value="settingsStore.settings.autoRefresh"
                @update:model-value="settingsStore.updateSetting('autoRefresh', $event)"
              />
            </div>

            <div v-if="settingsStore.settings.autoRefresh" class="space-y-2">
              <Label>فترة التحديث (ثانية)</Label>
              <Input
                type="number"
                :model-value="settingsStore.settings.refreshInterval"
                @update:model-value="settingsStore.updateSetting('refreshInterval', $event)"
                min="10"
                max="300"
              />
            </div>
          </CardContent>
        </Card>

        <!-- Tests Section -->
        <Card v-show="activeSection === 'tests'">
          <CardHeader>
            <CardTitle class="flex items-center gap-2">
              <Zap class="h-5 w-5" />
              إعدادات الاختبارات
            </CardTitle>
            <CardDescription>
              تخصيص سلوك الاختبارات
            </CardDescription>
          </CardHeader>
          <CardContent class="space-y-4">
            <div class="flex items-center justify-between">
              <div>
                <Label>التنفيذ المتوازي</Label>
                <p class="text-sm text-muted-foreground">تشغيل عدة اختبارات في نفس الوقت</p>
              </div>
              <Switch
                :model-value="settingsStore.settings.tests.parallelExecution"
                @update:model-value="settingsStore.updateSetting('tests.parallelExecution', $event)"
              />
            </div>

            <div v-if="settingsStore.settings.tests.parallelExecution" class="space-y-2">
              <Label>الحد الأقصى للاختبارات المتوازية</Label>
              <Input
                type="number"
                :model-value="settingsStore.settings.tests.maxParallelTests"
                @update:model-value="settingsStore.updateSetting('tests.maxParallelTests', $event)"
                min="2"
                max="10"
              />
            </div>

            <Separator />

            <div class="flex items-center justify-between">
              <div>
                <Label>حفظ النتائج تلقائياً</Label>
                <p class="text-sm text-muted-foreground">حفظ نتائج الاختبارات للمقارنة</p>
              </div>
              <Switch
                :model-value="settingsStore.settings.tests.autoSaveResults"
                @update:model-value="settingsStore.updateSetting('tests.autoSaveResults', $event)"
              />
            </div>

            <Separator />

            <div class="space-y-2">
              <Label>الفئة الافتراضية</Label>
              <Select
                :model-value="settingsStore.settings.tests.defaultCategory"
                :options="categoryOptions"
                @update:model-value="settingsStore.updateSetting('tests.defaultCategory', $event)"
              />
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  </div>
</template>

