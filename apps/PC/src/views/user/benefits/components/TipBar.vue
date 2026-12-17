<script lang="ts" setup>
import { useAppStore } from '@/stores/app'

defineProps<{
  text: string
}>()
const appStore = useAppStore()
</script>

<template>
  <div class="tip-bar flex items-center gap-8px px-12px py-8px w-full">
    <v-svg-icon icon="Tips" size="16px" :color="appStore.semanticColor.icon['brand-1']" class="shrink-0" />
    <p class="text-caption-2 color-text-600">
      {{ text }}
    </p>
  </div>
</template>

<style scoped lang="less">
.tip-bar {
  background: var(--v-border-50);
}
</style>
