<script setup>
import { computed } from 'vue'
import { Card, CardHeader, CardTitle, CardContent, Alert, Badge, Progress } from '@/components/ui'
import { getScoreGrade } from '@/lib/utils'

const props = defineProps({
  results: {
    type: Object,
    required: true
  }
})

const scoreGrade = computed(() => 
  getScoreGrade(props.results.overallScore || 0)
)

const hasError = computed(() => !!props.results.error)
</script>

<template>
  <div class="mt-6 space-y-4">
    <!-- Error State -->
    <Alert 
      v-if="hasError" 
      variant="destructive"
      title="خطأ في التحليل"
    >
      {{ typeof results.error === 'string' ? results.error : (results.error?.message || JSON.stringify(results.error)) }}
    </Alert>

    <template v-else>
      <!-- Overall Score Card -->
      <Card variant="gradient" class="text-center">
        <CardContent class="py-8">
          <p class="text-sm text-muted-foreground mb-2">الدرجة الإجمالية</p>
          <div class="relative inline-block">
            <p :class="['text-6xl font-bold', scoreGrade.color]">
              {{ results.overallScore || 0 }}
            </p>
            <span class="text-xl text-muted-foreground">/100</span>
          </div>
          <Badge :class="[scoreGrade.bg, scoreGrade.color, 'mt-3']">
            {{ scoreGrade.label }}
          </Badge>
          
          <!-- Score Progress -->
          <div class="mt-6 max-w-md mx-auto">
            <Progress 
              :value="results.overallScore || 0" 
              :max="100"
              :variant="results.overallScore >= 70 ? 'success' : results.overallScore >= 50 ? 'warning' : 'destructive'"
              size="lg"
            />
          </div>
        </CardContent>
      </Card>

      <!-- Results Grid -->
      <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        <!-- DNS Info -->
        <Card v-if="results.dns">
          <CardHeader class="pb-2">
            <CardTitle class="text-base flex items-center gap-2">
              🌐 معلومات DNS
            </CardTitle>
          </CardHeader>
          <CardContent>
            <dl class="space-y-2 text-sm">
              <div class="flex justify-between">
                <dt class="text-muted-foreground">النطاق:</dt>
                <dd class="font-medium font-mono">{{ results.dns.hostname }}</dd>
              </div>
              <div v-if="results.dns.records?.A?.length" class="flex justify-between">
                <dt class="text-muted-foreground">IPv4:</dt>
                <dd class="font-mono text-xs">{{ results.dns.records.A.join(', ') }}</dd>
              </div>
              <div v-if="results.dns.records?.AAAA?.length" class="flex justify-between">
                <dt class="text-muted-foreground">IPv6:</dt>
                <dd class="font-mono text-xs truncate max-w-[150px]">
                  {{ results.dns.records.AAAA[0] }}
                </dd>
              </div>
              <div v-if="results.dns.nameservers?.length" class="flex justify-between">
                <dt class="text-muted-foreground">NS:</dt>
                <dd class="font-mono text-xs">{{ results.dns.nameservers.length }} سيرفرات</dd>
              </div>
            </dl>
          </CardContent>
        </Card>

        <!-- SSL Info -->
        <Card v-if="results.ssl">
          <CardHeader class="pb-2">
            <CardTitle class="text-base flex items-center gap-2">
              🔒 معلومات SSL
            </CardTitle>
          </CardHeader>
          <CardContent>
            <dl class="space-y-2 text-sm">
              <div class="flex justify-between items-center">
                <dt class="text-muted-foreground">الحالة:</dt>
                <dd>
                  <Badge :variant="results.ssl.valid ? 'success' : 'destructive'">
                    {{ results.ssl.valid ? 'صالح' : 'غير صالح' }}
                  </Badge>
                </dd>
              </div>
              <div v-if="results.ssl.issuer" class="flex justify-between">
                <dt class="text-muted-foreground">المُصدر:</dt>
                <dd class="font-medium truncate max-w-[150px]">{{ results.ssl.issuer }}</dd>
              </div>
              <div v-if="results.ssl.validTo" class="flex justify-between">
                <dt class="text-muted-foreground">ينتهي:</dt>
                <dd class="font-mono text-xs">
                  {{ new Date(results.ssl.validTo).toLocaleDateString('ar-SA') }}
                </dd>
              </div>
              <div v-if="results.ssl.daysRemaining !== undefined" class="flex justify-between">
                <dt class="text-muted-foreground">متبقي:</dt>
                <dd :class="results.ssl.daysRemaining < 30 ? 'text-warning' : 'text-success'">
                  {{ results.ssl.daysRemaining }} يوم
                </dd>
              </div>
            </dl>
          </CardContent>
        </Card>

        <!-- IP & Geolocation -->
        <Card v-if="results.ip">
          <CardHeader class="pb-2">
            <CardTitle class="text-base flex items-center gap-2">
              📍 معلومات IP
            </CardTitle>
          </CardHeader>
          <CardContent>
            <dl class="space-y-2 text-sm">
              <div v-if="results.ip.ipv4" class="flex justify-between">
                <dt class="text-muted-foreground">IPv4:</dt>
                <dd class="font-mono">{{ results.ip.ipv4 }}</dd>
              </div>
              <div v-if="results.ip.geolocation?.country" class="flex justify-between">
                <dt class="text-muted-foreground">الدولة:</dt>
                <dd>{{ results.ip.geolocation.country }}</dd>
              </div>
              <div v-if="results.ip.geolocation?.city" class="flex justify-between">
                <dt class="text-muted-foreground">المدينة:</dt>
                <dd>{{ results.ip.geolocation.city }}</dd>
              </div>
              <div v-if="results.ip.geolocation?.isp" class="flex justify-between">
                <dt class="text-muted-foreground">ISP:</dt>
                <dd class="truncate max-w-[150px]">{{ results.ip.geolocation.isp }}</dd>
              </div>
            </dl>
          </CardContent>
        </Card>

        <!-- Security Headers -->
        <Card v-if="results.security">
          <CardHeader class="pb-2">
            <CardTitle class="text-base flex items-center gap-2">
              🛡️ Security Headers
            </CardTitle>
          </CardHeader>
          <CardContent>
            <dl class="space-y-2 text-sm">
              <div class="flex justify-between items-center">
                <dt class="text-muted-foreground">النتيجة:</dt>
                <dd>
                  <Badge 
                    :variant="results.security.score >= 70 ? 'success' : 
                              results.security.score >= 50 ? 'warning' : 'destructive'"
                  >
                    {{ results.security.score || 0 }}/100
                  </Badge>
                </dd>
              </div>
              <div v-if="results.security.headers" class="flex justify-between">
                <dt class="text-muted-foreground">Headers موجودة:</dt>
                <dd>{{ Object.keys(results.security.headers).length }}</dd>
              </div>
              <div v-if="results.security.missing?.length" class="flex justify-between">
                <dt class="text-muted-foreground">مفقودة:</dt>
                <dd class="text-warning">{{ results.security.missing.length }}</dd>
              </div>
            </dl>
          </CardContent>
        </Card>

        <!-- Performance -->
        <Card v-if="results.performance">
          <CardHeader class="pb-2">
            <CardTitle class="text-base flex items-center gap-2">
              ⚡ الأداء
            </CardTitle>
          </CardHeader>
          <CardContent>
            <dl class="space-y-2 text-sm">
              <div v-if="results.performance.loadTime" class="flex justify-between">
                <dt class="text-muted-foreground">وقت التحميل:</dt>
                <dd class="font-mono">{{ results.performance.loadTime }}ms</dd>
              </div>
              <div v-if="results.performance.ttfb" class="flex justify-between">
                <dt class="text-muted-foreground">TTFB:</dt>
                <dd class="font-mono">{{ results.performance.ttfb }}ms</dd>
              </div>
              <div v-if="results.performance.score" class="flex justify-between items-center">
                <dt class="text-muted-foreground">النتيجة:</dt>
                <dd>
                  <Badge 
                    :variant="results.performance.score >= 70 ? 'success' : 
                              results.performance.score >= 50 ? 'warning' : 'destructive'"
                  >
                    {{ results.performance.score }}/100
                  </Badge>
                </dd>
              </div>
            </dl>
          </CardContent>
        </Card>

        <!-- Technology Stack -->
        <Card v-if="results.tech">
          <CardHeader class="pb-2">
            <CardTitle class="text-base flex items-center gap-2">
              🔧 التقنيات
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div class="flex flex-wrap gap-1">
              <Badge 
                v-for="tech in (results.tech.technologies || []).slice(0, 8)" 
                :key="tech"
                variant="secondary"
                class="text-xs"
              >
                {{ tech }}
              </Badge>
              <Badge 
                v-if="(results.tech.technologies?.length || 0) > 8"
                variant="outline"
                class="text-xs"
              >
                +{{ results.tech.technologies.length - 8 }}
              </Badge>
            </div>
          </CardContent>
        </Card>
      </div>
    </template>
  </div>
</template>

