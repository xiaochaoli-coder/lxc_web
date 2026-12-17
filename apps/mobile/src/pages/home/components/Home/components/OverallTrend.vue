<script setup lang="ts">
import { SkeletonParagraph } from '@/components/Skeleton'
import SvgIcon from '@/components/SvgIcon'
import { useAppStore } from '@/stores/app'
import { useUserStore } from '@/stores/user'
import { $t } from '@/utils'
import { useHomeOverallTrend } from '../hooks/useHomeOverallTrend'
import FearGreedGauge from './FearGreedGauge.vue'
import TrendSymbolCard from './TrendSymbolCard.vue'

const appStore = useAppStore()
const userStore = useUserStore()
const isLogin = computed(() => userStore.isLogin)

const {
  fearGreedValue,
  marketLoading,
  reloading,
  btcView,
  ethView,
  updatedAtLabel,
  reload
} = useHomeOverallTrend()

onMounted(() => {
  reload().then()
})

function handleRefresh() {
  if (reloading.value || !isLogin.value)
    return
  reload().then()
}
</script>

<template>
  <view class="overall-trend">
    <view class="overall-trend__header">
      <view class="overall-trend__header-left">
        <text class="overall-trend__title">
          {{ $t('home.overallTrend.title') }}
        </text>
        <view
          class="flex flex-items-center gap-8rpx"
          @click="handleRefresh"
        >
          <SvgIcon
            icon="LineArrowSynchronize2"
            class="overall-trend__refresh"
            :class="reloading && 'overall-trend__refresh--spinning'"
            size="32"
            :color="appStore.semanticColor.icon['500']"
          />
          <text class="overall-trend__updated">
            {{ $t('home.overallTrend.updatedAt', { time: isLogin ? updatedAtLabel : ' --:-- ' }) }}
          </text>
        </view>
      </view>
      <FearGreedGauge :value="fearGreedValue" />
    </view>

    <view v-if="marketLoading" class="overall-trend__cards">
      <view v-for="item in 2" :key="item" class="overall-trend__card-skeleton">
        <SkeletonParagraph font="text-caption-2" :row="3" />
      </view>
    </view>
    <view v-else-if="btcView && ethView" class="overall-trend__cards">
      <TrendSymbolCard :data="btcView" :hidden="!isLogin" />
      <TrendSymbolCard :data="ethView" :hidden="!isLogin" />
    </view>
    <view v-else class="overall-trend__empty">
      <text class="overall-trend__empty-text">
        {{ $t('common.noData') }}
      </text>
    </view>
  </view>
</template>

<style scoped lang="less">
@import '@valulu/style/mixins.uni.less';

.overall-trend {
  margin-top: 32rpx;

  &__header {
    display: flex;
    align-items: flex-end;
    justify-content: space-between;
    gap: 16rpx;
    margin-bottom: 16rpx;
  }

  &__header-left {
    display: flex;
    align-items: center;
    gap: 16rpx;
    min-width: 0;
    flex: 1;
  }

  &__title {
    .text-body-3b();
    color: var(--v-text-950);
    flex-shrink: 0;
  }

  &__refresh {
    &--spinning {
      animation: overall-trend-spin 0.8s linear infinite;
    }
  }

  &__updated {
    .text-caption-2();
    color: var(--v-text-500);
    flex-shrink: 0;
  }

  &__cards {
    display: flex;
    gap: 16rpx;
  }

  &__card-skeleton {
    flex: 1;
    min-width: 0;
    padding: 16rpx;
    background: var(--v-bg-000);
    border-radius: 16rpx;
  }

  &__empty {
    display: flex;
    align-items: center;
    justify-content: center;
    min-height: 160rpx;
    padding: 24rpx;
    background: var(--v-bg-000);
    border-radius: 16rpx;
  }

  &__empty-text {
    .text-caption-2();
    color: var(--v-text-500);
  }
}

@keyframes overall-trend-spin {
  from {
    transform: rotate(0deg);
  }

  to {
    transform: rotate(360deg);
  }
}
</style>
