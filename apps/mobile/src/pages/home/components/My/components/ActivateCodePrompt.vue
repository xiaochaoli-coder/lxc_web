<script setup lang="ts">
import { useAppStore } from '@/stores/app'
import { $t } from '@/utils'

const appStore = useAppStore()

const buttonText = computed(() => {
  return $t('valueClawActivate.claimPrimaryCta')
})

const router = useRouter()

function handleToValueClawActivate() {
  router.push('/pages/valueClawActivateCode/index')
}
</script>

<template>
  <view class="activate-code-prompt">
    <view class="activate-code-prompt__content">
      <view class="activate-code-prompt__header">
        <text class="activate-code-prompt__title">
          {{ $t('valueClawActivate.heroMainTitle') }}
        </text>
        <v-svg-icon icon="AiSparkStarlight" size="40rpx" :color="appStore.semanticColor.text['brand-1'] || '#3d6af2'" />
      </view>
      <text class="activate-code-prompt__desc">
        {{ $t('valueClawActivate.heroSubtitleFigma') }}
      </text>
    </view>
    <wd-button style="min-width: 120rpx;" @click="handleToValueClawActivate">
      {{ buttonText }}
    </wd-button>
  </view>
</template>

<style scoped lang="less">
@import '@valulu/style/mixins.uni.less';

.activate-code-prompt {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 32rpx;
  background-color: var(--v-bg-brand-1-light);
  padding: 24rpx 32rpx;
  margin: 0 32rpx 32rpx;
}

.activate-code-prompt__content {
  display: flex;
  flex-direction: column;
  gap: 8rpx;
  flex: 1;
}

.activate-code-prompt__header {
  display: flex;
  align-items: center;
  gap: 8rpx;
}

.activate-code-prompt__title {
  .text-body-3b();
  color: var(--v-text-brand-1);
  white-space: nowrap;
}

.activate-code-prompt__desc {
  .text-caption-1();
  color: var(--v-text-950);
}
</style>
