<script setup lang="ts">
import type { StyleValue } from 'vue'
import type { VIPMaskOption } from '@/components/VIPMask/types'
import { useUserStore } from '@/stores/user'
import { $t } from '@/utils'

const props = withDefaults(defineProps<VIPMaskOption>(), {
  position: null,
  opacity: 24
})

const style = computed<StyleValue>(() => {
  return {
    ...(props.position || {}),
    background: `var(--v-mask-${props.opacity || 24})`
  } as StyleValue
})

const router = useRouter()

function handleToLogin() {
  router.push({
    path: '/pages/login/login'
  })
}

function handleToVIP() {
  router.push({
    path: '/pages/vip/index'
  })
}

const userStore = useUserStore()
</script>

<template>
  <view class="vip-mask">
    <slot />
    <view v-if="props.position" :style="style" class="mask">
      <view class="tip">
        <image src="/static/images/common/no-permission.png" class="mt-80rpx w-400rpx" mode="widthFix" />
        <wd-button v-if="userStore.isLogin" class="mt-32rpx text-body-3b color-text-700" @click="handleToVIP">
          {{ $t('vip.upgradeVIP') }}
        </wd-button>
        <wd-button v-else class="mt-32rpx text-body-3b color-text-700" @click="handleToLogin">
          {{ $t('common.goToLogin') }}
        </wd-button>
        <view class="mt-16rpx text-caption-1 color-text-700">
          <text v-if="userStore.isLogin">
            {{ $t('vip.upgradeVIPTip') }}
          </text>
          <text v-else>
            {{ $t('common.goToLoginTip') }}
          </text>
        </view>
      </view>
    </view>
  </view>
</template>

<style scoped lang="less">
.vip-mask {
  position: relative;
  transform: translateZ(0); // IOS position: absolute; 定位异常

  .mask {
    position: absolute;
    backdrop-filter: blur(20rpx);
    z-index: 1;

    .tip {
      position: sticky;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      width: min(calc(100vw - var(--vip-mark-offset, 32rpx)), 100%);
      display: flex;
      flex-direction: column;
      align-items: center;
      overflow: hidden;
    }
  }
}
</style>
