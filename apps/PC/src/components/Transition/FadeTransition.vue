<script setup lang="ts">
defineOptions({ inheritAttrs: false })
</script>

<template>
  <transition name="fade" mode="out-in" v-bind="$attrs">
    <slot />
  </transition>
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
