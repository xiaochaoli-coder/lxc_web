<script setup lang="ts">
import type { FuturesTokenPositionItem } from '@valulu/api/tradeApi'
import type { FuturesReversePrecheckResult, FuturesReverseResult } from '@valulu/api/tradeOrder'
import type { ApiBusinessError } from '@/utils/alova'
import { api_futuresReverse, api_futuresReversePrecheck } from '@valulu/api/tradeOrder'
import { MessagePlugin } from 'tdesign-vue-next'
import SvgIcon from '@/components/SvgIcon'
import { useAppStore } from '@/stores/app'
import { $b, formatThousandth } from '@/utils'
import { CodeType } from '@/utils/alova'
import { createUuid } from '@/utils/uuid'
import {
  TRADE_DIALOG_FUTURES_PRODUCT_TYPE,
  TRADE_DIALOG_MARGIN_COIN
} from '../../components/TradeDialog/config'
import PercentScale from '../../components/TradeDialog/PercentScale.vue'

const props = defineProps<{
  position: FuturesTokenPositionItem
  credentialId: string
  displaySymbol: string
  quantityPrecision: number
  vsTokenId?: number | string
  getTradePasswordToken: () => Promise<string>
  requiresTradePassword: boolean
}>()

const emit = defineEmits<{
  success: [payload: FuturesReverseResult]
  refresh: []
  submitting: [value: boolean]
}>()

const appStore = useAppStore()
const visible = ref(false)
const percent = ref(100)
const quantityInputValue = ref<number | undefined>()
const submitting = ref(false)
const reverseQuantityPrecision = ref(props.quantityPrecision)
const reverseSizeStep = ref('')
const percentMarks = [0, 25, 50, 75, 100]

const currentSideLabel = computed(() =>
  props.position.holdSide === 'long'
    ? $t('user.tradeDialogOpenLong')
    : $t('user.tradeDialogOpenShort')
)
const reverseSideLabel = computed(() =>
  props.position.holdSide === 'long'
    ? $t('user.tradeDialogOpenShort')
    : $t('user.tradeDialogOpenLong')
)
const reverseOpenLabel = computed(() =>
  props.position.holdSide === 'long'
    ? $t('user.tradeApiReverseOpenShort')
    : $t('user.tradeApiReverseOpenLong')
)
const currentSideClass = computed(() =>
  props.position.holdSide === 'long' ? 'color-state-success-500' : 'color-state-error-500'
)
const reverseSideClass = computed(() =>
  props.position.holdSide === 'long' ? 'color-state-error-500' : 'color-state-success-500'
)
const marginModeLabel = computed(() =>
  props.position.marginMode === 'crossed'
    ? $t('user.tradeDialogMarginCross')
    : $t('user.tradeDialogMarginIsolated')
)
function resolveSideLeverage(side: 'long' | 'short') {
  if (props.position.marginMode === 'crossed')
    return props.position.leverage || 1

  return side === 'long'
    ? props.position.longLeverage || 1
    : props.position.shortLeverage || 1
}
const currentSideLeverage = computed(() => resolveSideLeverage(props.position.holdSide))
const reverseSideLeverage = computed(() => resolveSideLeverage(props.position.holdSide === 'long' ? 'short' : 'long'))
const positionTotalQuantity = computed(() => $b(props.position.total || 0))
const quantityStep = computed(() => {
  if ($b(reverseSizeStep.value || 0).gt(0))
    return reverseSizeStep.value

  if (reverseQuantityPrecision.value <= 0)
    return '1'

  return $b(1)
    .dividedBy($b(10).pow(reverseQuantityPrecision.value))
    .toFixed(reverseQuantityPrecision.value)
})
const quantityInputStep = computed(() => $b(quantityStep.value).toNumber())
const positionTotalQuantityNumber = computed(() => positionTotalQuantity.value.toNumber())
const selectedQuantity = computed(() => normalizeQuantity(quantityInputValue.value))

function normalizeQuantity(value: number | string | null | undefined) {
  const zero = $b(0).toFixed(reverseQuantityPrecision.value)
  const rawQuantity = $b(value ?? 0)
  if (rawQuantity.isNaN() || rawQuantity.lte(0) || positionTotalQuantity.value.lte(0))
    return zero

  const boundedQuantity = rawQuantity.gt(positionTotalQuantity.value)
    ? positionTotalQuantity.value
    : rawQuantity
  const sizeStep = $b(quantityStep.value)
  const stepAlignedQuantity = sizeStep.gt(0)
    ? boundedQuantity.dividedBy(sizeStep).integerValue(1).multipliedBy(sizeStep)
    : boundedQuantity

  return stepAlignedQuantity
    .decimalPlaces(reverseQuantityPrecision.value, 1)
    .toFixed(reverseQuantityPrecision.value)
}

function quantityToNumber(value: string) {
  const quantity = $b(value)
  return quantity.isNaN() ? void 0 : quantity.toNumber()
}

function resolvePercentFromQuantity(value: string) {
  if (positionTotalQuantity.value.lte(0))
    return 0

  return $b(value)
    .dividedBy(positionTotalQuantity.value)
    .multipliedBy(100)
    .toNumber()
}

function resolveQuantityFromPercent() {
  const rawQuantity = $b(props.position.total || 0)
    .multipliedBy(percent.value)
    .dividedBy(100)
  return normalizeQuantity(rawQuantity.toString())
}

function formatDecimal(value: string | null | undefined) {
  if (!value)
    return '--'

  return $b(value).toPrice()
}

function close() {
  visible.value = false
}

function buildReverseParams() {
  return {
    credentialId: props.credentialId || void 0,
    ...(props.vsTokenId !== undefined && props.vsTokenId !== null && props.vsTokenId !== ''
      ? { vsTokenId: props.vsTokenId }
      : { symbol: props.position.symbol }),
    productType: TRADE_DIALOG_FUTURES_PRODUCT_TYPE,
    marginCoin: TRADE_DIALOG_MARGIN_COIN,
    holdSide: props.position.holdSide === 'short' ? 'short' as const : 'long' as const,
    size: selectedQuantity.value
  }
}

function getApiBusinessError(error: unknown) {
  return error as Partial<ApiBusinessError>
}

function applyPrecheckQuantityConstraint(result: FuturesReversePrecheckResult) {
  if (typeof result.quantityPrecision === 'number' && Number.isInteger(result.quantityPrecision) && result.quantityPrecision >= 0)
    reverseQuantityPrecision.value = result.quantityPrecision
  if ($b(result.sizeStep || 0).gt(0))
    reverseSizeStep.value = result.sizeStep || ''
}

function open() {
  percent.value = 100
  reverseQuantityPrecision.value = props.quantityPrecision
  reverseSizeStep.value = ''
  quantityInputValue.value = quantityToNumber(resolveQuantityFromPercent())
  visible.value = true
}

function handlePercentChange() {
  quantityInputValue.value = quantityToNumber(resolveQuantityFromPercent())
}

function handleQuantityBlur() {
  if (quantityInputValue.value === void 0 || quantityInputValue.value === null)
    return

  quantityInputValue.value = quantityToNumber(selectedQuantity.value)
}

watch(quantityInputValue, () => {
  if (!visible.value)
    return

  percent.value = resolvePercentFromQuantity(selectedQuantity.value)
}, { flush: 'sync' })

async function precheckCurrentQuantity() {
  const requestQuantity = selectedQuantity.value
  const result = await api_futuresReversePrecheck(buildReverseParams())
  applyPrecheckQuantityConstraint(result)

  if (selectedQuantity.value === requestQuantity)
    return result

  quantityInputValue.value = quantityToNumber(selectedQuantity.value)
  const retriedQuantity = selectedQuantity.value
  const retriedResult = await api_futuresReversePrecheck(buildReverseParams())
  applyPrecheckQuantityConstraint(retriedResult)

  if (selectedQuantity.value !== retriedQuantity) {
    quantityInputValue.value = quantityToNumber(selectedQuantity.value)
    return null
  }

  return retriedResult
}

async function handleConfirm() {
  if (submitting.value)
    return

  if (!$b(selectedQuantity.value).gt(0)) {
    MessagePlugin.error($t('user.tradeDialogAmountRequired')).then()
    return
  }

  try {
    submitting.value = true
    emit('submitting', true)
    const precheckResult = await precheckCurrentQuantity()
    if (!precheckResult)
      return
    if (!precheckResult.canReverse) {
      MessagePlugin.error(precheckResult.rejectMessage || $t('user.tradeApiReversePrecheckFailed')).then()
      return
    }

    let tradePasswordToken = await props.getTradePasswordToken()
    if (props.requiresTradePassword && !tradePasswordToken)
      return

    const requestId = createUuid()
    let result: FuturesReverseResult
    try {
      result = await api_futuresReverse({
        ...buildReverseParams(),
        requestId,
        tradePasswordToken: tradePasswordToken || void 0
      })
    } catch (error) {
      const businessError = getApiBusinessError(error)
      if (businessError.code !== CodeType.TRADE_PWD_TOKEN_INVALID)
        throw error

      tradePasswordToken = await props.getTradePasswordToken()
      if (props.requiresTradePassword && !tradePasswordToken)
        return

      result = await api_futuresReverse({
        ...buildReverseParams(),
        requestId,
        tradePasswordToken: tradePasswordToken || void 0
      })
    }

    MessagePlugin.success($t('user.tradeApiReverseSubmitSuccess')).then()
    emit('success', result)
    close()
  } catch (error) {
    const businessError = getApiBusinessError(error)
    if (businessError.code === CodeType.API_TRADE_ACTION_IN_PROGRESS
      || businessError.code === CodeType.FUTURES_REVERSE_AVAILABLE_SIZE_INSUFFICIENT) {
      emit('refresh')
      close()
      return
    }

    if (businessError.code === CodeType.FUTURES_REVERSE_SIZE_INVALID) {
      await precheckCurrentQuantity()
      return
    }

    if (businessError.code === CodeType.FUTURES_REVERSE_PARTIAL_UNSUPPORTED)
      return
  } finally {
    submitting.value = false
    emit('submitting', false)
  }
}

defineExpose({
  close,
  open
})
</script>

<template>
  <t-dialog
    v-model:visible="visible"
    :header="$t('user.tradeApiReversePosition')"
    :cancel-btn="null"
    :confirm-btn="null"
    width="480px"
    placement="center"
    attach="body"
    destroy-on-close
    @close="close"
  >
    <div class="contract-position-reverse-dialog">
      <div>
        <span class="text-body-3b color-text-950">{{ position.symbol }} / {{ marginModeLabel }}</span>
        <div class="mt-8px grid grid-cols-2 gap-16px text-caption-2">
          <span class="color-text-500">{{ $t('user.tradeApiReverseCurrentPrice') }}</span>
          <span class="text-right color-text-950">{{ formatDecimal(position.markPrice) }} USDT</span>
          <span class="color-text-500">{{ $t('user.tradeApiReverseHoldingPrice') }}</span>
          <span class="text-right color-text-950">{{ formatDecimal(position.averageOpenPrice) }} USDT</span>
        </div>
      </div>

      <div class="contract-position-reverse-dialog__position-card mt-12px">
        <div class="flex items-center gap-8px text-body-3b color-text-950">
          <span>{{ position.symbol }}</span>
          <span>{{ currentSideLeverage }}x</span>
          <span :class="currentSideClass">{{ currentSideLabel }}</span>
        </div>
        <div class="mt-8px flex items-end justify-between gap-16px">
          <div class="flex flex-col gap-4px">
            <span class="text-caption-2 color-text-500">{{ $t('user.tradeApiReversePositionQuantity') }}</span>
            <span class="text-caption-1 color-text-950">{{ selectedQuantity }} {{ displaySymbol }}</span>
          </div>
          <div class="flex flex-col items-end gap-4px">
            <span class="text-caption-2 color-text-500">{{ $t('user.tradeApiReverseOrderPrice') }}</span>
            <span class="text-caption-1 color-text-950">{{ $t('mock.marketOrder') }}</span>
          </div>
        </div>
      </div>

      <t-divider class="text-caption-2 color-text-500">
        <span class="flex items-center gap-4px">
          <SvgIcon icon="TaillessLineArrowDown1" size="12" :color="appStore.semanticColor.icon['950']" />
          {{ reverseOpenLabel }}
        </span>
      </t-divider>

      <div class="contract-position-reverse-dialog__position-card">
        <div class="flex items-center gap-8px text-body-3b color-text-950">
          <span>{{ position.symbol }}</span>
          <span>{{ reverseSideLeverage }}x</span>
          <span :class="reverseSideClass">{{ reverseSideLabel }}</span>
        </div>
        <div class="mt-8px flex items-end justify-between gap-16px">
          <div class="flex flex-col gap-4px">
            <span class="text-caption-2 color-text-500">{{ $t('user.tradeApiReversePositionQuantity') }}</span>
            <span class="text-caption-1 color-text-950">{{ selectedQuantity }} {{ displaySymbol }}</span>
          </div>
          <div class="flex flex-col items-end gap-4px">
            <span class="text-caption-2 color-text-500">{{ $t('user.tradeApiReverseOrderPrice') }}</span>
            <span class="text-caption-1 color-text-950">{{ $t('mock.marketOrder') }}</span>
          </div>
        </div>
      </div>

      <div class="contract-position-reverse-dialog__quantity mt-12px">
        <t-input-number
          v-model="quantityInputValue"
          class="contract-position-reverse-dialog__quantity-input"
          theme="normal"
          align="right"
          :min="0"
          :max="positionTotalQuantityNumber"
          :step="quantityInputStep"
          :decimal-places="reverseQuantityPrecision"
          :format="formatThousandth"
          @blur="handleQuantityBlur"
        >
          <template #label>
            <span>{{ $t('user.tradeApiReversePositionQuantity') }}</span>
          </template>
          <template #suffix>
            <span>{{ displaySymbol }}</span>
          </template>
        </t-input-number>
      </div>
      <PercentScale v-model="percent" class="mt-8px" :marks="percentMarks" @change="handlePercentChange" />

      <p class="m-0 mt-12px text-caption-2 color-text-500 leading-snug">
        {{ $t('user.tradeApiReverseDescription') }}
      </p>
    </div>

    <template #footer>
      <div class="flex w-full justify-end gap-12px">
        <t-button variant="outline" theme="default" @click="close">
          {{ $t('common.cancel') }}
        </t-button>
        <t-button theme="primary" :loading="submitting" @click="handleConfirm">
          {{ $t('common.confirm') }}
        </t-button>
      </div>
    </template>
  </t-dialog>
</template>

<style scoped lang="less">
.contract-position-reverse-dialog__position-card {
  padding: 12px 16px;
  border: 1px solid var(--v-border-200);
}

.contract-position-reverse-dialog__quantity-input {
  width: 100%;
}
</style>
