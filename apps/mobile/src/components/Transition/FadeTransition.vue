<script setup lang="ts">
import { isH5 } from '@/utils/platform'
</script>

<template>
  <transition v-if="isH5" name="fade" mode="out-in">
    <slot />
  </transition>
  <slot v-else />
</template>

<style scoped lang="scss">
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s ease;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
