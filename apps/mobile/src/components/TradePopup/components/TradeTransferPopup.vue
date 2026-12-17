<script setup lang="ts">
import type { TradeTransferDirection } from '../utils/tradeTransfer'
import { api_verifyTradePassword } from '@valulu/api/tradeApi'
import { api_getTradeTransferAvailable, api_submitTradeTransfer } from '@valulu/api/tradeTransfer'
import { useRequest } from 'alova/client'
import InputDigitThousandth from '@/components/InputDigitThousandth'
import Popup from '@/components/Popup'
import SelectPopup from '@/components/SelectPopup'
import SvgIcon from '@/components/SvgIcon'
import { useWotToast } from '@/hooks/useWotMessage'
import { useAppStore } from '@/stores/app'
import { $t, formatThousandth } from '@/utils'
import {
  clearTradePasswordToken,
  hasValidTradePasswordToken,
  loadTradePasswordStatus,
  setTradePasswordToken,
  tradeState
} from '../tradeState'
import {
  DEFAULT_TRADE_TRANSFER_DIRECTION,
  isPositiveTradeTransferAmount,
  isTradeTransferAmountGreaterThanAvailable,
  normalizeTradeTransferAmount,
  resolveTradeTransferCoinOptions,
  swapTradeTransferDirection,
  truncateTradeTransferAmount
} from '../utils/tradeTransfer'
import TradePasswordPopup from './TradePasswordPopup.vue'

const props = withDefaults(defineProps<{
  credentialId: string | null
  quoteCoin?: string
}>(), {
  quoteCoin: ''
})

const emit = defineEmits<{
  success: []
}>()

const visible = defineModel<boolean>({ required: true })
const appStore = useAppStore()
const toast = useWotToast()
const direction = ref<TradeTransferDirection>({ ...DEFAULT_TRADE_TRANSFER_DIRECTION })
const coin = ref('USDT')
const amount = ref('')
const available = ref('')
const submitting = ref(false)
const tradePasswordVisible = ref(false)
const availableRequestKey = ref('')
const initializedContextKey = ref('')
let pendingTradePasswordResolve: ((token: string | null) => void) | null = null

const { loading: availableLoading, send: sendAvailable, abort: abortAvailable } = useRequest(
  api_getTradeTransferAvailable,
  { immediate: false, force: true }
)

const coinOptions = computed(() => resolveTradeTransferCoinOptions(props.quoteCoin))
const availableDisplay = computed(() => availableLoading.value || !available.value
  ? '--'
  : formatThousandth(truncateTradeTransferAmount(available.value)))
const canUseAll = computed(() => !availableLoading.value && isPositiveTradeTransferAmount(available.value) && !submitting.value)
const canSubmit = computed(() => {
  return !submitting.value
    && !availableLoading.value
    && !!props.credentialId
    && direction.value.fromType !== direction.value.toType
    && !!coin.value
    && isPositiveTradeTransferAmount(amount.value)
    && isPositiveTradeTransferAmount(available.value)
})

function resetForContext() {
  abortAvailable()
  availableRequestKey.value = ''
  direction.value = { ...DEFAULT_TRADE_TRANSFER_DIRECTION }
  coin.value = coinOptions.value.includes(props.quoteCoin.trim().toUpperCase())
    ? props.quoteCoin.trim().toUpperCase()
    : 'USDT'
  amount.value = ''
  available.value = ''
}

function getContextKey(): string {
  return `${props.credentialId ?? ''}:${props.quoteCoin}`
}

function clearAvailableRequest() {
  abortAvailable()
  availableRequestKey.value = ''
  available.value = ''
}

function getAvailableRequestKey(): string {
  if (!visible.value || !props.credentialId || !direction.value.fromType || !coin.value) return ''
  return `${props.credentialId}:${direction.value.fromType}:${coin.value}`
}

async function loadAvailable() {
  const requestKey = getAvailableRequestKey()
  clearAvailableRequest()
  if (!requestKey || !props.credentialId) return

  availableRequestKey.value = requestKey
  try {
    const result = await sendAvailable({
      credentialId: Number(props.credentialId),
      fromType: direction.value.fromType,
      coin: coin.value
    })
    if (availableRequestKey.value === requestKey && visible.value) {
      available.value = result?.available ?? ''
    }
  } catch {
    if (availableRequestKey.value === requestKey) {
      available.value = ''
    }
  } finally {
    if (availableRequestKey.value === requestKey) {
      availableRequestKey.value = ''
    }
  }
}

function handleAmountInput(event: { value: string }) {
  const raw = normalizeTradeTransferAmount(event.value).replace(/[^\d.]/g, '')
  const [integer = '', ...decimals] = raw.split('.')
  const decimalPart = decimals.join('').slice(0, 2)
  amount.value = decimals.length ? `${integer}.${decimalPart}` : integer
}

function handleAmountBlur() {
  amount.value = truncateTradeTransferAmount(amount.value)
}

function handleSwap() {
  if (submitting.value) return
  direction.value = swapTradeTransferDirection(direction.value)
  amount.value = ''
}

function handleFillAll() {
  if (canUseAll.value) {
    amount.value = truncateTradeTransferAmount(available.value)
  }
}

function handleClose() {
  if (!submitting.value) {
    visible.value = false
  }
}

function isTradePasswordTokenInvalidError(error: unknown): boolean {
  return typeof error === 'object'
    && error !== null
    && 'code' in error
    && (error as { code?: unknown }).code === 21006
}

function requestTradePasswordToken(): Promise<string | null> {
  tradePasswordVisible.value = true
  return new Promise(resolve => {
    pendingTradePasswordResolve = resolve
  })
}

async function resolveTradePasswordToken(): Promise<string | null> {
  const status = await loadTradePasswordStatus()
  if (!status) return null
  if (!tradeState.tradePasswordSet) return ''
  if (tradeState.tradePasswordStatus === 0) {
    toast?.warning($t('user.tradePasswordDisabled'))
    return null
  }
  if (hasValidTradePasswordToken()) return tradeState.tradePasswordToken

  clearTradePasswordToken()
  return requestTradePasswordToken()
}

async function submitTransfer(token: string | null) {
  if (!props.credentialId) return
  await api_submitTradeTransfer({
    credentialId: Number(props.credentialId),
    fromType: direction.value.fromType,
    toType: direction.value.toType,
    coin: coin.value,
    amount: normalizeTradeTransferAmount(amount.value),
    symbol: null,
    ...(token ? { tradePasswordToken: token } : {})
  })
}

async function handleConfirm() {
  if (!canSubmit.value) return
  if (isTradeTransferAmountGreaterThanAvailable(amount.value, available.value)) {
    toast?.warning($t('user.tradeDialogTransferAmountExceeded'))
    return
  }

  const token = await resolveTradePasswordToken()
  if (token === null) return

  submitting.value = true
  try {
    try {
      await submitTransfer(token)
    } catch (error) {
      if (!token || !isTradePasswordTokenInvalidError(error)) throw error

      clearTradePasswordToken()
      const retryToken = await resolveTradePasswordToken()
      if (retryToken === null) return
      await submitTransfer(retryToken)
    }

    toast?.success($t('user.tradeDialogTransferSuccess'))
    visible.value = false
    amount.value = ''
    available.value = ''
    initializedContextKey.value = ''
    emit('success')
  } catch {
    // The global Alova handler provides server error feedback.
  } finally {
    submitting.value = false
  }
}

async function handleTradePasswordConfirm(password: string) {
  try {
    const result = await api_verifyTradePassword({ password })
    const token = typeof result === 'string' ? result : result.tradePasswordToken || result.token
    if (!token) return

    const expireSeconds = typeof result === 'string' ? 300 : result.expireSeconds || result.expireInSeconds || 300
    setTradePasswordToken(token, expireSeconds)
    tradePasswordVisible.value = false
    pendingTradePasswordResolve?.(token)
    pendingTradePasswordResolve = null
  } catch {
    clearTradePasswordToken()
  }
}

function handleTradePasswordCancel() {
  tradePasswordVisible.value = false
  pendingTradePasswordResolve?.(null)
  pendingTradePasswordResolve = null
}

watch(
  getContextKey,
  () => {
    if (visible.value) {
      resetForContext()
      initializedContextKey.value = getContextKey()
    }
  }
)

watch(visible, open => {
  if (open) {
    if (initializedContextKey.value !== getContextKey()) {
      resetForContext()
      initializedContextKey.value = getContextKey()
    }
  } else {
    clearAvailableRequest()
    handleTradePasswordCancel()
  }
})

watch(
  () => `${visible.value}:${direction.value.fromType}:${coin.value}:${props.credentialId ?? ''}`,
  () => {
    if (visible.value) void loadAvailable()
  }
)

onBeforeUnmount(() => {
  clearAvailableRequest()
  pendingTradePasswordResolve?.(null)
})
</script>

<template>
  <view class="trade-transfer-popup-root">
    <Popup
      v-model="visible"
      :header="false"
      position="bottom"
      :z-index="202"
      :safe-area-inset-bottom="true"
      :close-on-click-modal="!submitting"
      @click-modal="handleClose"
    >
      <view class="trade-transfer-popup">
        <view class="trade-transfer-popup__header">
          <text class="text-body-3b color-text-950">
            {{ $t('user.tradeDialogFundTransfer') }}
          </text>
          <view class="trade-transfer-popup__close" :class="submitting && 'trade-transfer-popup__close--disabled'" @click="handleClose">
            <SvgIcon icon="Delete1" size="48" :color="appStore.semanticColor.icon['950']" />
          </view>
        </view>

        <view class="trade-transfer-popup__direction mt-32rpx">
          <view class="trade-transfer-popup__account">
            <text class="text-caption-2 color-text-500">
              {{ $t('user.tradeDialogTransferFrom') }}
            </text>
            <view class="trade-transfer-popup__account-value text-caption-1 color-text-950">
              {{ direction.fromType === 'spot' ? $t('common.spot') : $t('common.futures') }}
            </view>
          </view>
          <view class="trade-transfer-popup__swap" @click="handleSwap">
            <SvgIcon icon="SwitchIcon" size="40" :color="appStore.semanticColor.icon['500']" />
          </view>
          <view class="trade-transfer-popup__account">
            <text class="text-caption-2 color-text-500">
              {{ $t('user.tradeDialogTransferTo') }}
            </text>
            <view class="trade-transfer-popup__account-value text-caption-1 color-text-950">
              {{ direction.toType === 'spot' ? $t('common.spot') : $t('common.futures') }}
            </view>
          </view>
        </view>

        <SelectPopup
          v-model="coin"
          class="trade-transfer-popup__select mt-24rpx"
          :title="$t('mock.token')"
          :options="coinOptions.map(value => ({ label: value, value }))"
          :z-index="133"
        >
          <template #activator="{ props: popupProps }">
            <view class="trade-transfer-popup__input-row text-caption-1 color-text-950" v-bind="popupProps">
              <text :class="coin ? 'color-text-950' : 'color-text-500'">
                {{ coin || $t('mock.token') }}
              </text>
              <SvgIcon icon="TaillessLineArrowDown1" size="28" :color="appStore.semanticColor.icon['950']" />
            </view>
          </template>
        </SelectPopup>

        <InputDigitThousandth
          v-model="amount"
          class="trade-transfer-popup__amount mt-24rpx"
          :suffix-text="coin"
          :placeholder="$t('user.tradeDialogTransferAmount')"
          :disabled="submitting"
          @input="handleAmountInput"
          @blur="handleAmountBlur"
        />

        <view class="trade-transfer-popup__available mt-16rpx text-caption-2">
          <text class="color-text-500">
            {{ $t('user.tradeDialogTransferable') }}
          </text>
          <view class="flex flex-items-center gap-16rpx">
            <text class="color-text-950">
              {{ availableDisplay }} {{ coin }}
            </text>
            <text class="trade-transfer-popup__all" :class="!canUseAll && 'trade-transfer-popup__all--disabled'" @click="handleFillAll">
              {{ $t('user.tradeDialogTransferAll') }}
            </text>
          </view>
        </view>

        <wd-button class="trade-transfer-popup__submit mt-32rpx" block :loading="submitting" :disabled="!canSubmit" @click="handleConfirm">
          {{ $t('common.confirm') }}
        </wd-button>
      </view>
    </Popup>

    <TradePasswordPopup
      v-model="tradePasswordVisible"
      :loading="false"
      @confirm="handleTradePasswordConfirm"
      @cancel="handleTradePasswordCancel"
    />
  </view>
</template>

<style scoped lang="less">
.trade-transfer-popup {
  box-sizing: border-box;
  width: 100%;
  padding: 32rpx;
  background: var(--v-bg-000);
}

.trade-transfer-popup__header,
.trade-transfer-popup__available {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.trade-transfer-popup__close,
.trade-transfer-popup__swap {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 48rpx;
  height: 48rpx;
}

.trade-transfer-popup__close--disabled {
  opacity: 0.4;
}

.trade-transfer-popup__direction {
  display: flex;
  align-items: flex-end;
}

.trade-transfer-popup__account {
  flex: 1;
  min-width: 0;
}

.trade-transfer-popup__account-value,
.trade-transfer-popup__input-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  box-sizing: border-box;
  height: 72rpx;
  padding: 0 16rpx;
  border: 2rpx solid var(--v-border-200);
}

.trade-transfer-popup__account-value {
  margin-top: 12rpx;
  overflow: hidden;
  white-space: nowrap;
}

.trade-transfer-popup__swap {
  flex: none;
  margin: 0 16rpx 12rpx;
}

.trade-transfer-popup__amount {
  height: 72rpx;
  border: 2rpx solid var(--v-border-200);
}

.trade-transfer-popup__amount :deep(.wd-input) {
  height: 100%;
  background: transparent;
}

.trade-transfer-popup__all {
  color: var(--v-text-brand-1);
}

.trade-transfer-popup__all--disabled {
  opacity: 0.4;
}

.trade-transfer-popup__submit {
  height: 72rpx;
}
</style>
