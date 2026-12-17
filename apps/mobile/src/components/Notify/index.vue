<script setup lang="ts">
import { useAppStore } from '@/stores/app'

const appStore = useAppStore()

const { statusBarHeight } = uni.getSystemInfoSync()
</script>

<template>
  <wd-notify :safe-height="statusBarHeight" :visible="true">
    <view class="notify success">
      <view class="text text-caption-1">
        <v-svg-icon icon="WarningCircle" :fixed-color="false" :color="appStore.semanticColor.state.success['500']" />
        Enter your title here
      </view>
      <v-svg-icon icon="Delete1" :color="appStore.semanticColor.icon['500']" />
    </view>
    <view class="notify error">
      <view class="text text-caption-1">
        <v-svg-icon icon="CheckCircle" :fixed-color="false" :color="appStore.semanticColor.state.error['500']" /> Enter your title here
      </view>
    </view>
    <view class="notify warning">
      <view class="text text-caption-1">
        <v-svg-icon icon="WarningTriangle" :fixed-color="false" :color="appStore.semanticColor.state.warning['500']" /> Enter your title here
      </view>
    </view>
    <view class="notify primary">
      <view class="text text-caption-1">
        <v-svg-icon icon="InformationCircle" :fixed-color="false" :color="appStore.semanticColor.icon['brand-1']" />
        Enter your title here
      </view>
    </view>
    <view class="notify info">
      <view class="text text-caption-1">
        <v-svg-icon icon="FlashAlwaysOn" /> Enter your title here
      </view>
    </view>
  </wd-notify>
</template>

<style scoped lang="scss">
.notify {
  width: 100%;
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12rpx 20rpx;
  .text {
    display: flex;
    align-items: center;
    gap: 12rpx;
  }
  &.success {
    color: var(--v-state-success-500);
    background-color: var(--v-state-success-50);
  }
  &.error {
    color: var(--v-state-error-500);
    background-color: var(--v-state-error-50);
  }
  &.warning {
    color: var(--v-state-yellow-500);
    background-color: var(--v-state-warning-50);
  }
  &.primary {
    color: var(--v-text-brand-1);
    background-color: var(--v-border-brand-1-light);
  }
  &.info {
    color: var(--v-text-950);
    background-color: var(--v-bg-100);
  }
}
</style>
