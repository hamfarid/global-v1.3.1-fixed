<script setup>
import { useNotificationStore } from '@/stores/notifications'
import Toast from './Toast.vue'

const notificationStore = useNotificationStore()
</script>

<template>
  <Teleport to="body">
    <div 
      class="fixed top-4 left-4 z-[100] flex max-h-screen w-full flex-col-reverse gap-2 p-4 sm:max-w-[420px]"
      aria-live="polite"
    >
      <TransitionGroup
        name="toast"
        tag="div"
        class="flex flex-col gap-2"
      >
        <Toast
          v-for="toast in notificationStore.toasts"
          :key="toast.id"
          :toast="toast"
          @dismiss="notificationStore.removeToast(toast.id)"
        />
      </TransitionGroup>
    </div>
  </Teleport>
</template>

<style scoped>
.toast-enter-active,
.toast-leave-active {
  transition: all 0.3s ease;
}

.toast-enter-from {
  opacity: 0;
  transform: translateX(-100%);
}

.toast-leave-to {
  opacity: 0;
  transform: translateX(-100%);
}
</style>

