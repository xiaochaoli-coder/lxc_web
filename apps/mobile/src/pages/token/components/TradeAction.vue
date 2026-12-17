<script setup lang="ts">
import { getNodeBoundingClientRect } from '@/utils/mobile'

const props = withDefaults(defineProps<{
  hasTradePair?: boolean
}>(), {
  hasTradePair: true
})

const emit = defineEmits<{
  load: [UniApp.NodeInfo]
  open: []
}>()

onMounted(() => {
  getNodeBoundingClientRect('.token-trade-action').then(node => {
    if (node) emit('load', node)
  })
})
</script>

<template>
  <view class="token-trade-action">
    <wd-button type="primary" :variant="props.hasTradePair ? undefined : 'plain'" block @click="emit('open')">
      {{ $t('user.tradeApiTrade') }}
    </wd-button>
  </view>
</template>

<style scoped lang="scss">
.token-trade-action {
  position: fixed;
  z-index: 45;
  right: 0;
  bottom: 0;
  left: 0;
  box-sizing: border-box;
  padding: 16rpx 32rpx calc(16rpx + env(safe-area-inset-bottom));
  background: var(--v-bg-000);
  border-top: 1px solid var(--v-border-200);
}
</style>
