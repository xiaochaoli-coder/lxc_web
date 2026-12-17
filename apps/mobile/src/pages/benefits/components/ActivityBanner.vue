<script lang="ts" setup>
import { useAppStore } from '@/stores/app'
import { $t } from '@/utils'

const appStore = useAppStore()
</script>

<template>
  <view class="activity-banner flex items-center justify-between pl-24rpx pr-16rpx py-24rpx gap-32rpx">
    <view class="flex flex-col gap-12rpx min-w-0 flex-1">
      <view class="flex items-center gap-8rpx">
        <text class="text-body-2b color-text-brand-1">
          {{ $t('benefit.activityBannerTitle') }}
        </text>
        <v-svg-icon class="shrink-0" icon="AiSparkStarlight" size="56rpx" :color="appStore.semanticColor.icon['brand-1']" />
      </view>
      <text class="text-caption-2 color-text-500">
        {{ $t('benefit.activityBannerDesc') }}
      </text>
    </view>
    <image
      class="activity-banner__mascot shrink-0"
      src="/static/images/benefits/banner-bg.png"
      mode="aspectFit"
    />
  </view>
</template>

<style scoped lang="less">
.activity-banner {
  background: linear-gradient(90deg, var(--v-bg-brand-1-light) 0%, rgba(61, 106, 242, 0.12) 100%);
}

.activity-banner__mascot {
  width: 188rpx;
  height: 128rpx;
}
</style>
