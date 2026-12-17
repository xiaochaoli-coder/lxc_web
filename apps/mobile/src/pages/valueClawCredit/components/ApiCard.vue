<script setup lang="ts">
import type { ValueClawCreditProduct } from '@valulu/api/order'
import { useAppStore } from '@/stores/app'
import { $b, $t } from '@/utils'

const props = defineProps<{
  product: ValueClawCreditProduct
}>()

const emit = defineEmits<{
  buy: [id: number]
}>()

const appStore = useAppStore()

const CHAT_ROUND_DIVISOR = 13
const ANALYSIS_COUNT_DIVISOR = 65

const chatRound = computed(() => Math.round(props.product.creditCount / CHAT_ROUND_DIVISOR))
const analysisCount = computed(() => Math.round(props.product.creditCount / ANALYSIS_COUNT_DIVISOR))

const discount = computed(() => {
  const price = $b(props.product.price)
  const payPrice = $b(props.product.payPrice)
  if (price.isZero() || price.lte(payPrice)) return ''
  const percent = price.minus(payPrice).dividedBy(price).multipliedBy(100).toNumber()
  return `${Math.floor(percent)}% OFF`
})

const showOriginalPrice = computed(() => Number(props.product.price) > Number(props.product.payPrice))

function handleBuy() {
  emit('buy', props.product.id)
}
</script>

<template>
  <view class="api-card">
    <view class="api-card__header">
      <view class="api-card__token">
        <text class="api-card__token-value text-body-2b color-text-950">
          {{ $b(product.creditCount).toFormatKMB({ decimalPlaces: 0 }) }}
        </text>
        <text class="api-card__token-unit text-caption-1 color-text-500">
          Token
        </text>
      </view>
    </view>

    <view class="api-card__body">
      <view class="api-card__features">
        <view class="api-card__feature">
          <v-svg-icon icon="ChatBubbleSquareSmiley1" size="40rpx" :fixed-color="false" :color="appStore.semanticColor.icon['500']" />
          <text class="api-card__feature-text text-caption-1b color-text-500">
            {{ $t('valueClawCredit.chatRound', { round: chatRound }) }}
          </text>
        </view>
        <view class="api-card__feature">
          <v-svg-icon icon="AiRedoRobot" size="40rpx" :fixed-color="false" :color="appStore.semanticColor.icon['500']" />
          <text class="api-card__feature-text text-caption-1b color-text-500">
            {{ $t('valueClawCredit.analysisCount', { count: analysisCount }) }}
          </text>
        </view>
      </view>

      <view class="api-card__footer">
        <view class="api-card__price-row">
          <text class="api-card__price text-headline-3 color-text-950">
            {{ product.payPrice }}
          </text>
          <text class="api-card__price-unit text-caption-1b color-text-950">
            U
          </text>
          <text v-if="showOriginalPrice" class="api-card__original text-caption-1 color-text-500">
            {{ product.price }}U
          </text>
        </view>
        <wd-button size="small" variant="plain" custom-class="api-card__buy" @click.stop="handleBuy">
          {{ $t('valueClawCredit.buyNow') }}
        </wd-button>
      </view>
    </view>

    <view v-if="discount" class="api-card__badge">
      <text class="text-caption-2 color-text-static-0">
        {{ discount }}
      </text>
    </view>
  </view>
</template>

<style scoped lang="less">
.api-card {
  position: relative;
  border: 1rpx solid var(--v-border-200);
  background-color: var(--v-bg-000);
  padding: 16rpx 32rpx 32rpx;
  overflow: hidden;

  &__header {
    margin-bottom: 16rpx;
  }

  &__token {
    display: flex;
    align-items: flex-end;
    gap: 8rpx;
  }

  &__token-unit {
    padding-bottom: 4rpx;
  }

  &__body {
    display: flex;
    flex-direction: column;
    gap: 32rpx;
  }

  &__features {
    display: flex;
    flex-direction: column;
    gap: 16rpx;
  }

  &__feature {
    display: flex;
    align-items: center;
    gap: 8rpx;
  }

  &__footer {
    display: flex;
    align-items: flex-end;
    justify-content: space-between;
    gap: 16rpx;
  }

  &__price-row {
    display: flex;
    align-items: flex-end;
    gap: 4rpx;
    min-width: 0;
  }

  &__price-unit {
    padding-bottom: 8rpx;
  }

  &__original {
    padding-bottom: 8rpx;
    text-decoration: line-through;
  }

  &__badge {
    position: absolute;
    top: 0;
    right: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    min-width: 160rpx;
    height: 56rpx;
    padding: 0 16rpx 0 24rpx;
    background-color: var(--v-bg-brand-1);
    clip-path: polygon(0% 0%, 100% 0%, 100% 100%, 12% 100%);
  }

  :deep(.api-card__buy) {
    flex-shrink: 0;
    border-color: var(--v-border-brand-1) !important;
    color: var(--v-text-brand-1) !important;
  }
}
</style>
