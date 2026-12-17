<script setup lang="ts">
import type { TradeFuturesSymbolItem } from '@valulu/api/trade'
import type { FuturesTokenPositionItem } from '@valulu/api/tradeApi'
import type { FuturesFlashCloseParams, FuturesFlashCloseResult, FuturesPlaceOrderParams, FuturesPlaceTpslResult, FuturesReverseResult, PlaceOrderResult } from '@valulu/api/tradeOrder'
import type { LeverageAdjustPayload } from '../../components/TradeDialog/LeverageAdjustDialog.vue'
import type { ContractOrderConfirmSnapshot, ContractSubmitDirection, MarginMode } from '../../components/TradeDialog/types'
import type { ContractPositionViewMode } from './contractPositionViewMode'
import { api_getTradeFuturesSymbols } from '@valulu/api/trade'
import { api_futuresFlashClose, api_getFuturesLeverageInfo, api_placeFuturesOrder, api_setFuturesLeverage } from '@valulu/api/tradeOrder'
import { TradeOrderStatus } from '@valulu/enums'
import { MessagePlugin, Tooltip } from 'tdesign-vue-next'
import CoinImage from '@/components/CoinImage'
import { useAppStore } from '@/stores/app'
import { formatEntrustedAvailable } from '@/views/user/tradeApi/history/components/contractPositionFormatters.ts'
import {
  TRADE_DIALOG_FORCE,
  TRADE_DIALOG_FUTURES_PRODUCT_TYPE,
  TRADE_DIALOG_MARGIN_COIN,
  TRADE_DIALOG_QUOTE_SYMBOL,
  tradeAccountSettingConfig
} from '../../components/TradeDialog/config'
import ContractOrderConfirmDialog from '../../components/TradeDialog/ContractOrderConfirmDialog.vue'
import FormattedNumberInput from '../../components/TradeDialog/FormattedNumberInput.vue'
import LeverageAdjustDialog from '../../components/TradeDialog/LeverageAdjustDialog.vue'
import {
  buildTradeDialogLeverageMarks,
  buildTradeDialogStepFromPrecision,
  clampTradeDialogLeverage,
  formatTradeNumber,
  resolveTradeDialogLeverageRange,
  resolveTradeDialogPrecision
} from '../../components/TradeDialog/tradeDialogHelpers'
import { useTradeDialogPreOrderRefreshBus } from '../../eventBus'
import ContractPositionCloseDialog from './ContractPositionCloseDialog.vue'
import {
  formatPercentRate,
  formatPositionSize,
  formatPositionSizeAmount,
  formatPositionSizeApproxValue,
  formatPrice,
  formatRoi,
  formatSignedPnlUsdt,
  formatTakeProfitStopLoss,
  formatUnrealizedPnlWithRoi,
  formatUsdtAmount,
  getPnlClassName,
  getPnlTone
} from './contractPositionDisplayRules'
import ContractPositionReverseDialog from './ContractPositionReverseDialog.vue'
import ContractPositionTakeProfitStopLossDialog from './ContractPositionTakeProfitStopLossDialog.vue'
import { normalizePositionTpslPrecision } from './contractPositionTpslPrecision'

const props = withDefaults(defineProps<{
  position: FuturesTokenPositionItem
  credentialId: string
  refreshVersion: number
  /** 是否用最新持仓数据回填快捷平仓价格/数量；默认开启 */
  autoRefresh?: boolean
  viewMode?: ContractPositionViewMode
  compactAction?: 'flashClose' | 'reverse' | 'takeProfitStopLoss' | 'close'
  vsTokenId?: number | string
  getTradePasswordToken: () => Promise<string>
  requiresTradePassword: boolean
}>(), {
  autoRefresh: true,
  viewMode: 'detail'
})

const emit = defineEmits<{
  success: [payload: PlaceOrderResult | FuturesFlashCloseResult | FuturesPlaceTpslResult | FuturesReverseResult]
  refresh: []
}>()

const isCompactView = computed(() => props.viewMode === 'compact')
const isCompactActionOnly = computed(() => isCompactView.value && !!props.compactAction)
const appStore = useAppStore()

const price = ref('')
const quantity = ref('')
const quickCloseQuantityPercentMenuVisible = ref(false)
const leverage = ref('')
const leveragePercent = ref(0)
const longLeverage = ref('1')
const longLeveragePercent = ref(1)
const shortLeverage = ref('1')
const shortLeveragePercent = ref(1)
const isolatedHedgeLeverage = ref(false)
const leverageAdjustOpening = ref(false)
const symbolMeta = ref<TradeFuturesSymbolItem | null>(null)
const symbolMetaLoading = ref(false)
const submitting = ref(false)
const flashCloseSubmitting = ref(false)
const reverseSubmitting = ref(false)
const contractOrderConfirmDialogRef = useTemplateRef<InstanceType<typeof ContractOrderConfirmDialog>>('contractOrderConfirmDialog')
const takeProfitStopLossDialogRef = useTemplateRef<InstanceType<typeof ContractPositionTakeProfitStopLossDialog>>('takeProfitStopLossDialog')
const reverseDialogRef = useTemplateRef<InstanceType<typeof ContractPositionReverseDialog>>('reverseDialog')
const positionCloseDialogRef = useTemplateRef<InstanceType<typeof ContractPositionCloseDialog>>('positionCloseDialog')
const leverageAdjustDialogRef = useTemplateRef<InstanceType<typeof LeverageAdjustDialog>>('leverageAdjustDialog')
const { emitTradeDialogPreOrderRefresh } = useTradeDialogPreOrderRefreshBus()

const headerSideLabel = computed(() =>
  props.position.holdSide === 'long'
    ? $t('user.tradeApiFuturesHoldLong')
    : props.position.holdSide === 'short'
      ? $t('user.tradeApiFuturesHoldShort')
      : '--'
)
const headerSideClass = computed(() =>
  props.position.holdSide === 'long'
    ? 'color-state-success-500'
    : props.position.holdSide === 'short'
      ? 'color-state-error-500'
      : 'color-text-950'
)
const headerLeverageLabel = computed(() =>
  Number.isFinite(props.position.leverage) && props.position.leverage > 0
    ? `${props.position.leverage}x`
    : '--'
)
const headerMarginModeLabel = computed(() =>
  props.position.marginMode === 'crossed'
    ? $t('user.tradeDialogMarginCross')
    : props.position.marginMode === 'isolated'
      ? $t('user.tradeDialogMarginIsolated')
      : '--'
)
const compactMetaLabel = computed(() => {
  if (headerSideLabel.value === '--' || headerLeverageLabel.value === '--' || headerMarginModeLabel.value === '--')
    return '--'
  return `${headerSideLabel.value}·${headerLeverageLabel.value}·${headerMarginModeLabel.value}`
})
const unrealizedPnlWithRoiText = computed(() =>
  formatUnrealizedPnlWithRoi(props.position.unrealizedPnl, props.position.roi)
)

const realizedPnlClass = computed(() => getPnlClassName(getPnlTone(props.position.realizedPnl)))
const unrealizedPnlClass = computed(() => getPnlClassName(getPnlTone(props.position.unrealizedPnl)))
const roiClass = computed(() => getPnlClassName(getPnlTone(props.position.roi)))
const closeDirection = computed<ContractSubmitDirection>(() =>
  props.position.holdSide === 'long' ? 'closeLong' : 'closeShort'
)
const closeButtonText = computed(() =>
  props.position.holdSide === 'long'
    ? $t('user.tradeDialogCloseLong')
    : $t('user.tradeDialogCloseShort')
)
const closeButtonTheme = computed(() =>
  props.position.holdSide === 'long' ? 'success' : 'danger'
)
const displaySymbol = computed(() =>
  symbolMeta.value?.baseVsTokenSymbol
  || symbolMeta.value?.baseCoin
  || props.position.symbol.replace(new RegExp(`${TRADE_DIALOG_QUOTE_SYMBOL}$`), '')
)
const tpslPricePrecision = computed(() =>
  normalizePositionTpslPrecision(props.position.pricePrecision)
)
const tpslQuantityPrecision = computed(() =>
  normalizePositionTpslPrecision(props.position.quantityPrecision)
)
const pricePrecision = computed(() =>
  tpslPricePrecision.value
  ?? resolveTradeDialogPrecision(symbolMeta.value?.pricePrecision, tradeAccountSettingConfig.precision)
)
const quantityPrecision = computed(() =>
  tpslQuantityPrecision.value
  ?? resolveTradeDialogPrecision(symbolMeta.value?.quantityPrecision, tradeAccountSettingConfig.precision)
)
const priceStep = computed(() =>
  buildTradeDialogStepFromPrecision(pricePrecision.value)
)
const quantityStep = computed(() =>
  buildTradeDialogStepFromPrecision(quantityPrecision.value)
)
const leverageAdjustMarks = computed(() => {
  const range = resolveTradeDialogLeverageRange(symbolMeta.value?.minLever, symbolMeta.value?.maxLever)
  const currentLeverage = clampTradeDialogLeverage(props.position.leverage, range)

  return [...new Set([
    ...buildTradeDialogLeverageMarks(range.minLever, range.maxLever),
    currentLeverage
  ])]
    .filter(mark => mark > 0)
    .sort((left, right) => left - right)
})
const tpslPriceStep = computed(() =>
  tpslPricePrecision.value === null ? '1' : buildTradeDialogStepFromPrecision(tpslPricePrecision.value)
)
const tpslQuantityStep = computed(() =>
  tpslQuantityPrecision.value === null ? '1' : buildTradeDialogStepFromPrecision(tpslQuantityPrecision.value)
)
const liquidationPriceTooltip = computed(() =>
  $t('user.tradeDialogLowRiskNoLiquidationTooltip')
)
const submitDisabled = computed(() =>
  submitting.value
  || symbolMetaLoading.value
  || flashCloseSubmitting.value
  || reverseSubmitting.value
  || !price.value
  || !quantity.value
)
const flashCloseDisabled = computed(() =>
  submitting.value
  || flashCloseSubmitting.value
  || reverseSubmitting.value
)

const quickCloseQuantityPercentOptions = [25, 50, 75, 100] as const

function getQuickCloseQuantityPercentMenuStyle(triggerElement: HTMLElement) {
  return {
    width: `${triggerElement.offsetWidth}px`,
    padding: '4px 0'
  }
}

function handleQuickCloseQuantityPercentSelect(percent: number) {
  quantity.value = $b(props.position.total)
    .multipliedBy(percent)
    .dividedBy(100)
    .decimalPlaces(quantityPrecision.value, 1)
    .toFixed(quantityPrecision.value)
  quickCloseQuantityPercentMenuVisible.value = false
}

function resolveAutoFillValue(value: string | null | undefined) {
  if (!value)
    return ''

  const valueBn = $b(value)
  if (valueBn.isNaN() || valueBn.lte(0))
    return ''

  return value
}

function syncInputsFromLatestPosition() {
  if (!props.autoRefresh)
    return

  price.value = resolveAutoFillValue(props.position.markPrice)
  quantity.value = resolveAutoFillValue(props.position.total)
}

function isPositiveNumber(value: string) {
  if (!value)
    return false

  const valueBn = $b(value)
  return !valueBn.isNaN() && valueBn.gt(0)
}

function getDecimalPlaces(value: string) {
  const decimal = value.split('.')[1]?.replace(/0+$/, '')
  return decimal?.length ?? 0
}

function formatPriceWithQuote(value: string | null | undefined) {
  const displayPrice = formatPrice(value)
  return displayPrice === '--' ? '--' : `${displayPrice} ${TRADE_DIALOG_QUOTE_SYMBOL}`
}

function isLowRiskNoLiquidationPrice(value: string | null | undefined) {
  if (!value)
    return false

  const valueBn = $b(value)
  return !valueBn.isNaN() && valueBn.lt(0)
}

const liquidationPriceDisplay = computed(() =>
  isLowRiskNoLiquidationPrice(props.position.liquidationPrice)
    ? '--'
    : formatPrice(props.position.liquidationPrice)
)

const showLiquidationPriceTooltip = computed(() =>
  isLowRiskNoLiquidationPrice(props.position.liquidationPrice)
)

function getPositionMarginMode(): MarginMode {
  return props.position.marginMode === 'crossed' ? 'cross' : 'isolated'
}

// const autoRefreshTooltip = computed(() =>
//   props.autoRefresh
//     ? $t('user.tradeApiQuickCloseAutoRefreshOn')
//     : $t('user.tradeApiQuickCloseAutoRefreshOff')
// )

// const autoRefreshIconColor = computed(() =>
//   appStore.semanticColor.icon['brand-1']
// )

// const autoRefreshOffIconColor = computed(() =>
//   appStore.semanticColor.icon['static-0']
// )

// function handleAutoRefreshChange(value: SwitchValue) {
//   const nextValue = Boolean(value)

//   if (nextValue)
//     syncInputsFromLatestPosition()
// }

async function fetchSymbolMeta() {
  symbolMetaLoading.value = true
  try {
    const response = await api_getTradeFuturesSymbols({
      productType: TRADE_DIALOG_FUTURES_PRODUCT_TYPE,
      vsTokenId: props.vsTokenId
    })
    const meta = response.find(item => item.symbol === props.position.symbol) ?? response[0] ?? null

    if (!meta || meta.symbol !== props.position.symbol) {
      symbolMeta.value = null
      MessagePlugin.error($t('user.tradeApiQuickCloseUnsupportedSymbol')).then()
      return null
    }

    symbolMeta.value = meta
    return meta
  } finally {
    symbolMetaLoading.value = false
  }
}

async function handleOpenLeverageAdjust() {
  if (leverageAdjustOpening.value)
    return

  try {
    leverageAdjustOpening.value = true
    const meta = await fetchSymbolMeta()
    if (!meta)
      return

    try {
      const leverageInfo = await api_getFuturesLeverageInfo({
        credentialId: props.credentialId,
        symbol: props.position.symbol,
        productType: TRADE_DIALOG_FUTURES_PRODUCT_TYPE,
        marginMode: props.position.marginMode,
        marginCoin: TRADE_DIALOG_MARGIN_COIN
      })
      isolatedHedgeLeverage.value = leverageInfo.marginMode === 'isolated'
      leverage.value = `${leverageInfo.leverage || 1}`
      leveragePercent.value = Number(leverage.value)
      longLeverage.value = `${leverageInfo.longLeverage || 1}`
      longLeveragePercent.value = Number(longLeverage.value)
      shortLeverage.value = `${leverageInfo.shortLeverage || 1}`
      shortLeveragePercent.value = Number(shortLeverage.value)
    } catch {
      isolatedHedgeLeverage.value = props.position.marginMode === 'isolated'
      leverage.value = '1'
      leveragePercent.value = 1
      longLeverage.value = '1'
      longLeveragePercent.value = 1
      shortLeverage.value = '1'
      shortLeveragePercent.value = 1
    }
    await nextTick()
    leverageAdjustDialogRef.value?.open()
  } finally {
    leverageAdjustOpening.value = false
  }
}

async function handleConfirmLeverage(payload: LeverageAdjustPayload) {
  const tradePasswordToken = await props.getTradePasswordToken()
  if (props.requiresTradePassword && !tradePasswordToken)
    return false

  const leveragePayload = props.position.marginMode === 'isolated'
    ? 'longLeverage' in payload
      ? {
          longLeverage: payload.longLeverage,
          shortLeverage: payload.shortLeverage
        }
      : null
    : 'leverage' in payload
      ? { leverage: payload.leverage }
      : null
  if (!leveragePayload)
    return false

  try {
    const leverageInfo = await api_setFuturesLeverage({
      credentialId: props.credentialId,
      symbol: props.position.symbol,
      productType: TRADE_DIALOG_FUTURES_PRODUCT_TYPE,
      marginMode: props.position.marginMode,
      marginCoin: TRADE_DIALOG_MARGIN_COIN,
      ...leveragePayload,
      tradePasswordToken: tradePasswordToken || void 0
    })
    isolatedHedgeLeverage.value = leverageInfo.marginMode === 'isolated'
    leverage.value = `${leverageInfo.leverage || 1}`
    leveragePercent.value = Number(leverage.value)
    longLeverage.value = `${leverageInfo.longLeverage || 1}`
    longLeveragePercent.value = Number(longLeverage.value)
    shortLeverage.value = `${leverageInfo.shortLeverage || 1}`
    shortLeveragePercent.value = Number(shortLeverage.value)
    emit('refresh')
    emitTradeDialogPreOrderRefresh({ source: 'leverage' })
    MessagePlugin.success($t('user.tradeApiFuturesLeverageUpdateSuccess')).then()
    return true
  } catch {
    return false
  }
}

function validateQuickCloseForm(meta: TradeFuturesSymbolItem) {
  if (!isPositiveNumber(price.value)) {
    MessagePlugin.error($t('user.tradeDialogPriceRequired')).then()
    return false
  }

  if (!isPositiveNumber(quantity.value)) {
    MessagePlugin.error($t('user.tradeDialogAmountRequired')).then()
    return false
  }

  if (getDecimalPlaces(price.value) > pricePrecision.value) {
    MessagePlugin.error($t('user.tradeApiQuickClosePricePrecisionError', { precision: pricePrecision.value })).then()
    return false
  }

  if (getDecimalPlaces(quantity.value) > quantityPrecision.value) {
    MessagePlugin.error($t('user.tradeApiQuickCloseQuantityPrecisionError', { precision: quantityPrecision.value })).then()
    return false
  }

  if ($b(quantity.value).gt(props.position.total)) {
    MessagePlugin.error($t('user.tradeApiQuickCloseQuantityExceeded', {
      amount: formatTradeNumber(props.position.total),
      symbol: displaySymbol.value
    })).then()
    return false
  }

  return true
}

function buildConfirmSnapshot(overrides: Partial<Pick<ContractOrderConfirmSnapshot, 'orderPrice' | 'submitQuantity'>> = {}): ContractOrderConfirmSnapshot {
  const shouldShowLiquidationTooltip = isLowRiskNoLiquidationPrice(props.position.liquidationPrice)

  return {
    direction: closeDirection.value,
    displaySymbol: displaySymbol.value,
    symbol: props.position.symbol,
    marginMode: getPositionMarginMode(),
    leverage: `${props.position.leverage || 1}`,
    orderPriceType: 'limit',
    orderPrice: overrides.orderPrice ?? price.value,
    currentPrice: props.position.markPrice,
    estimatedMargin: props.position.margin || '--',
    amountUnit: 'quantity',
    amountInputMode: 'manual',
    inputCost: '',
    inputValue: '',
    inputPercent: 0,
    submitQuantity: overrides.submitQuantity ?? quantity.value,
    estimatedFee: '--',
    takeProfitTriggerPriceDisplay: '--',
    stopLossTriggerPriceDisplay: '--',
    liquidationPrice: shouldShowLiquidationTooltip
      ? '--'
      : formatPriceWithQuote(props.position.liquidationPrice),
    liquidationPriceTooltip: shouldShowLiquidationTooltip
      ? liquidationPriceTooltip.value
      : void 0,
    takeProfitStopLossEnabled: false
  }
}

function buildFlashClosePayload(tradePasswordToken?: string): FuturesFlashCloseParams {
  return {
    credentialId: props.credentialId || void 0,
    symbol: props.position.symbol,
    vsTokenId: props.vsTokenId,
    productType: TRADE_DIALOG_FUTURES_PRODUCT_TYPE,
    holdSide: props.position.holdSide === 'short' ? 'short' : 'long',
    tradePasswordToken
  }
}

function buildPlaceOrderPayload(tradePasswordToken?: string): FuturesPlaceOrderParams {
  return {
    symbol: props.position.symbol,
    credentialId: props.credentialId || void 0,
    side: closeDirection.value === 'closeLong' ? 2 : 1,
    tradeSide: 'close',
    orderType: 1,
    price: price.value,
    size: quantity.value,
    productType: TRADE_DIALOG_FUTURES_PRODUCT_TYPE,
    marginMode: props.position.marginMode,
    marginCoin: TRADE_DIALOG_MARGIN_COIN,
    leverage: props.position.leverage || void 0,
    force: TRADE_DIALOG_FORCE,
    tradePasswordToken
  }
}

function resolveFlashCloseFailureMessage(result: FuturesFlashCloseResult) {
  return result.failures
    ?.map(item => item.message || item.code)
    .filter(Boolean)
    .join('；') || ''
}

function handlePositionOperationSuccess(
  payload: PlaceOrderResult | FuturesFlashCloseResult | FuturesReverseResult,
  source: 'quickClose' | 'flashClose' | 'reverse'
) {
  emit('success', payload)
  emitTradeDialogPreOrderRefresh({ source })
}

function handleTakeProfitStopLossCompleted() {
  emit('refresh')
  emitTradeDialogPreOrderRefresh({ source: 'takeProfitStopLoss' })
}

async function handleQuickClose() {
  if (submitDisabled.value)
    return

  const meta = await fetchSymbolMeta()
  if (!meta || !validateQuickCloseForm(meta))
    return

  const confirmed = await contractOrderConfirmDialogRef.value?.open(buildConfirmSnapshot())
  if (!confirmed)
    return

  try {
    submitting.value = true
    const tradePasswordToken = await props.getTradePasswordToken()
    if (props.requiresTradePassword && !tradePasswordToken)
      return

    const result = await api_placeFuturesOrder(buildPlaceOrderPayload(tradePasswordToken || void 0))
    const successMessage = result.status === TradeOrderStatus.UNKNOWN_NEED_CONFIRM
      ? $t('user.tradeOrderUnknownNeedConfirm')
      : $t('user.tradeOrderPlaceSuccess')
    MessagePlugin.success(successMessage).then()
    quantity.value = ''
    handlePositionOperationSuccess(result, 'quickClose')
  } finally {
    submitting.value = false
  }
}

async function handleFlashClose() {
  if (flashCloseDisabled.value)
    return

  const confirmed = await contractOrderConfirmDialogRef.value?.open(buildConfirmSnapshot({
    orderPrice: props.position.markPrice || '',
    submitQuantity: props.position.total
  }), {
    header: $t('user.tradeApiOrderConfirmationTitle')
  })
  if (!confirmed)
    return

  try {
    flashCloseSubmitting.value = true
    const tradePasswordToken = await props.getTradePasswordToken()
    if (props.requiresTradePassword && !tradePasswordToken)
      return

    const result = await api_futuresFlashClose(buildFlashClosePayload(tradePasswordToken || void 0))
    if (result.status === 'PARTIAL_SUCCESS') {
      const failureMessage = resolveFlashCloseFailureMessage(result)
      const message = failureMessage
        ? `${$t('user.tradeApiFlashClosePartialSuccess')}: ${failureMessage}`
        : $t('user.tradeApiFlashClosePartialSuccess')
      MessagePlugin.warning(message).then()
    } else {
      MessagePlugin.success($t('user.tradeApiFlashCloseSuccess')).then()
    }

    handlePositionOperationSuccess(result, 'flashClose')
  } finally {
    flashCloseSubmitting.value = false
  }
}

function handleOpenTakeProfitStopLoss() {
  takeProfitStopLossDialogRef.value?.open()
}

function handleOpenReversePosition() {
  if (flashCloseDisabled.value)
    return

  reverseDialogRef.value?.open()
}

function handleOpenPositionClose(orderPriceType: 'limit' | 'market') {
  if (flashCloseDisabled.value)
    return

  positionCloseDialogRef.value?.open(orderPriceType)
}

function handleReverseSubmitting(value: boolean) {
  reverseSubmitting.value = value
}

function handlePositionCloseSubmitting(value: boolean) {
  submitting.value = value
}

function handlePositionCloseSuccess(payload: PlaceOrderResult) {
  handlePositionOperationSuccess(payload, 'quickClose')
}

watch(
  () => props.refreshVersion,
  () => {
    syncInputsFromLatestPosition()
  },
  { immediate: true }
)

watch(
  () => props.autoRefresh,
  value => {
    if (value)
      syncInputsFromLatestPosition()
  }
)
</script>

<template>
  <div
    class="contract-position-card flex flex-col gap-12px"
    :class="isCompactView && 'contract-position-card--compact'"
  >
    <template v-if="isCompactActionOnly">
      <div v-if="compactAction === 'flashClose'" class="contract-position-card__compact-action">
        <t-button
          size="small"
          theme="warning"
          variant="outline"
          :loading="flashCloseSubmitting"
          :disabled="flashCloseDisabled"
          @click="handleFlashClose"
        >
          {{ $t('user.tradeApiFlashClose') }}
        </t-button>
      </div>
      <div v-else-if="compactAction === 'reverse'" class="contract-position-card__compact-action">
        <t-button size="small" variant="outline" :disabled="flashCloseDisabled" @click="handleOpenReversePosition">
          {{ $t('user.tradeApiReversePosition') }}
        </t-button>
      </div>
      <div v-else-if="compactAction === 'takeProfitStopLoss'" class="contract-position-card__compact-action">
        <t-button size="small" variant="outline" :disabled="flashCloseDisabled" @click="handleOpenTakeProfitStopLoss">
          {{ $t('user.tradeApiTakeProfitStopLoss') }}
        </t-button>
      </div>
      <div v-else class="contract-position-card__compact-close-actions">
        <t-button size="small" variant="outline" :disabled="flashCloseDisabled" @click="handleOpenPositionClose('market')">
          {{ $t('user.tradeApiMarketClose') }}
        </t-button>
        <t-button size="small" variant="outline" :disabled="flashCloseDisabled" @click="handleOpenPositionClose('limit')">
          {{ $t('user.tradeApiLimitClose') }}
        </t-button>
      </div>
    </template>

    <template v-else-if="isCompactView">
      <div class="contract-position-card__compact-row contract-position-compact-row">
        <div class="contract-position-card__compact-col">
          <span class="text-body-3b color-text-950">{{ position.symbol || '--' }}</span>
          <span class="text-caption-2" :class="headerSideClass">{{ compactMetaLabel }}</span>
        </div>

        <div class="contract-position-card__compact-col">
          <span class="text-body-3b color-text-950">{{ formatPositionSizeAmount(position, displaySymbol) }}</span>
          <span class="text-caption-2 color-text-500">{{ formatPositionSizeApproxValue(position) }}</span>
        </div>

        <div class="contract-position-card__compact-col">
          <span class="text-body-3 color-text-950">{{ formatPrice(position.averageOpenPrice) }}</span>
          <span class="text-body-3 color-text-950">{{ formatPrice(position.markPrice) }}</span>
        </div>

        <div class="contract-position-card__compact-col">
          <span class="flex items-center gap-4px">
            <span class="text-body-3 color-state-warning-500">{{ liquidationPriceDisplay }}</span>
            <Tooltip v-if="showLiquidationPriceTooltip" :content="liquidationPriceTooltip" placement="top">
              <span class="contract-position-card__hint">?</span>
            </Tooltip>
          </span>
        </div>

        <div class="contract-position-card__compact-col">
          <span class="text-body-3 color-text-950">{{ formatUsdtAmount(position.margin) }}</span>
        </div>

        <div class="contract-position-card__compact-col">
          <span class="text-body-3" :class="unrealizedPnlClass">{{ unrealizedPnlWithRoiText }}</span>
        </div>

        <div class="contract-position-card__compact-col">
          <span class="text-body-3" :class="realizedPnlClass">{{ formatSignedPnlUsdt(position.realizedPnl) }}</span>
        </div>

        <div class="contract-position-card__compact-action">
          <t-button
            size="small"
            theme="warning"
            variant="outline"
            :loading="flashCloseSubmitting"
            :disabled="flashCloseDisabled"
            @click="handleFlashClose"
          >
            {{ $t('user.tradeApiFlashClose') }}
          </t-button>
        </div>
        <div class="contract-position-card__compact-action">
          <t-button
            size="small"
            variant="outline"
            :disabled="flashCloseDisabled"
            @click="handleOpenReversePosition"
          >
            {{ $t('user.tradeApiReversePosition') }}
          </t-button>
        </div>
        <div class="contract-position-card__compact-action">
          <t-button
            size="small"
            variant="outline"
            :disabled="flashCloseDisabled"
            @click="handleOpenTakeProfitStopLoss"
          >
            {{ $t('user.tradeApiTakeProfitStopLoss') }}
          </t-button>
        </div>
        <div class="contract-position-card__compact-close-actions">
          <t-button size="small" variant="outline" :disabled="flashCloseDisabled" @click="handleOpenPositionClose('market')">
            {{ $t('user.tradeApiMarketClose') }}
          </t-button>
          <t-button size="small" variant="outline" :disabled="flashCloseDisabled" @click="handleOpenPositionClose('limit')">
            {{ $t('user.tradeApiLimitClose') }}
          </t-button>
        </div>
      </div>
    </template>

    <template v-else>
      <div class="flex items-center gap-8px">
        <CoinImage :src="position.icon ?? ''" size="32" />
        <span class="text-body-3b color-text-950">
          <template v-if="position.symbol && headerSideLabel !== '--' && headerLeverageLabel !== '--' && headerMarginModeLabel !== '--'">
            {{ position.symbol }} / <span :class="headerSideClass">{{ headerSideLabel }}</span> / {{ headerLeverageLabel }} / {{ headerMarginModeLabel }}
          </template>
          <template v-else>
            --
          </template>
        </span>
        <v-svg-icon
          class="contract-position-card__leverage-edit"
          :class="leverageAdjustOpening && 'contract-position-card__leverage-edit--loading'"
          icon="PencilSquare"
          size="16"
          :color="appStore.semanticColor.icon['950']"
          role="button"
          tabindex="0"
          :aria-label="$t('user.tradeApiFuturesLeverageEdit')"
          :title="$t('user.tradeApiFuturesLeverageEdit')"
          @click.stop="handleOpenLeverageAdjust"
          @keydown.enter.prevent="handleOpenLeverageAdjust"
          @keydown.space.prevent="handleOpenLeverageAdjust"
        />
      </div>
      <div class="grid grid-cols-4 gap-x-16px gap-y-16px">
        <div class="flex flex-col gap-4px">
          <span class="text-caption-2 color-text-500">{{ $t('token.contractPositionSize') }}</span>
          <span class="text-body-3 color-text-950">{{ formatPositionSize(position) }}</span>
        </div>
        <div class="flex flex-col gap-4px">
          <span class="text-caption-2 color-text-500">{{ $t('token.contractPositionAvgPrice') }}</span>
          <span class="text-body-3 color-text-950">{{ formatPrice(position.averageOpenPrice) }}</span>
        </div>
        <div class="flex flex-col gap-4px">
          <span class="text-caption-2 color-text-500">{{ $t('token.contractPositionMarginRate') }}</span>
          <span class="text-body-3 color-text-950">--</span>
        </div>
        <div class="flex flex-col gap-4px">
          <span class="text-caption-2 color-text-500">{{ $t('token.contractPositionBreakEvenPrice') }}</span>
          <span class="text-body-3 color-text-950">{{ formatPrice(position.breakEvenPrice) }}</span>
        </div>

        <div class="flex flex-col gap-4px">
          <span class="text-caption-2 color-text-500">{{ $t('token.contractPositionUnrealizedPnl') }}</span>
          <span class="text-body-3" :class="unrealizedPnlClass">{{ formatSignedPnlUsdt(position.unrealizedPnl) }}</span>
        </div>
        <div class="flex flex-col gap-4px">
          <span class="text-caption-2 color-text-500">{{ $t('token.contractPositionMarkPrice') }}</span>
          <span class="text-body-3 color-text-950">{{ formatPrice(position.markPrice) }}</span>
        </div>
        <div class="flex flex-col gap-4px">
          <span class="text-caption-2 color-text-500">{{ $t('token.contractPositionMaintenanceMarginRate') }}</span>
          <span class="text-body-3 color-text-950">{{ formatPercentRate(position.maintenanceMarginRate) }}</span>
        </div>
        <div class="flex flex-col gap-4px">
          <span class="text-caption-2 color-text-500">{{ $t('token.contractPositionFullTakeProfitStopLoss') }}</span>
          <span class="text-body-3 color-text-950">{{ formatTakeProfitStopLoss(position.fullTakeProfit, position.fullStopLoss) }}</span>
        </div>

        <div class="flex flex-col gap-4px">
          <span class="text-caption-2 color-text-500">{{ $t('token.contractPositionRoi') }}</span>
          <span class="text-body-3" :class="roiClass">{{ formatRoi(position.roi) }}</span>
        </div>
        <div class="flex flex-col gap-4px">
          <span class="text-caption-2 color-text-500">{{ $t('token.contractPositionMargin') }}</span>
          <span class="text-body-3 color-text-950">{{ formatUsdtAmount(position.margin) }}</span>
        </div>
        <div class="flex flex-col gap-4px">
          <span class="text-caption-2 color-text-500">{{ $t('token.contractPositionEntrustedAvailable') }}</span>
          <span class="text-body-3 color-text-950">{{ formatEntrustedAvailable(position) }}</span>
        </div>
        <div class="flex flex-col gap-4px">
          <span class="text-caption-2 color-text-500">{{ $t('token.contractPositionPartialTakeProfitStopLoss') }}</span>
          <span class="text-body-3 color-text-950">{{ formatTakeProfitStopLoss(position.partialTakeProfit, position.partialStopLoss) }}</span>
        </div>
        <div class="flex flex-col gap-4px">
          <span class="flex items-center gap-4px text-caption-2 color-text-500">
            <span>{{ $t('token.contractPositionLiquidationPrice') }}</span>
            <Tooltip v-if="showLiquidationPriceTooltip" :content="liquidationPriceTooltip" placement="top">
              <span class="contract-position-card__hint">?</span>
            </Tooltip>
          </span>
          <span class="text-body-3 color-state-warning-500">{{ liquidationPriceDisplay }}</span>
        </div>
        <!-- 暂时隐藏 -->
        <!-- <div class="flex flex-col gap-4px">
          <span class="text-caption-2 color-text-500">{{ $t('token.contractPositionEntrustedAvailable') }}</span>
          <span class="text-body-3 color-text-950">{{ formatEntrustedAvailable(position) }}</span>
        </div> -->
        <div class="flex flex-col gap-4px">
          <span class="text-caption-2 color-text-500">{{ $t('token.contractPositionMaintenanceMargin') }}</span>
          <span class="text-body-3 color-text-950">--</span>
        </div>
        <div class="flex flex-col gap-4px">
          <span class="text-caption-2 color-text-500">{{ $t('token.contractPositionRealizedPnl') }}</span>
          <span class="text-body-3" :class="realizedPnlClass">{{ formatSignedPnlUsdt(position.realizedPnl) }}</span>
        </div>
      </div>

      <div class="contract-position-card__quick-close flex items-end gap-12px">
        <div class="flex flex-1 flex-col gap-8px min-w-0">
          <span class="text-caption-2 color-text-500">{{ $t('user.tradeApiQuickClosePrice') }}</span>
          <FormattedNumberInput
            v-model="price"
            :placeholder="$t('user.tradeApiQuickClosePrice')"
            :suffix="TRADE_DIALOG_QUOTE_SYMBOL"
            :step="priceStep"
            :precision="pricePrecision"
            theme="column"
          />
        </div>

        <div class="flex flex-1 flex-col gap-8px min-w-0">
          <span class="text-caption-2 color-text-500">{{ $t('user.tradeApiQuickCloseQuantity') }}</span>
          <t-popup
            v-model:visible="quickCloseQuantityPercentMenuVisible"
            class="block"
            placement="bottom-left"
            trigger="click"
            :show-arrow="false"
            :overlay-inner-style="getQuickCloseQuantityPercentMenuStyle"
          >
            <FormattedNumberInput
              v-model="quantity"
              :placeholder="$t('user.tradeApiQuickCloseQuantity')"
              :suffix="displaySymbol"
              :step="quantityStep"
              :precision="quantityPrecision"
              theme="column"
            />
            <template #content>
              <div class="quick-close-quantity-percent-menu">
                <button
                  v-for="percent in quickCloseQuantityPercentOptions"
                  :key="percent"
                  type="button"
                  class="quick-close-quantity-percent-menu__option text-caption-2"
                  @click="handleQuickCloseQuantityPercentSelect(percent)"
                >
                  {{ percent }}%
                </button>
              </div>
            </template>
          </t-popup>
        </div>

        <t-button
          class="shrink-0"
          :theme="closeButtonTheme"
          :loading="submitting || symbolMetaLoading"
          :disabled="submitDisabled"
          @click="handleQuickClose"
        >
          {{ closeButtonText }}
        </t-button>
        <t-button
          class="shrink-0"
          theme="warning"
          variant="outline"
          :loading="flashCloseSubmitting"
          :disabled="flashCloseDisabled"
          @click="handleFlashClose"
        >
          {{ $t('user.tradeApiFlashClose') }}
        </t-button>
        <t-button
          variant="outline"
          :disabled="flashCloseDisabled"
          @click="handleOpenReversePosition"
        >
          {{ $t('user.tradeApiReversePosition') }}
        </t-button>
        <t-button
          class="shrink-0"
          variant="outline"
          :disabled="flashCloseDisabled"
          @click="handleOpenTakeProfitStopLoss"
        >
          {{ $t('user.tradeApiTakeProfitStopLoss') }}
        </t-button>
      </div>
      <LeverageAdjustDialog
        ref="leverageAdjustDialog"
        v-model:leverage="leverage"
        v-model:leverage-percent="leveragePercent"
        v-model:long-leverage="longLeverage"
        v-model:long-leverage-percent="longLeveragePercent"
        v-model:short-leverage="shortLeverage"
        v-model:short-leverage-percent="shortLeveragePercent"
        :min-lever="symbolMeta?.minLever ?? undefined"
        :max-lever="symbolMeta?.maxLever ?? undefined"
        :leverage-marks="leverageAdjustMarks"
        :isolated-hedge="isolatedHedgeLeverage"
        :confirm-leverage="handleConfirmLeverage"
      />
    </template>

    <ContractOrderConfirmDialog v-if="!compactAction || compactAction === 'flashClose'" ref="contractOrderConfirmDialog" />
    <ContractPositionTakeProfitStopLossDialog
      v-if="!compactAction || compactAction === 'takeProfitStopLoss'"
      ref="takeProfitStopLossDialog"
      :position="position"
      :credential-id="credentialId"
      :display-symbol="displaySymbol"
      :price-step="tpslPriceStep"
      :price-precision="tpslPricePrecision"
      :quantity-step="tpslQuantityStep"
      :quantity-precision="tpslQuantityPrecision"
      :vs-token-id="vsTokenId"
      :requires-trade-password="requiresTradePassword"
      :get-trade-password-token="getTradePasswordToken"
      @completed="handleTakeProfitStopLossCompleted"
    />
    <ContractPositionReverseDialog
      v-if="!compactAction || compactAction === 'reverse'"
      ref="reverseDialog"
      :position="position"
      :credential-id="credentialId"
      :display-symbol="displaySymbol"
      :quantity-precision="quantityPrecision"
      :vs-token-id="vsTokenId"
      :requires-trade-password="requiresTradePassword"
      :get-trade-password-token="getTradePasswordToken"
      @submitting="handleReverseSubmitting"
      @refresh="emit('refresh')"
      @success="handlePositionOperationSuccess($event, 'reverse')"
    />
    <ContractPositionCloseDialog
      v-if="!compactAction || compactAction === 'close'"
      ref="positionCloseDialog"
      :position="position"
      :credential-id="credentialId"
      :display-symbol="displaySymbol"
      :price-precision="pricePrecision"
      :quantity-precision="quantityPrecision"
      :price-step="priceStep"
      :quantity-step="quantityStep"
      :requires-trade-password="requiresTradePassword"
      :get-trade-password-token="getTradePasswordToken"
      @submitting="handlePositionCloseSubmitting"
      @success="handlePositionCloseSuccess"
    />
  </div>
</template>

<style scoped lang="less">
.contract-position-card + .contract-position-card {
  padding-top: 16px;
  border-top: 1px solid var(--v-border-200);
}

.contract-position-card__hint {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 16px;
  height: 16px;
  border: 1px solid var(--v-border-300);
  border-radius: 9999px;
  color: var(--v-text-500);
  cursor: help;
  font-size: 12px;
  line-height: 1;
}

.contract-position-card__auto {
  position: absolute;
  top: 2px;
  width: calc(18px - 2 * 2px);
  height: calc(18px - 2 * 2px);
  display: flex;
  align-items: center;
  justify-content: center;
  pointer-events: none;
  transition: all 0.2s cubic-bezier(0.38, 0, 0.24, 1);

  &.on {
    left: calc(100% - 2px);
    transform: translate(-100%, 0);
  }

  &.off {
    left: 2px;
  }
}

.contract-position-card__leverage-edit {
  flex-shrink: 0;
  cursor: pointer;
  outline-offset: 2px;
  transition:
    opacity 150ms cubic-bezier(0.38, 0, 0.24, 1),
    transform 150ms cubic-bezier(0.38, 0, 0.24, 1);

  &:not(.contract-position-card__leverage-edit--loading) {
    &:hover {
      opacity: 0.7;
    }

    &:active {
      transform: scale(0.9);
    }
  }

  &:focus-visible {
    outline: 1px solid var(--td-brand-color);
  }

  &--loading {
    cursor: wait;
    opacity: 0.5;
  }
}

@media (prefers-reduced-motion: reduce) {
  .contract-position-card__leverage-edit {
    transition: none;
  }
}

.quick-close-quantity-percent-menu {
  display: flex;
  flex-direction: column;

  &__option {
    appearance: none;
    display: flex;
    align-items: center;
    width: 100%;
    height: 32px;
    padding: 0 16px;
    border: 0;
    background: transparent;
    color: var(--td-text-color-primary);
    cursor: pointer;
    text-align: left;
    transition: background-color cubic-bezier(0.38, 0, 0.24, 1) 0.2s;

    &:hover,
    &:focus-visible {
      background: var(--td-bg-color-container-hover);
      color: var(--td-brand-color);
      outline: 0;
    }

    &:active {
      background: var(--td-bg-color-container-active);
    }
  }
}

.contract-position-card--compact {
  gap: 0;
}

.contract-position-card--compact + .contract-position-card--compact {
  padding-top: 12px;
}

.contract-position-card__compact-col {
  display: flex;
  flex-direction: column;
  gap: 4px;
  min-width: 0;
}

.contract-position-card__compact-action,
.contract-position-card__compact-close-actions {
  display: flex;
  align-items: center;
  gap: 8px;
}
</style>
