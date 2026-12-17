<script setup lang="ts">
import { $t } from '@/utils'
</script>

<template>
  <wd-dialog selector="vip-guide">
    <view class="vip-guide-wrapper">
      <view class="header text-left color-text-700">
        {{ $t("common.pleaseUpgrade") }}
      </view>
      <view class="content">
        <image src="/static/images/common/no-permission.png" class="mt-40rpx mb-25rpx w-245rpx" mode="widthFix" />
        <view class="mb-24rpx text-caption-2 color-text-700">
          {{ $t('common.upgradeMore') }}
        </view>
      </view>
    </view>
  </wd-dialog>
</template>

<style scoped lang="less">
</style>
