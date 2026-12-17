<script setup lang="ts">
import { $t } from '@/utils'

const router = useRouter()

function handleGoLogin() {
  router.push({ path: '/pages/login/login' })
}
</script>

<template>
  <view class="vc-landing-guest flex min-h-0 flex-1 flex-col">
    <view class="vc-landing-guest-inner flex flex-1 flex-col items-center justify-center px-32rpx landing-pad-tabbar">
      <image
        src="/static/images/common/no-permission.png"
        class="guest-image w-400rpx"
        mode="widthFix"
      />
      <wd-button
        class="guest-login-btn mt-32rpx text-body-3b color-text-700"
        @click="handleGoLogin"
      >
        {{ $t('common.goToLogin') }}
      </wd-button>
      <view class="guest-tip mt-16rpx px-16rpx text-center">
        <text class="text-caption-1 color-text-700">
          {{ $t('common.goToLoginTip') }}
        </text>
      </view>
    </view>
  </view>
</template>

<style scoped lang="less">
@import '@valulu/style/mixins.uni.less';

.vc-landing-guest-inner {
  box-sizing: border-box;
  min-height: 0;
}

.landing-pad-tabbar {
  padding-bottom: calc(24rpx + var(--tabbar-height, 120rpx));
}

.guest-image {
  display: block;
  flex-shrink: 0;
}
</style>
