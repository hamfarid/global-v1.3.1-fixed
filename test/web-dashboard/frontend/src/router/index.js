import { createRouter, createWebHistory } from 'vue-router'

// Lazy-loaded page components
const Dashboard = () => import('@/pages/Dashboard.vue')
const Login = () => import('@/pages/Login.vue')
const Settings = () => import('@/pages/Settings.vue')
const Reports = () => import('@/pages/Reports.vue')
const Monitoring = () => import('@/pages/Monitoring.vue')
const Comparison = () => import('@/pages/Comparison.vue')
const Help = () => import('@/pages/Help.vue')
const Tests = () => import('@/pages/Tests.vue')
const NotFound = () => import('@/pages/NotFound.vue')
const Forbidden = () => import('@/pages/Forbidden.vue')
const ServerError = () => import('@/pages/ServerError.vue')

const routes = [
  {
    path: '/',
    name: 'Dashboard',
    component: Dashboard,
    meta: {
      title: 'لوحة التحكم',
      requiresAuth: false
    }
  },
  {
    path: '/settings',
    name: 'Settings',
    component: Settings,
    meta: {
      title: 'الإعدادات'
    }
  },
  {
    path: '/reports',
    name: 'Reports',
    component: Reports,
    meta: {
      title: 'التقارير'
    }
  },
  {
    path: '/monitoring',
    name: 'Monitoring',
    component: Monitoring,
    meta: {
      title: 'المراقبة الحية'
    }
  },
  {
    path: '/comparison',
    name: 'Comparison',
    component: Comparison,
    meta: {
      title: 'مقارنة التقارير'
    }
  },
  {
    path: '/help',
    name: 'Help',
    component: Help,
    meta: {
      title: 'المساعدة'
    }
  },
  {
    path: '/tests',
    name: 'Tests',
    component: Tests,
    meta: {
      title: 'الاختبارات'
    }
  },
  {
    path: '/login',
    name: 'Login',
    component: Login,
    meta: {
      title: 'تسجيل الدخول',
      guest: true
    }
  },
  {
    path: '/403',
    name: 'Forbidden',
    component: Forbidden,
    meta: {
      title: 'الوصول محظور'
    }
  },
  {
    path: '/500',
    name: 'ServerError',
    component: ServerError,
    meta: {
      title: 'خطأ في الخادم'
    }
  },
  {
    path: '/:pathMatch(.*)*',
    name: 'NotFound',
    component: NotFound,
    meta: {
      title: 'الصفحة غير موجودة'
    }
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior(to, from, savedPosition) {
    if (savedPosition) {
      return savedPosition
    }
    return { top: 0 }
  }
})

// Navigation guard for title updates
router.beforeEach((to, from, next) => {
  // Update page title
  const title = to.meta?.title
  if (title) {
    document.title = `${title} | Security Dashboard`
  } else {
    document.title = 'Ultimate Security Testing Dashboard'
  }
  
  next()
})

export default router

