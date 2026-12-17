<script setup lang="ts">
import type { ValueClawCreditProduct } from '@valulu/api/order'
import { useWotToast } from '@/hooks/useWotMessage'
import { $b, $t } from '@/utils'
import {
  estimateDiyOrderAmount,
  getDiyCreditStep,
  getDiyMaxCreditForQuantity,
  getDiyMinCreditCount,
  isDiyCreditValid,
  normalizeDiyCreditCount
} from '@/utils/valueClawDiyCredit'

const props = defineProps<{
  product: ValueClawCreditProduct
}>()

const emit = defineEmits<{
  buy: [payload: { id: number, creditCount: number }]
}>()

const toast = useWotToast()
const quantity = 1
const creditCount = ref(getDiyMinCreditCount(props.product))

const creditStep = computed(() => getDiyCreditStep(props.product))
const minCredit = computed(() => getDiyMinCreditCount(props.product))
const maxCredit = computed(() => getDiyMaxCreditForQuantity(props.product, quantity))
const canSubmit = computed(() =>
  maxCredit.value >= minCredit.value
  && isDiyCreditValid(props.product, creditCount.value, quantity)
)

const estimated = computed(() =>
  estimateDiyOrderAmount(props.product, creditCount.value, quantity)
)

const showOriginalPrice = computed(() =>
  Number(estimated.value.origin) > Number(estimated.value.pay)
)

const discount = computed(() => {
  const { origin, pay } = estimated.value
  if (!origin || origin <= pay) return ''
  const percent = $b(origin).minus(pay).dividedBy(origin).multipliedBy(100).toNumber()
  return `${Math.floor(percent)}% OFF`
})

watch(
  () => props.product,
  product => {
    creditCount.value = normalizeDiyCreditCount(product, creditCount.value, quantity)
  },
  { immediate: true }
)

watch(creditCount, value => {
  const next = normalizeDiyCreditCount(props.product, value, quantity)
  if (next !== value)
    creditCount.value = next
})

function handleBuy() {
  creditCount.value = normalizeDiyCreditCount(props.product, creditCount.value, quantity)
  if (!canSubmit.value) {
    toast.warning({ msg: $t('valueClawCredit.diyQuantityTooHigh') })
    return
  }
  emit('buy', {
    id: props.product.id,
    creditCount: creditCount.value
  })
}
</script>

<template>
  <view class="diy-card">
    <view class="diy-card__header">
      <text class="diy-card__title text-body-1b color-text-950">
        {{ $t('valueClawCredit.diyTitle') }}
      </text>
      <text class="diy-card__desc text-caption-1 color-text-500">
        {{ $t('valueClawCredit.diyDescription') }}
      </text>
    </view>

    <view class="diy-card__body">
      <wd-input-number
        v-model="creditCount"
        class="diy-card__input"
        theme="outline"
        :min="minCredit"
        :max="maxCredit"
        :step="creditStep"
        step-strictly
        input-width="100%"
        :disabled="maxCredit < minCredit"
      />

      <view class="diy-card__footer">
        <view class="diy-card__price-row">
          <text class="diy-card__price text-headline-3 color-text-950">
            {{ estimated.pay }}
          </text>
          <text class="diy-card__price-unit text-caption-1b color-text-950">
            U
          </text>
          <text v-if="showOriginalPrice" class="diy-card__original text-caption-1 color-text-500">
            {{ estimated.origin }}U
          </text>
        </view>
        <wd-button
          size="small"
          variant="plain"
          custom-class="diy-card__buy"
          :disabled="!canSubmit"
          @click.stop="handleBuy"
        >
          {{ $t('valueClawCredit.buyNow') }}
        </wd-button>
      </view>
    </view>

    <view v-if="discount" class="diy-card__badge">
      <text class="text-caption-2 color-text-static-0">
        {{ discount }}
      </text>
    </view>
  </view>
</template>

<style scoped lang="less">
.diy-card {
  position: relative;
  border: 1rpx solid var(--v-border-200);
  background-color: var(--v-bg-000);
  padding: 16rpx 32rpx 32rpx;
  overflow: hidden;

  &__header {
    display: flex;
    flex-direction: column;
    gap: 8rpx;
    margin-bottom: 32rpx;
  }

  &__body {
    display: flex;
    flex-direction: column;
    gap: 32rpx;
  }

  &__input {
    width: 100%;
    height: 76rpx !important;
    :deep(.wd-input-number__inner) {
      flex: 1 !important;
      height: 76rpx !important;
      background-color: var(--v-bg-000) !important;
    }
    :deep(.wd-input-number__sub) {
      border-right: none !important;
      height: 76rpx !important;
      background-color: var(--v-bg-000) !important;
      &::before {
        background-color: var(--v-border-brand-1) !important;
      }
      &.is-disabled {
        &::before {
          background-color: var(--v-text-400) !important;
        }
      }
    }
    :deep(.wd-input-number__add) {
      border-left: none !important;
      height: 76rpx !important;
      background-color: var(--v-bg-000) !important;
      &::before {
        background-color: var(--v-border-brand-1) !important;
      }
      &::after {
        background-color: var(--v-border-brand-1) !important;
      }
    }
    :deep(.wd-input-number__action) {
      border-radius: 0px !important;
    }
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

  :deep(.diy-card__buy) {
    flex-shrink: 0;
    border-color: var(--v-border-brand-1) !important;
    color: var(--v-text-brand-1) !important;
  }

  :deep(.wd-input-number) {
    width: 100%;
  }
}
</style>
