<script setup lang="ts">
import type { Mode } from '../../types'
import { getValueClawChatModeTabStyle } from '../../chatConfig'
import ModeIcon from '../ModeIcon.vue'

const emit = defineEmits<{
  selectMode: [mode: Mode]
}>()

const introModeCards: Array<{ mode: Mode, labelKey: string }> = [
  { mode: 'default', labelKey: 'modeDefaultLabel' },
  { mode: 'strategy', labelKey: 'modeStrategyLabel' },
  { mode: 'job', labelKey: 'modeJobLabel' }
]
</script>

<template>
  <view class="intro">
    <text class="intro-title">
      {{ $t('valueClaw.introTitle') }}
    </text>
    <text class="intro-sub">
      {{ $t('valueClaw.introSubtitle') }}
    </text>

    <view class="intro-mode-list">
      <view
        v-for="item in introModeCards"
        :key="item.mode"
        class="intro-mode-card"
        :style="getValueClawChatModeTabStyle(item.mode, true)"
        @click="emit('selectMode', item.mode)"
      >
        <ModeIcon :mode="item.mode" :size="40" />
        <text class="intro-mode-label">
          {{ $t(`valueClaw.${item.labelKey}`) }}
        </text>
      </view>
    </view>
  </view>
</template>

<style scoped lang="less">
@import '@valulu/style/mixins.uni.less';

.intro {
  display: flex;
  flex-direction: column;
  align-items: center;
  width: 100%;
  padding: 64rpx 48rpx 40rpx;
  text-align: center;
}

.intro-title {
  .text-headline-4();
  color: var(--v-text-950);
  margin-bottom: 24rpx;
}

.intro-sub {
  .text-caption-1();
  color: var(--v-text-500);
  line-height: 1.7;
  max-width: 640rpx;
  margin-bottom: 56rpx;
}

.intro-mode-list {
  width: 100%;
  max-width: 640rpx;
  display: flex;
  flex-direction: column;
  gap: 16rpx;
}

.intro-mode-card {
  box-sizing: border-box;
  flex: 1;
  min-width: 0;
  //min-height: 96rpx;
  display: flex;
  //flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8rpx;
  padding: 16rpx 8rpx;
  border: 1px solid var(--vc-mode-active-border);
  background: var(--vc-mode-active-bg);
  color: var(--vc-mode-active-color);
}

.intro-mode-label {
  .text-caption-1b();
  color: inherit;
  white-space: nowrap;
}
</style>
