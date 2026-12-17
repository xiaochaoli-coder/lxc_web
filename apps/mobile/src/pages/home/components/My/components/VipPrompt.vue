<script setup lang="ts">
import { UserRole } from '@valulu/enums'
import { useAppStore } from '@/stores/app'
import { useUserStore } from '@/stores/user'
import { $t } from '@/utils'

const appStore = useAppStore()
const userStore = useUserStore()

const buttonText = computed(() => {
  if (userStore.userInfo?.userRole === UserRole.VIP) {
    return $t('vip.upgradeVIP')
  } else if (userStore.userInfo?.userRole === UserRole.VIP_PRO) {
    return $t('vip.renewVip')
  }

  return $t('vip.openVip')
})

const router = useRouter()

function handleToVIP() {
  router.push('/pages/vip/index')
}
</script>

<template>
  <view class="vip-prompt">
    <view class="vip-prompt__content">
      <view class="vip-prompt__header">
        <text class="vip-prompt__title">
          {{ $t('vip.upgradeToPro') }}
        </text>
        <v-svg-icon icon="AiSparkStarlight" size="40rpx" :color="appStore.semanticColor.text['brand-1'] || '#3d6af2'" />
      </view>
      <text class="vip-prompt__desc">
        {{ $t('vip.proDescription') }}
      </text>
    </view>
    <wd-button style="min-width: 120rpx;" @click="handleToVIP">
      {{ buttonText }}
    </wd-button>
  </view>
</template>

<style scoped lang="less">
@import '@valulu/style/mixins.uni.less';

.vip-prompt {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 32rpx;
  background-color: var(--v-bg-brand-1-light);
  padding: 24rpx 32rpx;
  margin: 0 32rpx 32rpx;
}

.vip-prompt__content {
  display: flex;
  flex-direction: column;
  gap: 8rpx;
  flex: 1;
}

.vip-prompt__header {
  display: flex;
  align-items: center;
  gap: 8rpx;
}

.vip-prompt__title {
  .text-body-3b();
  color: var(--v-text-brand-1);
}

.vip-prompt__desc {
  .text-caption-1();
  color: var(--v-text-950);
}
</style>
