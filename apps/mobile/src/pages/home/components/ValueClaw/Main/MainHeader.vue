<script setup lang="ts">
import type { Mode } from '../types'
import { VALUE_CLAW_CHAT_HEADER_MIN_HEIGHT_RPX } from '../chatConfig'
import ModeTag from './ModeTag.vue'

interface Props {
  title: string
  mode: Mode | null
}

defineProps<Props>()

const minHeight = `${VALUE_CLAW_CHAT_HEADER_MIN_HEIGHT_RPX}rpx`
</script>

<template>
  <view class="header">
    <view class="main-column-content header-content">
      <view class="header-info">
        <text class="title">
          {{ title }}
        </text>
        <ModeTag v-if="mode" class="mode" :mode="mode" active />
      </view>
    </view>
  </view>
</template>

<style scoped lang="less">
@import '@valulu/style/mixins.uni.less';
@import './mainColumnContent.less';

.header {
  flex-shrink: 0;
  width: 100%;
  border-bottom: 1px solid var(--v-border-200);
  background: var(--v-bg-000);
}

.header-content {
  min-height: v-bind(minHeight);
  padding: 24rpx 40rpx;
  display: flex;
  align-items: center;
}

.header-info {
  min-width: 0;
}

.title {
  .text-body-2b();
  color: var(--v-text-900);
  display: block;
  line-height: 1.4;
}

.mode {
  margin-top: 8rpx;
}
</style>
