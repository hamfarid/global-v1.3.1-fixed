<script setup>
import { ref, onMounted } from 'vue'
import { RouterView, RouterLink, useRoute } from 'vue-router'
import { 
  Shield, 
  Moon, 
  Sun, 
  Monitor, 
  Smartphone,
  Bell,
  LayoutDashboard,
  FileText,
  Settings2,
  Activity,
  GitCompare,
  HelpCircle
} from 'lucide-vue-next'
import { Button, Toaster, Separator, Badge } from '@/components/ui'
import ErrorBoundary from '@/components/ErrorBoundary.vue'
import VersionDisplay from '@/components/VersionDisplay.vue'
import { useNotificationStore } from '@/stores/notifications'
import { useSettingsStore } from '@/stores/settings'
import { useKeyboard } from '@/composables/useKeyboard'

// Route
const route = useRoute()

// Stores
const notificationStore = useNotificationStore()
const settingsStore = useSettingsStore()

// Keyboard shortcuts
useKeyboard()

// State
const viewMode = ref('desktop')

// Navigation items
const navItems = [
  { path: '/', label: 'لوحة التحكم', icon: LayoutDashboard },
  { path: '/tests', label: 'الاختبارات', icon: Shield },
  { path: '/reports', label: 'التقارير', icon: FileText },
  { path: '/monitoring', label: 'المراقبة', icon: Activity },
  { path: '/comparison', label: 'المقارنة', icon: GitCompare },
  { path: '/settings', label: 'الإعدادات', icon: Settings2 },
  { path: '/help', label: 'المساعدة', icon: HelpCircle }
]

// Methods
function toggleViewMode() {
  viewMode.value = viewMode.value === 'desktop' ? 'mobile' : 'desktop'
}

// Lifecycle
onMounted(() => {
  // Apply saved theme
  settingsStore.settings.theme === 'dark' 
    ? document.documentElement.classList.add('dark')
    : document.documentElement.classList.remove('dark')
})
</script>

<template>
  <ErrorBoundary>
    <div class="min-h-screen bg-background text-foreground">
    <!-- Background Pattern -->
    <div class="fixed inset-0 pattern-dots opacity-30 pointer-events-none" />
    
    <!-- Main Container -->
    <div class="relative">
      <!-- Header -->
      <header class="sticky top-0 z-50 glass border-b">
        <div class="container-responsive py-4">
          <div class="flex items-center justify-between gap-4">
            <!-- Logo & Title -->
            <router-link to="/" class="flex items-center gap-3 hover:opacity-90 transition-opacity">
              <div class="p-2 rounded-lg bg-primary/10">
                <Shield class="h-6 w-6 text-primary" />
              </div>
              <div>
                <h1 class="text-xl font-bold text-gradient">
                  Ultimate Security Testing Dashboard
                </h1>
                <p class="text-sm text-muted-foreground">
                  إدارة وتشغيل جميع الاختبارات الأمنية والأداء
                </p>
              </div>
            </router-link>
            
            <!-- Navigation -->
            <nav class="hidden md:flex items-center gap-1">
              <RouterLink
                v-for="item in navItems"
                :key="item.path"
                :to="item.path"
                :class="[
                  'flex items-center gap-2 px-3 py-2 rounded-md text-sm font-medium transition-colors',
                  route.path === item.path
                    ? 'bg-primary/10 text-primary'
                    : 'text-muted-foreground hover:text-foreground hover:bg-muted'
                ]"
              >
                <component :is="item.icon" class="h-4 w-4" />
                {{ item.label }}
              </RouterLink>
            </nav>

            <!-- Header Actions -->
            <div class="flex items-center gap-2">
              <!-- Notifications -->
              <Button 
                variant="ghost" 
                size="icon"
                class="relative"
              >
                <Bell class="h-5 w-5" />
                <span 
                  v-if="notificationStore.unreadCount > 0"
                  class="absolute -top-1 -right-1 h-4 w-4 rounded-full bg-destructive text-[10px] font-bold text-white flex items-center justify-center"
                >
                  {{ notificationStore.unreadCount > 9 ? '9+' : notificationStore.unreadCount }}
                </span>
              </Button>
              
              <!-- View Mode Toggle -->
              <Button 
                variant="ghost" 
                size="icon"
                @click="toggleViewMode"
              >
                <Monitor v-if="viewMode === 'desktop'" class="h-5 w-5" />
                <Smartphone v-else class="h-5 w-5" />
              </Button>
              
              <!-- Theme Toggle -->
              <Button 
                variant="ghost" 
                size="icon"
                @click="settingsStore.toggleTheme()"
              >
                <Moon v-if="settingsStore.theme === 'dark'" class="h-5 w-5" />
                <Sun v-else class="h-5 w-5" />
              </Button>
            </div>
          </div>
        </div>
      </header>
      
      <!-- Main Content -->
      <main class="container-responsive py-6">
        <RouterView v-slot="{ Component }">
          <Transition name="fade" mode="out-in">
            <component :is="Component" />
          </Transition>
        </RouterView>
      </main>
      
      <!-- Footer -->
      <footer class="border-t py-6 mt-auto">
        <div class="container-responsive">
          <div class="flex flex-col sm:flex-row items-center justify-between gap-4">
            <p class="text-sm text-muted-foreground">
              Ultimate Security Testing Dashboard v2.0
            </p>
            <div class="flex items-center gap-4 text-sm text-muted-foreground">
              <span>67 اختبار متاح</span>
              <Separator orientation="vertical" class="h-4" />
              <span>API: localhost:1005</span>
              <Separator orientation="vertical" class="h-4" />
              <VersionDisplay />
            </div>
          </div>
        </div>
      </footer>
    </div>
    
    <!-- Toast Notifications -->
    <Toaster />
    </div>
  </ErrorBoundary>
</template>

<style>
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.2s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
