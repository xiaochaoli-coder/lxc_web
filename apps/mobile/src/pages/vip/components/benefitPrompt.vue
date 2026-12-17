<script setup lang="ts">
import { useAppStore } from '@/stores/app'
import { $t } from '@/utils'

const appStore = useAppStore()

const router = useRouter()

function handleToBenefit() {
  router.push('/pages/benefits/index')
}
</script>

<template>
  <view class="benefit-prompt">
    <view class="benefit-prompt__content">
      <view class="benefit-prompt__header flex flex-items-start gap-8rpx">
        <text class="benefit-prompt__title">
          {{ $t('vip.vipBenefits') }}
        </text>
        <v-svg-icon icon="AiSparkStarlight" size="40rpx" :color="appStore.semanticColor.text['brand-1'] || '#3d6af2'" />
      </view>
      <text class="benefit-prompt__desc">
        {{ $t('vip.vipBenefitsDesc') }}
      </text>
    </view>
    <wd-button style="min-width: unset;" @click="handleToBenefit">
      {{ $t('vip.claimBenefits') }}
    </wd-button>
  </view>
</template>

<style scoped lang="less">
@import '@valulu/style/mixins.uni.less';

.benefit-prompt {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 32rpx;
  background-color: var(--v-bg-brand-1-light);
  padding: 24rpx 32rpx;
  margin: 0 32rpx 32rpx;
}

.benefit-prompt__content {
  display: flex;
  flex-direction: column;
  gap: 8rpx;
  flex: 1;
}

.benefit-prompt__title {
  .text-body-3b();
  color: var(--v-text-brand-1);
}

.benefit-prompt__desc {
  .text-caption-1();
  color: var(--v-text-950);
}
</style>
