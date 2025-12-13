<script setup>
import { onMounted } from 'vue'
import { Wifi, WifiOff } from 'lucide-vue-next'
import { useVpnStore } from '@/stores/vpn'
import { Card, CardContent, Button, Select, Separator } from '@/components/ui'

const vpnStore = useVpnStore()

async function handleToggle() {
  if (vpnStore.connected) {
    await vpnStore.disconnect()
  } else {
    await vpnStore.connect(vpnStore.selectedType)
  }
}

onMounted(() => {
  vpnStore.checkStatus()
})
</script>

<template>
  <Card class="glass">
    <CardContent class="p-4">
      <div class="flex flex-wrap items-center gap-4">
        <!-- VPN Status -->
        <div class="flex items-center gap-3">
          <div 
            class="p-2 rounded-full transition-colors"
            :class="vpnStore.connected ? 'bg-success/20' : 'bg-muted'"
          >
            <Wifi 
              v-if="vpnStore.connected" 
              class="h-5 w-5 text-success" 
            />
            <WifiOff 
              v-else 
              class="h-5 w-5 text-muted-foreground" 
            />
          </div>
          <div>
            <p class="font-medium">
              {{ vpnStore.connected ? 'VPN متصل' : 'VPN غير متصل' }}
            </p>
            <p 
              v-if="vpnStore.connected" 
              class="text-sm text-muted-foreground"
            >
              {{ vpnStore.maskedIP }} • {{ vpnStore.location }}
            </p>
            <p 
              v-if="vpnStore.error" 
              class="text-sm text-destructive"
            >
              {{ vpnStore.error }}
            </p>
          </div>
        </div>

        <Separator orientation="vertical" class="h-10 hidden sm:block" />

        <!-- VPN Controls -->
        <div class="flex items-center gap-2 flex-1">
          <Select 
            v-model="vpnStore.selectedType"
            :options="vpnStore.vpnTypes"
            placeholder="اختر VPN..."
            :disabled="vpnStore.connected || vpnStore.connecting"
            class="w-48"
          />
          <Button
            :variant="vpnStore.connected ? 'destructive' : 'success'"
            :disabled="vpnStore.connecting || (!vpnStore.connected && !vpnStore.selectedType)"
            :loading="vpnStore.connecting"
            @click="handleToggle"
          >
            {{ vpnStore.connected ? 'قطع الاتصال' : 'اتصال' }}
          </Button>
        </div>
      </div>
    </CardContent>
  </Card>
</template>

