<script setup lang="ts">
import type { FuturesTokenPositionItem } from '@valulu/api/tradeApi'
import type { FuturesFlashCloseResult } from '@valulu/api/tradeOrder'
import { api_verifyTradePassword } from '@valulu/api/tradeApi'
import { api_futuresFlashClose } from '@valulu/api/tradeOrder'
import Popup from '@/components/Popup'
import SvgIcon from '@/components/SvgIcon'
import { useWotToast } from '@/hooks/useWotMessage'
import { useAppStore } from '@/stores/app'
import { $b } from '@/utils'
import {
  hasValidTradePasswordToken,
  loadTradePasswordStatus,
  setTradePasswordToken,
  tradeState
} from '../../tradeState'
import TradePasswordPopup from '../TradePasswordPopup.vue'
import {
  formatCurrentPositionLiquidationPrice,
  formatCurrentPositionPrice
} from './utils'

const props = defineProps<{
  position: FuturesTokenPositionItem
  credentialId: string
  vsTokenId?: number | string
}>()

const emit = defineEmits<{ success: [] }>()

const visible = defineModel<boolean>({ required: true })
const appStore = useAppStore()
const toast = useWotToast()
const tradePasswordVisible = ref(false)
const submitting = ref(false)

const closeButtonLabel = computed(() =>
  props.position.holdSide === 'long'
    ? $t('user.tradeDialogCloseLong')
    : $t('user.tradeDialogCloseShort')
)
const marginModeLabel = computed(() =>
  props.position.marginMode === 'crossed'
    ? $t('user.tradeDialogMarginCross')
    : $t('user.tradeDialogMarginIsolated')
)
const leverageLabel = computed(() =>
  props.position.leverage > 0 ? `${props.position.leverage}x` : '--'
)
const quoteCoin = computed(() => {
  const currentSymbol = tradeState.futuresSymbol
  return currentSymbol?.symbol === props.position.symbol
    ? currentSymbol.quoteCoin
    : 'USDT'
})
const baseCoin = computed(() => {
  const currentSymbol = tradeState.futuresSymbol
  if (currentSymbol?.symbol === props.position.symbol) return currentSymbol.baseCoin
  return props.position.symbol.replace(/USDT$/, '')
})
const submitDisabled = computed(() =>
  submitting.value
  || !props.credentialId
  || !$b(props.position.available).gt(0)
)

function formatNumber(value: string | null | undefined) {
  const decimal = $b(value)
  return decimal.isFinite() ? decimal.toFormat(4) : '--'
}

function resolveFailureMessage(result: FuturesFlashCloseResult) {
  return result.failures
    ?.map(item => item.message || item.code)
    .filter(Boolean)
    .join('；') || ''
}

async function submitFlashClose(tradePasswordToken?: string) {
  const productType = tradeState.futuresSymbol?.productType
  if (!productType) {
    toast?.warning($t('user.operationFailed'))
    return
  }

  submitting.value = true
  try {
    const result = await api_futuresFlashClose({
      credentialId: props.credentialId,
      symbol: props.position.symbol,
      vsTokenId: props.vsTokenId,
      productType,
      holdSide: props.position.holdSide,
      ...(tradePasswordToken ? { tradePasswordToken } : {})
    })
    visible.value = false
    tradePasswordVisible.value = false

    if (result.status === 'PARTIAL_SUCCESS') {
      const failureMessage = resolveFailureMessage(result)
      toast?.warning(failureMessage
        ? `${$t('user.tradeApiFlashClosePartialSuccess')}: ${failureMessage}`
        : $t('user.tradeApiFlashClosePartialSuccess'))
    } else {
      toast?.success($t('user.tradeApiFlashCloseSuccess'))
    }
    emit('success')
  } catch {
    // The global Alova handler provides server error feedback.
  } finally {
    submitting.value = false
  }
}

async function handleConfirm() {
  const passwordStatus = await loadTradePasswordStatus()
  if (!passwordStatus) return
  if (!tradeState.tradePasswordSet) {
    await submitFlashClose()
    return
  }
  if (tradeState.tradePasswordStatus === 0) {
    toast?.warning($t('user.tradePasswordDisabled'))
    return
  }
  if (hasValidTradePasswordToken()) {
    await submitFlashClose(tradeState.tradePasswordToken!)
    return
  }

  tradePasswordVisible.value = true
}

async function handleTradePasswordConfirm(password: string) {
  submitting.value = true
  try {
    const result = await api_verifyTradePassword({ password })
    const token = typeof result === 'string' ? result : result.tradePasswordToken || result.token
    if (!token) return

    const expireSeconds = typeof result === 'string' ? 300 : result.expireSeconds || result.expireInSeconds || 300
    setTradePasswordToken(token, expireSeconds)
    await submitFlashClose(token)
  } finally {
    if (tradePasswordVisible.value) submitting.value = false
  }
}
</script>

<template>
  <Popup
    v-model="visible"
    :header="false"
    position="bottom"
    :z-index="202"
    :safe-area-inset-bottom="true"
    :close-on-click-modal="!submitting"
  >
    <view class="position-flash-close-popup">
      <view class="position-flash-close-popup__header">
        <text class="text-body-3b color-text-950">
          {{ $t('user.tradeApiFlashClose') }}
        </text>
        <view
          class="position-flash-close-popup__close"
          :class="submitting && 'position-flash-close-popup__close--disabled'"
          @click="!submitting && (visible = false)"
        >
          <SvgIcon icon="Delete1" size="48" :color="appStore.semanticColor.icon['950']" />
        </view>
      </view>

      <view class="position-flash-close-popup__symbol-row">
        <text class="text-body-3b color-text-950">
          {{ position.symbol }}
        </text>
        <text class="position-flash-close-popup__tag text-caption-1">
          {{ $t('user.tradeDialogConfirmSummaryContract') }}
        </text>
        <text class="position-flash-close-popup__tag text-caption-1">
          {{ marginModeLabel }}
        </text>
        <text class="position-flash-close-popup__tag position-flash-close-popup__tag--side text-caption-1">
          {{ closeButtonLabel }}
        </text>
        <text class="position-flash-close-popup__tag position-flash-close-popup__tag--side text-caption-1">
          {{ leverageLabel }}
        </text>
      </view>

      <view class="position-flash-close-popup__summary text-caption-1">
        <view class="position-flash-close-popup__summary-row">
          <text class="color-text-500">
            {{ $t('user.tradeDialogConfirmOrderPrice') }}
          </text>
          <text class="color-text-950">
            {{ formatCurrentPositionPrice(position.markPrice) }} {{ quoteCoin }}
          </text>
        </view>
        <view class="position-flash-close-popup__summary-row">
          <text class="color-text-500">
            {{ $t('user.tradeDialogConfirmCurrentPrice') }}
          </text>
          <text class="color-text-950">
            {{ formatCurrentPositionPrice(position.markPrice) }} {{ quoteCoin }}
          </text>
        </view>
        <view class="position-flash-close-popup__summary-row">
          <text class="color-text-500">
            {{ $t('user.tradeDialogConfirmQuantity') }}
          </text>
          <text class="color-text-950">
            {{ formatNumber(position.available) }} {{ baseCoin }}
          </text>
        </view>
        <view class="position-flash-close-popup__summary-row">
          <text class="color-text-500">
            {{ $t('token.contractPositionMargin') }}
          </text>
          <text class="color-text-950">
            {{ formatNumber(position.margin) }} {{ quoteCoin }}
          </text>
        </view>
        <view class="position-flash-close-popup__summary-row">
          <text class="color-text-500">
            {{ $t('user.tradeApiOrderFee') }}
          </text>
          <text class="color-text-950">
            --
          </text>
        </view>
        <view class="position-flash-close-popup__summary-row">
          <text class="color-text-500">
            {{ $t('token.contractPositionLiquidationPrice') }}
          </text>
          <text class="color-text-950">
            {{ formatCurrentPositionLiquidationPrice(position.liquidationPrice) }} {{ quoteCoin }}
          </text>
        </view>
      </view>

      <wd-button block :loading="submitting" :disabled="submitDisabled" @click="handleConfirm">
        {{ $t('common.confirm') }}
      </wd-button>
    </view>
  </Popup>
  <TradePasswordPopup
    v-model="tradePasswordVisible"
    :loading="submitting"
    @confirm="handleTradePasswordConfirm"
    @cancel="tradePasswordVisible = false"
  />
</template>

<style scoped lang="less">
.position-flash-close-popup {
  display: flex;
  flex-direction: column;
  gap: 24rpx;
  box-sizing: border-box;
  width: 100%;
  padding: 32rpx;
  background: var(--v-bg-000);

  &__header,
  &__symbol-row,
  &__summary-row {
    display: flex;
    align-items: center;
  }

  &__header,
  &__summary-row {
    justify-content: space-between;
  }

  &__close {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 48rpx;
    height: 48rpx;

    &--disabled {
      opacity: 0.4;
    }
  }

  &__symbol-row {
    flex-wrap: wrap;
    gap: 16rpx;
  }

  &__tag {
    padding: 2rpx 10rpx;
    color: var(--v-text-950);
    background: var(--v-bg-100);

    &--side {
      color: var(--v-state-error-500);
      background: var(--v-state-error-50);
    }
  }

  &__summary {
    display: flex;
    flex-direction: column;
    gap: 16rpx;
  }
}
</style>
