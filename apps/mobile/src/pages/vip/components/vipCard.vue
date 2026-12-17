<script setup lang="ts">
import type { VipProduct } from '@valulu/api/order'
import { DurationType } from '@valulu/enums'
import { useAppStore } from '@/stores/app'
import { $t } from '@/utils'

const props = defineProps<{
  data: VipProduct
  active: boolean
}>()

const appStore = useAppStore()

const title = computed(() => {
  const map: Record<DurationType, string> = {
    [DurationType.MONTH]: $t('vip.monthlyMember'),
    [DurationType.QUARTER]: $t('vip.quarterlyMember'),
    [DurationType.YEAR]: $t('vip.yearlyMember')
  }
  return map[props.data.durationType] || ''
})
const isHotPackage = computed(() => props.data.durationType === DurationType.YEAR)
</script>

<template>
  <view class="vip-card" :class="{ 'vip-card--active': active }">
    <view class="vip-card__title">
      <text class="vip-card__title-text">
        {{ title }}
      </text>
    </view>
    <view class="vip-card__price">
      <view class="vip-card__price-row">
        <text class="vip-card__price-value">
          {{ data.payPrice }}
        </text>
        <text class="vip-card__price-unit">
          U
        </text>
      </view>
      <text v-if="data.price && data.price !== data.payPrice" class="vip-card__original-price">
        {{ data.price }}U
      </text>
    </view>
    <view v-if="isHotPackage" class="vip-card__hot-icon flex items-center justify-center">
      <v-svg-icon icon="Like" size="32rpx" :color="appStore.semanticColor.icon['static-0']" />
      <text class="ml-4rpx text-caption-3 color-text-static-0">
        {{ $t('vip.mostPopular') }}
      </text>
    </view>
  </view>
</template>

<style scoped lang="less">
@import '@valulu/style/mixins.uni.less';

.vip-card {
  display: flex;
  flex-direction: column;
  gap: 24rpx;
  align-items: flex-start;
  justify-content: space-between;
  background-color: var(--v-bg-000);
  border: 2rpx solid var(--v-border-200);
  padding: 64rpx 32rpx 32rpx 32rpx;
  max-width: 218rpx;
  width: 218rpx;
  position: relative;

  &--active {
    border: 1px solid var(--v-border-brand-1);
    background: var(--v-bg-brand-1-light);
  }
}

.vip-card__title {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6rpx;
  width: 100%;
}

.vip-card__title-text {
  .text-body-3b();
  color: var(--v-text-950);
}

.vip-card__price {
  display: flex;
  flex-direction: column;
  gap: 4rpx;
  align-items: center;
  justify-content: center;
  width: 100%;
}
.vip-card__hot-icon {
  position: absolute;
  top: 0px;
  right: 0px;
  width: 184rpx;
  height: 56rpx;
  background-color: var(--v-bg-brand-1);
  clip-path: polygon(0% 0%, 100% 0%, 100% 100%, 10% 100%);
}

.vip-card__price-row {
  display: flex;
  align-items: flex-end;
  gap: 0;
}

.vip-card__price-value {
  .text-body-1b();
  color: var(--v-text-brand-1);
}

.vip-card__price-unit {
  .text-caption-1();
  color: var(--v-text-brand-1);
}

.vip-card__original-price {
  .text-caption-1();
  color: var(--v-text-500);
  text-decoration: line-through;
}
</style>
