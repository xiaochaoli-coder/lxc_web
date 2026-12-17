<script setup lang="ts">
import { $t } from '@/utils'

export type FuturesPositionMode = 'open' | 'close'

const model = defineModel<FuturesPositionMode>({ default: 'open' })

function selectPositionMode(mode: FuturesPositionMode) {
  model.value = mode
}
</script>

<template>
  <view class="futures-position-toggle" :class="model === 'close' && 'futures-position-toggle--close'">
    <view class="futures-position-toggle__slider" />
    <view
      class="futures-position-toggle__option text-body-3"
      :class="model === 'open' ? 'color-text-static-0' : 'color-text-500'"
      @click="selectPositionMode('open')"
    >
      {{ $t('user.tradeDialogPositionOpen') }}
    </view>
    <view
      class="futures-position-toggle__option text-body-3"
      :class="model === 'close' ? 'color-text-static-0' : 'color-text-500'"
      @click="selectPositionMode('close')"
    >
      {{ $t('user.tradeDialogPositionClose') }}
    </view>
  </view>
</template>

<style scoped lang="less">
.futures-position-toggle {
  position: relative;
  display: flex;
  box-sizing: border-box;
  height: 72rpx;
  padding: 4rpx;
  overflow: hidden;
  background: var(--v-bg-150);
}

.futures-position-toggle__slider {
  position: absolute;
  top: 4rpx;
  left: 4rpx;
  z-index: 0;
  width: calc(50% - 4rpx);
  height: 64rpx;
  background: var(--v-state-success-500);
  pointer-events: none;
  transition:
    transform 300ms ease,
    background-color 300ms ease;
}

.futures-position-toggle__option {
  position: relative;
  z-index: 1;
  display: flex;
  flex: 1;
  align-items: center;
  justify-content: center;
  height: 64rpx;
  transition: color 300ms ease;
}

.futures-position-toggle--close .futures-position-toggle__slider {
  background: var(--v-state-error-500);
  transform: translateX(100%);
}
</style>
