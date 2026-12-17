<script setup lang="ts">
import type { ShopProductCardData } from '../shopUtils'
import { MallModuleType, MallProductMemberType } from '@valulu/api/mall'
import { $t, parseI18nString } from '@/utils'
import { getMemberProductImage, getMemberTypeLabel, isInsufficientPoints } from '../shopUtils'

interface Props {
  product: ShopProductCardData
  balance: number
}

const props = defineProps<Props>()

const emit = defineEmits<{
  action: [product: ShopProductCardData]
}>()

const memberLabel = computed(() => getMemberTypeLabel(props.product.memberType))
const memberProductImage = computed(() => getMemberProductImage(props.product.memberType))
const isSvip = computed(() => props.product.memberType === MallProductMemberType.SVIP)
const isDiscount = computed(() => props.product.moduleType === MallModuleType.DISCOUNT)
const insufficientPoints = computed(() => isInsufficientPoints(props.balance, props.product.points))
const limitReached = computed(() => props.product.limitReached)
const actionDisabled = computed(() => insufficientPoints.value || limitReached.value)
const actionButtonText = computed(() => {
  if (limitReached.value) return $t('points.shopLimitReached')
  if (insufficientPoints.value) return $t('points.shopInsufficientPoints')
  return $t('points.shopRedeemNow')
})

function handleClick() {
  emit('action', props.product)
}
</script>

<template>
  <view
    class="shop-product-card"
    :class="isSvip && 'shop-product-card--svip'"
    @click="handleClick"
  >
    <view v-if="!isDiscount" class="shop-product-card__media">
      <image
        class="shop-product-card__cover"
        :src="memberProductImage"
        :alt="memberLabel"
        mode="aspectFill"
      />
    </view>
    <view class="shop-product-card__body">
      <text class="shop-product-card__title text-caption-1 color-text-950 mb-8rpx">
        {{ parseI18nString(product.title) }}
      </text>
      <template v-if="isDiscount">
        <view class="text-caption-2 color-text-600 mb-8rpx">
          {{ props.product.description }}
        </view>
        <view v-if="props.product.originalPoints !== null" class="text-caption-1b color-text-500 line-through">
          {{ $t('points.shopExchangePointsWithUnit', { n: props.product.originalPoints }) }}
        </view>
        <view class="flex items-end gap-4px">
          <text class="shop-product-card__points text-caption-1 color-text-brand-1 mb-16rpx">
            {{ $t('points.shopExchangePointsWithUnit', { n: product.points }) }}
          </text>
        </view>
        <view v-if="props.product.stockLabel" class="w-full text-caption-2 color-text-500 flex justify-end">
          {{ props.product.stockLabel }}
        </view>
      </template>
      <template v-else>
        <text class="shop-product-card__points text-caption-1 color-text-brand-1">
          {{ $t('points.shopExchangePointsWithUnit', { n: product.points }) }}
        </text>
      </template>
    </view>
  </view>
</template>

<style scoped lang="less">
.shop-product-card {
  display: flex;
  flex-direction: column;
  overflow: hidden;
  background: var(--v-bg-000);
  box-shadow: 0 2rpx 16rpx rgb(0 0 0 / 4%);

  &__media {
    position: relative;
    height: 200rpx;
    padding: 16rpx;
    box-sizing: border-box;
  }

  &__cover {
    width: 100%;
    height: 100%;
  }

  &__watermark {
    position: absolute;
    right: 24rpx;
    bottom: 8rpx;
    font-weight: 700;
    color: rgb(100 110 130 / 12%);
    pointer-events: none;
  }

  &__body {
    display: flex;
    flex: 1;
    flex-direction: column;
    gap: 12rpx;
    padding: 20rpx 16rpx 24rpx;
  }

  &__title {
    display: -webkit-box;
    overflow: hidden;
    -webkit-box-orient: vertical;
    -webkit-line-clamp: 2;
  }

  &__points {
    margin-top: auto;
  }
}
</style>
