<script setup lang="ts">
import type { MallShopConfig } from '@valulu/api/mall'
import type { InputNumberValue } from 'tdesign-vue-next'
import { MallProductMemberType } from '@valulu/api/mall'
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
} from './shopUtils'

interface Props {
  config: MallShopConfig | null
  balance: number
}

const props = defineProps<Props>()

const emit = defineEmits<{
  exchange: [payload: { memberType: MallProductMemberType, hours: number, points: number }]
}>()

const memberType = ref<MallProductMemberType>(MallProductMemberType.VIP)
const hours = ref<InputNumberValue>(null)

const memberTypeOptions = [
  { label: 'VIP', value: MallProductMemberType.VIP },
  { label: 'SVIP', value: MallProductMemberType.SVIP }
]

const hourBounds = computed(() => getCustomHourBounds(props.config, memberType.value))
const hourInputReady = computed(() => isCustomHourInputReady(props.config, memberType.value))
const placeholder = computed(() => getCustomProductPlaceholder(props.config, memberType.value))
const pointsPerHourLabel = computed(() => formatMallConfigNumber(getCustomPointsPerHour(props.config, memberType.value)))
const exchangeHours = computed(() => Number(hours.value) || 0)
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
const exchangeButtonText = computed(() => {
  if (!exchangeReady.value) return $t('points.shopNotExchangeable')
  if (insufficientPoints.value) return $t('points.shopInsufficientPoints')
  return $t('points.shopRedeemNow')
})
const exchangeButtonDisabled = computed(() => {
  if (!exchangeReady.value) return true
  if (usedPoints.value === null) return true
  if (Number(hours.value ?? 0) > (hourBounds.value.max ?? 0)) return true
  if (Number(hours.value ?? 0) < (hourBounds.value.min ?? 0)) return true
  return !Number(hours.value) || insufficientPoints.value
})

watch(memberType, () => {
  hours.value = null
})

function handleExchange() {
  if (exchangeButtonDisabled.value || usedPoints.value === null) return
  const exchangeHours = Number(hours.value) || 0
  if (!exchangeHours) return
  emit('exchange', {
    memberType: memberType.value,
    hours: exchangeHours,
    points: usedPoints.value
  })
}
</script>

<template>
  <div class="custom-card">
    <div class="custom-card__head">
      <div class="text-body-1b color-text-950">
        {{ $t('points.shopCustomTitle') }}
      </div>
    </div>
    <div class="custom-card__body">
      <p class="text-caption-1 color-text-600">
        {{ $t('points.shopCustomDesc', { rate: pointsPerHourLabel }) }}
      </p>

      <div class="mt-16px">
        <t-radio-group v-model="memberType" variant="default-filled">
          <t-radio-button
            v-for="option in memberTypeOptions"
            :key="option.value"
            :value="option.value"
          >
            {{ option.label }}
          </t-radio-button>
        </t-radio-group>
      </div>

      <div class="mt-16px">
        <t-input-number
          v-model="hours"
          :min="hourBounds.min ?? undefined"
          :max="hourBounds.max ?? undefined"
          :placeholder="placeholder"
          :disabled="!hourInputReady"
          class="w-full"
          theme="normal"
        />
      </div>

      <div class="mt-16px flex flex-col gap-8px text-caption-2 color-text-600">
        <div class="flex items-center justify-between gap-12px">
          <span>{{ $t('points.shopCustomUnitPrice', { member: getMemberTypeLabel(memberType) }) }}</span>
          <span class="text-caption-1b color-text-950">{{ $t('points.shopCustomPointsPerHour', { n: pointsPerHourLabel }) }}</span>
        </div>
        <div class="flex items-center justify-between gap-12px">
          <span>{{ $t('points.shopCustomUsedPoints') }}</span>
          <span class="text-caption-1b color-text-950">{{ usedPointsLabel }}</span>
        </div>
        <div class="flex items-center justify-between gap-12px">
          <span>{{ $t('points.shopCustomRemainingPoints') }}</span>
          <span class="text-caption-1b color-text-950">{{ remainingPoints }}</span>
        </div>
      </div>

      <div class="mt-auto pt-16px">
        <t-button
          class="w-full"
          :class="insufficientPoints && 'custom-card__action--insufficient'"
          :theme="insufficientPoints ? 'default' : 'primary'"
          :variant="insufficientPoints ? 'outline' : 'base'"
          :disabled="exchangeButtonDisabled"
          @click="handleExchange"
        >
          {{ exchangeButtonText }}
        </t-button>
      </div>
    </div>
  </div>
</template>

<style scoped lang="less">
.custom-card {
  display: flex;
  flex-direction: column;
  height: 100%;
  min-height: 302px;
  background: var(--v-bg-000);
  border: 2px solid var(--v-border-200);

  &__head {
    display: flex;
    align-items: center;
    min-height: 72px;
    padding: 16px;
    border-bottom: 2px solid var(--v-border-200);
  }

  &__body {
    display: flex;
    flex: 1;
    flex-direction: column;
    padding: 16px;
    min-height: 230px;
  }

  &__action--insufficient {
    &:disabled {
      color: var(--v-text-400);
      background-color: var(--v-bg-100);
      border-color: var(--v-border-200);
    }
  }
}
</style>
