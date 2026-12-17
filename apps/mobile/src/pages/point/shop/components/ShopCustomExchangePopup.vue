<script setup lang="ts">
import type { MallProductMemberType, MallShopConfig } from '@valulu/api/mall'
import { MallProductMemberType as MemberType } from '@valulu/api/mall'
import { $t } from '@/utils'
import {
  formatMallConfigNumber,
  getCustomHourBounds,
  getCustomPoints,
  getCustomPointsPerHour,
  getCustomProductPlaceholder,
  getMemberTypeLabel,
  isCustomExchangeReady,
  isCustomHourInputReady,
  isInsufficientPoints
} from '../shopUtils'

interface Props {
  config: MallShopConfig | null
  balance: number
}

const props = defineProps<Props>()

const emit = defineEmits<{
  exchange: [payload: { memberType: MallProductMemberType, hours: number, points: number }]
}>()

const visible = ref(false)
const memberType = ref<MallProductMemberType>(MemberType.VIP)
const hoursInput = ref('')

const hourBounds = computed(() => getCustomHourBounds(props.config, memberType.value))
const hourInputReady = computed(() => isCustomHourInputReady(props.config, memberType.value))
const placeholder = computed(() => getCustomProductPlaceholder(props.config, memberType.value))
const pointsPerHourLabel = computed(() => formatMallConfigNumber(getCustomPointsPerHour(props.config, memberType.value)))
const exchangeHours = computed(() => Number(hoursInput.value) || 0)
const usedPoints = computed(() => {
  if (!exchangeHours.value) return null
  return getCustomPoints(props.config, memberType.value, exchangeHours.value)
})
const usedPointsLabel = computed(() => formatMallConfigNumber(usedPoints.value ?? 0))
const remainingPoints = computed(() => {
  const deducted = usedPoints.value ?? 0
  return formatMallConfigNumber(Math.max($b(props.balance).minus(deducted).toNumber(), 0))
})
const insufficientPoints = computed(() => {
  if (usedPoints.value === null) return false
  return isInsufficientPoints(props.balance, usedPoints.value)
})
const exchangeReady = computed(() => isCustomExchangeReady(props.config, memberType.value))
const exchangeButtonDisabled = computed(() => {
  if (!exchangeReady.value) return true
  if (usedPoints.value === null) return true
  if (Number(hoursInput.value ?? 0) > (hourBounds.value.max ?? 0)) return true
  if (Number(hoursInput.value ?? 0) < (hourBounds.value.min ?? 0)) return true
  return !exchangeHours.value || insufficientPoints.value
})
const modalTitle = computed(() =>
  `${getMemberTypeLabel(memberType.value)}${$t('points.shopCustomTitle')}`
)

function open(type: MallProductMemberType) {
  memberType.value = type
  hoursInput.value = ''
  visible.value = true
}

function close() {
  visible.value = false
}

function handleExchange() {
  if (exchangeButtonDisabled.value || usedPoints.value === null) return
  const hours = Number(hoursInput.value) || 0
  if (!hours) return
  const { min, max } = hourBounds.value
  if (min !== null && hours < min) return
  if (max !== null && hours > max) return
  emit('exchange', {
    memberType: memberType.value,
    hours,
    points: usedPoints.value
  })
  close()
}

defineExpose({ open, close })
</script>

<template>
  <wd-popup
    v-model="visible"
    position="bottom"
    custom-class="shop-custom-exchange-popup"
    :safe-area-inset-bottom="true"
    closable
    @close="close"
  >
    <view class="shop-custom-exchange-popup__inner">
      <view class="text-body-3b color-text-950 mb-16rpx">
        {{ modalTitle }}
      </view>
      <view class="text-caption-1 color-text-600">
        {{ $t('points.shopCustomDesc', { rate: pointsPerHourLabel }) }}
      </view>

      <wd-input
        v-model="hoursInput"
        class="mt-24rpx"
        type="number"
        :placeholder="placeholder"
        :disabled="!hourInputReady"
        clearable
      />

      <view class="shop-custom-exchange-popup__meta mt-24rpx">
        <view class="shop-custom-exchange-popup__meta-row">
          <text class="text-caption-1 color-text-600">
            {{ $t('points.shopCustomUnitPrice', { member: getMemberTypeLabel(memberType) }) }}
          </text>
          <text class="text-caption-1b color-text-950">
            {{ $t('points.shopCustomPointsPerHour', { n: pointsPerHourLabel }) }}
          </text>
        </view>
        <view class="shop-custom-exchange-popup__meta-row">
          <text class="text-caption-1 color-text-600">
            {{ $t('points.shopCustomUsedPoints') }}
          </text>
          <text class="text-caption-1b color-text-950">
            {{ usedPointsLabel }}
          </text>
        </view>
        <view class="shop-custom-exchange-popup__meta-row">
          <text class="text-caption-1 color-text-600">
            {{ $t('points.shopCustomRemainingPoints') }}
          </text>
          <text class="text-caption-1b color-text-950">
            {{ remainingPoints }}
          </text>
        </view>
      </view>

      <wd-button
        class="mt-48rpx"
        type="primary"
        block
        :disabled="exchangeButtonDisabled"
        @click="handleExchange"
      >
        {{ insufficientPoints ? $t('points.shopInsufficientPoints') : $t('points.shopRedeemNow') }}
      </wd-button>
    </view>
  </wd-popup>
</template>

<style scoped lang="less">
.shop-custom-exchange-popup {
  &__inner {
    padding: 32rpx;
  }

  &__meta {
    display: flex;
    flex-direction: column;
    gap: 16rpx;
  }

  &__meta-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 24rpx;
  }
}
</style>
