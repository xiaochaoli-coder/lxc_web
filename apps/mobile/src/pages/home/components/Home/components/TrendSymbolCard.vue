<script setup lang="ts">
import type { TrendSymbolView } from '../hooks/useHomeOverallTrend'
import type { Icon } from '@/components/SvgIcon'
import CoinImage from '@/components/CoinImage'
import SvgIcon from '@/components/SvgIcon'
import { useAppStore } from '@/stores/app'

interface Props {
  data: TrendSymbolView
  hidden?: boolean
}

const props = defineProps<Props>()

const appStore = useAppStore()

const changeIcon = computed<Icon>(() => {
  if (props.data.changePositive === false)
    return 'GraphArrowDecrease'
  return 'GraphArrowIncrease'
})

const changeColor = computed(() => {
  if (props.data.changePositive === null)
    return appStore.semanticColor.text['500']
  return props.data.changePositive
    ? appStore.semanticColor.state.success['500']
    : appStore.semanticColor.state.error['500']
})
</script>

<template>
  <view class="trend-symbol-card">
    <view class="trend-symbol-card__head">
      <view class="trend-symbol-card__symbol">
        <CoinImage :src="props.data.icon" size="32" />
        <text class="trend-symbol-card__symbol-text">
          {{ props.data.symbol }}
        </text>
      </view>
      <text class="trend-symbol-card__price">
        {{ hidden ? '--' : props.data.price }}
      </text>
    </view>
    <text
      class="trend-symbol-card__conclusion"
      :class="`trend-symbol-card__conclusion--${hidden ? '' : props.data.conclusionClass}`"
    >
      {{ hidden ? '--' : props.data.conclusionText }}
    </text>
    <view class="trend-symbol-card__change">
      <SvgIcon
        v-if="!hidden"
        :icon="changeIcon"
        size="32"
        :color="changeColor"
      />
      <text
        class="trend-symbol-card__change-text"
        :style="{ color: hidden ? appStore.semanticColor.text['500'] : changeColor }"
      >
        {{ hidden ? '--' : props.data.changePercent }}
      </text>
    </view>
  </view>
</template>

<style scoped lang="less">
@import '@valulu/style/mixins.uni.less';

.trend-symbol-card {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 8rpx;
  padding: 16rpx;
  background: var(--v-bg-000);
  border: 1px solid var(--v-border-200);

  &__head {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8rpx;
  }

  &__symbol {
    display: flex;
    align-items: center;
    gap: 8rpx;
    min-width: 0;
  }

  &__symbol-text {
    .text-caption-1b();
    color: var(--v-text-950);
  }

  &__price {
    .text-caption-2b();
    color: var(--v-text-950);
    flex-shrink: 0;
  }

  &__conclusion {
    .text-caption-1b();
    word-break: normal;
    overflow-wrap: break-word;

    &--oscillate,
    &--bearish {
      color: var(--v-state-warning-500);
    }

    &--bullish,
    &--market-bullish {
      color: var(--v-state-success-500);
    }

    &--market-bearish {
      color: var(--v-state-error-500);
    }
  }

  &__change {
    display: flex;
    align-items: center;
    gap: 8rpx;
  }

  &__change-text {
    .text-caption-2b();
  }
}
</style>
