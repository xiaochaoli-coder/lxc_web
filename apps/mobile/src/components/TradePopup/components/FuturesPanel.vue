<script setup lang="ts">
import type { TradeFuturesSymbolItem } from '@valulu/api/trade'
import type {
  FuturesLiqPriceParams,
  FuturesLiqPriceResult,
  FuturesMaxOpenAvailableParams,
  FuturesMaxOpenAvailableResult
} from '@valulu/api/tradeOrder'
import type { FuturesOrderAction, FuturesOrderPreview } from '../utils/futuresOrder'
import type { FuturesOrderUnitMode, FuturesOrderUnitRules } from '../utils/futuresOrderUnit'
import { api_getTradeFuturesSymbols } from '@valulu/api/trade'
import { api_getFuturesPositionsByToken, api_verifyTradePassword } from '@valulu/api/tradeApi'
import {
  api_getFuturesLiqPrice,
  api_placeFuturesOrder,
  api_postFuturesMaxOpenAvailable,
  api_setFuturesLeverage
} from '@valulu/api/tradeOrder'
import { useRequest } from 'alova/client'
import InputDigitThousandth from '@/components/InputDigitThousandth'
import SelectPopup from '@/components/SelectPopup'
import SvgIcon from '@/components/SvgIcon'
import { useWotToast } from '@/hooks/useWotMessage'
import { useAppStore } from '@/stores/app'
import { $b, $t } from '@/utils'
import {
  abortCurrentFuturesPreOrderCurrentPriceRequest,
  clearFuturesPreOrder,
  clearTradePasswordToken,
  hasValidTradePasswordToken,
  loadTradePasswordStatus,
  refreshFuturesPreOrderCurrentPrice,
  refreshTradeAssets,
  setFuturesPreOrder,
  setFuturesSymbol,
  setTradePasswordToken,
  tradeState
} from '../tradeState'
import {
  FUTURES_LIQ_PRICE_DEBOUNCE_MS,
  FUTURES_MAX_OPEN_DEBOUNCE_MS,
  getFuturesMarginModeHintDismissed,
  setFuturesMarginModeHintDismissed,
  TRADE_POPUP_SELECT_Z_INDEX,
  TRADE_PRE_ORDER_POLL_INTERVAL_MS
} from '../utils/config'
import {
  buildFuturesLeverageMarks,
  clampFuturesLeverage,
  resolveFuturesLeverageRange
} from '../utils/futuresLeverage'
import { resolveFuturesOrderPreview } from '../utils/futuresOrder'
import {
  createFuturesOrderUnitFormState,
  formatFuturesDisplay,
  getFuturesPositionsAvailable,
  resolveFuturesAvailability,
  resolveFuturesCloseSliderMaximum,
  resolveFuturesSliderMaximum,
  resolveFuturesStats
} from '../utils/futuresOrderUnit'
import { resolveTradeSymbol, resolveTradeVsToken } from '../utils/resolveTradeSymbol'
import { canOpenTradeTransfer } from '../utils/tradeTransfer'
import FuturesCredentialSelect from './FuturesCredentialSelect.vue'
import FuturesLeveragePopup from './FuturesLeveragePopup.vue'
import FuturesMarginModePopup from './FuturesMarginModePopup.vue'
import FuturesOrderConfirmPopup from './FuturesOrderConfirmPopup.vue'
import FuturesOrderUnitField from './FuturesOrderUnitField.vue'
import FuturesOrderUnitPopup from './FuturesOrderUnitPopup.vue'
import FuturesPositionToggle from './FuturesPositionToggle.vue'
import SpotTabs from './SpotTabs.vue'
import TradeAssetOverviewPopup from './TradeAssetOverviewPopup.vue'
import TradeMorePopup from './TradeMorePopup.vue'
import TradePasswordPopup from './TradePasswordPopup.vue'
import TradeTransferPopup from './TradeTransferPopup.vue'

type OrderType = 'limit' | 'market'
type MarginModePositionState = 'idle' | 'loading' | 'locked' | 'editable'

const props = defineProps<{
  onNavigateToToken: (vsTokenId: number) => void | Promise<void>
  preferredVsTokenId?: number | string | null
  preferredSymbol?: string | null
}>()

const appStore = useAppStore()
const toast = useWotToast()
const futuresMarketSymbols = ref<TradeFuturesSymbolItem[]>([])
const futuresMarketSymbolsLoading = ref(false)
const price = ref('')
const takeProfit = ref('')
const stopLoss = ref('')
const takeProfitStopLossEnabled = ref(false)
const orderType = ref<OrderType>('limit')
const positionMode = ref<'open' | 'close'>('open')
const marginMode = ref<'cross' | 'isolated'>('cross')
const marginModePositionState = ref<MarginModePositionState>('idle')
const marginModePopupVisible = ref(false)
const leverage = ref(1)
const leveragePopupVisible = ref(false)
const priceEditedByUser = ref(false)
const orderUnitMode = ref<FuturesOrderUnitMode>('quantity')
const orderUnitPopupVisible = ref(false)
const limitOrderUnitState = ref(createFuturesOrderUnitFormState())
const marketOrderUnitState = ref(createFuturesOrderUnitFormState())
const futuresMaxOpenAvailable = ref<FuturesMaxOpenAvailableResult | null>(null)
const maxOpenRequestSnapshot = ref('')
const longLiqPrice = ref<FuturesLiqPriceResult | null>(null)
const shortLiqPrice = ref<FuturesLiqPriceResult | null>(null)
const longLiqPriceSnapshot = ref('')
const shortLiqPriceSnapshot = ref('')
const futuresOrderConfirmVisible = ref(false)
const tradeMorePopupVisible = ref(false)
const tradeAssetOverviewPopupVisible = ref(false)
const tradeTransferPopupVisible = ref(false)
const tradePasswordVisible = ref(false)
const tradePasswordSubmitting = ref(false)
const futuresOrderSubmitting = ref(false)
const futuresOrderPreview = ref<FuturesOrderPreview | null>(null)
const futuresTabsRef = ref<InstanceType<typeof SpotTabs> | null>(null)
let resolveTradePasswordToken: ((token: string | null | undefined) => void) | null = null
let liqPriceTimer: ReturnType<typeof setTimeout> | null = null
let maxOpenTimer: ReturnType<typeof setTimeout> | null = null
let futuresPreOrderPollTimer: ReturnType<typeof setInterval> | null = null
let marginModePositionRequestId = 0

const baseCoin = computed(() => tradeState.futuresSymbol?.baseCoin ?? '')
const quoteCoin = computed(() => tradeState.futuresSymbol?.quoteCoin ?? '')
const tradingPair = computed(() => {
  if (!baseCoin.value || !quoteCoin.value) {
    return '--'
  }
  return `${baseCoin.value}${quoteCoin.value}`
})
const futuresSymbolValue = computed({
  get: () => tradeState.futuresSymbol?.symbol ?? null,
  set: (symbol: string | null) => {
    setFuturesSymbol(futuresMarketSymbols.value.find(item => item.symbol === symbol) ?? null)
  }
})
const futuresSymbolOptions = computed(() =>
  futuresMarketSymbols.value.map(item => ({
    label: `${item.baseCoin}/${item.quoteCoin}`,
    value: item.symbol
  }))
)
const orderTypeOptions = [
  { label: $t('mock.limitOrder'), value: 'limit' as const },
  { label: $t('user.tradeDialogOrderTypeMarket'), value: 'market' as const }
]
const orderTypeLabel = computed(() => orderType.value === 'limit' ? $t('mock.limitOrder') : $t('user.tradeDialogOrderTypeMarket'))
const marginModeLabel = computed(() => marginMode.value === 'cross' ? $t('user.tradeDialogMarginCross') : $t('user.tradeDialogMarginIsolated'))
const marginModePositionLoading = computed(() => marginModePositionState.value === 'loading')
const longActionLabel = computed(() => positionMode.value === 'open' ? $t('user.tradeDialogOpenLong') : $t('user.tradeDialogCloseLong'))
const shortActionLabel = computed(() => positionMode.value === 'open' ? $t('user.tradeDialogOpenShort') : $t('user.tradeDialogCloseShort'))
const leverageRange = computed(() => resolveFuturesLeverageRange(
  tradeState.futuresSymbol?.minLever,
  tradeState.futuresSymbol?.maxLever
))
const leverageMarks = computed(() => buildFuturesLeverageMarks(
  leverageRange.value,
  tradeState.futuresPreOrder?.maintenanceMarginTiers?.map(item => item.leverage)
))
const leverageEditable = computed(() => !!tradeState.futuresSymbol)
const pricePrecision = computed(() => tradeState.futuresSymbol?.pricePrecision)
const currentPriceDisplay = computed(() => {
  if (tradeState.futuresPreOrderLoading) {
    return '--'
  }
  return truncatePrice(tradeState.futuresPreOrder?.currentPrice) || '--'
})
const priceInputDisabled = computed(() =>
  futuresMarketSymbolsLoading.value
  || tradeState.credentialListLoading
  || tradeState.futuresPreOrderLoading
  || !tradeState.futuresSymbol
  || !tradeState.futuresPreOrder
)
const symbolRules = computed<FuturesOrderUnitRules | null>(() => {
  const symbol = tradeState.futuresSymbol
  if (
    !symbol
    || symbol.quantityPrecision === undefined
    || symbol.quantityPrecision === null
    || symbol.pricePrecision === undefined
    || symbol.pricePrecision === null
    || !symbol.minTradeNum
    || !symbol.minTradeUsdt
  ) {
    return null
  }

  return {
    minTradeAmount: symbol.minTradeNum,
    minTradeUsdt: symbol.minTradeUsdt,
    quantityPrecision: symbol.quantityPrecision,
    pricePrecision: symbol.pricePrecision
  }
})
const activeOrderUnitState = computed({
  get: () => orderType.value === 'limit' ? limitOrderUnitState.value : marketOrderUnitState.value,
  set: value => {
    if (orderType.value === 'limit') limitOrderUnitState.value = value
    else marketOrderUnitState.value = value
  }
})
const currentPrice = computed(() => truncatePrice(tradeState.futuresPreOrder?.currentPrice))
const referencePrice = computed(() => orderType.value === 'limit' ? truncatePrice(price.value) : currentPrice.value)
const maxOpenReferencePrice = computed(() =>
  orderType.value === 'limit' ? truncatePrice(price.value) : currentPrice.value
)
const positionsAvailable = computed(() => getFuturesPositionsAvailable(tradeState.futuresPreOrder?.positions ?? []))
const closeAvailabilityDisplay = computed(() => {
  const precision = symbolRules.value?.quantityPrecision
  if (precision === undefined) return { long: '', short: '', longDisplay: '--', shortDisplay: '--' }

  return {
    long: truncateValue(positionsAvailable.value.longAvailable, precision),
    short: truncateValue(positionsAvailable.value.shortAvailable, precision),
    longDisplay: formatFuturesDisplay(positionsAvailable.value.longAvailable, precision),
    shortDisplay: formatFuturesDisplay(positionsAvailable.value.shortAvailable, precision)
  }
})
const closeLiquidationPriceDisplay = computed(() => {
  const positions = tradeState.futuresPreOrder?.positions ?? []
  return {
    longDisplay: formatLiquidationPrice(positions.find(item => item.holdSide === 'long')?.liquidationPrice),
    shortDisplay: formatLiquidationPrice(positions.find(item => item.holdSide === 'short')?.liquidationPrice)
  }
})
const estimatedLiquidationPriceDisplay = computed(() => ({
  longDisplay: longLiqPrice.value?.supported
    ? formatLiquidationPrice(longLiqPrice.value.liqPrice)
    : '--',
  shortDisplay: shortLiqPrice.value?.supported
    ? formatLiquidationPrice(shortLiqPrice.value.liqPrice)
    : '--'
}))
const takeProfitStopLossDisabled = computed(() => positionMode.value === 'close')
const orderUnitInputDisabled = computed(() => !symbolRules.value || !referencePrice.value || priceInputDisabled.value)
const futuresPreOrderPollingAvailable = computed(() =>
  tradeState.mode === 'futures'
  && !tradeState.credentialListLoading
  && !futuresMarketSymbolsLoading.value
  && !tradeState.futuresPreOrderLoading
  && !!tradeState.selectedCredential?.credentialId
  && !!tradeState.futuresSymbol?.symbol
  && !!tradeState.futuresPreOrder
)
const maxOpenLoading = ref(false)
const availabilityDisplay = computed(() => {
  const rules = symbolRules.value
  if (!rules) return { longDisplay: '--', shortDisplay: '--' }
  return resolveFuturesAvailability({
    orderUnitMode: orderUnitMode.value,
    positionMode: positionMode.value,
    loading: maxOpenLoading.value,
    maxOpen: futuresMaxOpenAvailable.value,
    referencePrice: maxOpenReferencePrice.value,
    rules
  })
})
const sliderMaximum = computed(() => resolveFuturesSliderMaximum({
  availability: availabilityDisplay.value
}))
const closeSliderMaximum = computed(() => {
  const rules = symbolRules.value
  if (!rules) return null
  return resolveFuturesCloseSliderMaximum({
    orderUnitMode: orderUnitMode.value,
    orderType: orderType.value,
    currentPrice: currentPrice.value,
    inputPrice: price.value,
    quantityPrecision: rules.quantityPrecision,
    pricePrecision: rules.pricePrecision,
    makerFeeRate: tradeState.futuresPreOrder?.makerFeeRate,
    takerFeeRate: tradeState.futuresPreOrder?.takerFeeRate,
    ...positionsAvailable.value
  })
})
const statsValues = computed(() => {
  const rules = symbolRules.value
  if (!rules) {
    return {
      longSubmitQuantity: '',
      shortSubmitQuantity: '',
      longEstimateQuantity: '',
      shortEstimateQuantity: '',
      longQuantity: '--',
      shortQuantity: '--',
      longValue: '--',
      shortValue: '--',
      longCost: '--',
      shortCost: '--'
    }
  }
  return resolveFuturesStats({
    orderUnitMode: orderUnitMode.value,
    positionMode: positionMode.value,
    orderType: orderType.value,
    input: activeOrderUnitState.value[orderUnitMode.value],
    currentPrice: currentPrice.value,
    inputPrice: price.value,
    quantityPrecision: rules.quantityPrecision,
    pricePrecision: rules.pricePrecision,
    leverage: leverage.value,
    openCostUpRatio: tradeState.futuresSymbol?.openCostUpRatio,
    feeRateUpRatio: tradeState.futuresSymbol?.feeRateUpRatio,
    makerFeeRate: tradeState.futuresPreOrder?.makerFeeRate,
    takerFeeRate: tradeState.futuresPreOrder?.takerFeeRate,
    longMaxOpen: availabilityDisplay.value.long || null,
    shortMaxOpen: availabilityDisplay.value.short || null,
    ...positionsAvailable.value
  })
})
const activeUnitSuffix = computed(() => orderUnitMode.value === 'quantity' ? baseCoin.value : quoteCoin.value)
const { send: sendFuturesMaxOpen, abort: abortFuturesMaxOpen } = useRequest(api_postFuturesMaxOpenAvailable, { immediate: false, force: true })
const { send: sendLongLiqPrice, abort: abortLongLiqPrice } = useRequest(api_getFuturesLiqPrice, { immediate: false, force: true })
const { send: sendShortLiqPrice, abort: abortShortLiqPrice } = useRequest(api_getFuturesLiqPrice, { immediate: false, force: true })

function truncateValue(value: string | null | undefined, precision: number): string {
  if (!value) {
    return ''
  }

  const decimalValue = $b(value)
  if (!decimalValue.isFinite()) {
    return ''
  }

  const truncated = decimalValue.decimalPlaces(precision, 1).toFixed()
  return truncated.includes('.')
    ? truncated.replace(/0+$/, '').replace(/\.$/, '')
    : truncated
}

function truncatePrice(value: string | null | undefined): string {
  const precision = pricePrecision.value
  return precision === null || precision === undefined ? '' : truncateValue(value, precision)
}

function formatLiquidationPrice(value: string | null | undefined): string {
  if (!value) {
    return '--'
  }

  const price = $b(value)
  if (!price.isFinite() || price.lte(0)) {
    return '--'
  }

  return truncatePrice(value) || '--'
}

function sanitizePrice(value: string): string {
  return value
    .replace(/[^\d.]/g, '')
    .replace(/\.(?=.*\.)/g, '')
}

function resetPrice() {
  price.value = ''
  priceEditedByUser.value = false
}

function resetPriceFromPreOrder() {
  priceEditedByUser.value = false
  price.value = truncatePrice(tradeState.futuresPreOrder?.currentPrice)
}

function handlePriceInput(event: { value: string }) {
  priceEditedByUser.value = true
  price.value = sanitizePrice(event.value)
}

function handlePriceBlur() {
  price.value = truncatePrice(price.value)
}

function toggleMarginMode() {
  marginMode.value = marginMode.value === 'cross' ? 'isolated' : 'cross'
}

function handleMarginModeClick() {
  if (marginModePositionState.value === 'loading') return

  if (marginModePositionState.value === 'locked') {
    toast?.warning($t('user.tradeDialogMarginModePositionLocked'))
    return
  }

  const symbol = tradeState.futuresSymbol?.symbol ?? ''
  if (symbol && getFuturesMarginModeHintDismissed(symbol)) {
    toggleMarginMode()
    return
  }

  marginModePopupVisible.value = true
}

function handleMarginModeConfirm(mode: 'cross' | 'isolated', dontShowAgain: boolean) {
  marginMode.value = mode
  setFuturesMarginModeHintDismissed(tradeState.futuresSymbol?.symbol ?? '', dontShowAgain)
}

function openLeveragePopup() {
  if (leverageEditable.value) {
    leveragePopupVisible.value = true
  }
}

async function handleLeverageConfirm(nextLeverage: number): Promise<boolean> {
  const symbol = tradeState.futuresSymbol
  const credentialId = tradeState.selectedCredential?.credentialId
  if (!symbol || !credentialId) return false

  const tradePasswordToken = await requestTradePasswordToken()
  if (tradePasswordToken === undefined) return false

  const normalizedLeverage = clampFuturesLeverage(nextLeverage, leverageRange.value)
  const nextMarginMode = marginMode.value === 'cross' ? 'crossed' : 'isolated'

  try {
    await api_setFuturesLeverage({
      credentialId,
      symbol: symbol.symbol,
      productType: symbol.productType,
      marginMode: nextMarginMode,
      marginCoin: symbol.quoteCoin,
      ...(nextMarginMode === 'isolated'
        ? { longLeverage: normalizedLeverage, shortLeverage: normalizedLeverage }
        : { leverage: normalizedLeverage }),
      ...(tradePasswordToken ? { tradePasswordToken } : {})
    })
    leverage.value = normalizedLeverage
    return true
  } catch (error) {
    if (isTradePasswordTokenInvalidError(error)) clearTradePasswordToken()

    // The global Alova handler provides server error feedback.
    return false
  }
}

async function refreshFuturesMarginModePosition() {
  const requestId = ++marginModePositionRequestId
  const credentialId = tradeState.selectedCredential?.credentialId
  const symbol = tradeState.futuresSymbol
  if (
    tradeState.mode !== 'futures'
    || tradeState.credentialListLoading
    || futuresMarketSymbolsLoading.value
    || !credentialId
    || !symbol
    || symbol.baseVsTokenId === null
    || symbol.baseVsTokenId === undefined
  ) {
    marginModePositionState.value = 'editable'
    return
  }

  marginModePopupVisible.value = false
  marginModePositionState.value = 'loading'
  try {
    const positions = await api_getFuturesPositionsByToken({
      credentialId,
      vsTokenId: symbol.baseVsTokenId,
      productType: symbol.productType
    })
    if (requestId !== marginModePositionRequestId) return

    const position = positions?.[0]
    if (!position) {
      marginModePositionState.value = 'editable'
      return
    }

    marginMode.value = position.marginMode === 'crossed' ? 'cross' : 'isolated'
    marginModePositionState.value = 'locked'
  } catch {
    if (requestId === marginModePositionRequestId) {
      marginModePositionState.value = 'editable'
    }
  }
}

function stopFuturesPreOrderPolling() {
  if (futuresPreOrderPollTimer !== null) {
    clearInterval(futuresPreOrderPollTimer)
    futuresPreOrderPollTimer = null
  }
  abortCurrentFuturesPreOrderCurrentPriceRequest()
}

function startFuturesPreOrderPolling() {
  if (futuresPreOrderPollTimer !== null) return

  futuresPreOrderPollTimer = setInterval(() => {
    void refreshFuturesPreOrderCurrentPrice()
  }, TRADE_PRE_ORDER_POLL_INTERVAL_MS)
}

function getFuturesOrderAction(side: 'long' | 'short'): FuturesOrderAction {
  if (positionMode.value === 'open') {
    return side === 'long' ? 'open-long' : 'open-short'
  }
  return side === 'long' ? 'close-long' : 'close-short'
}

function getFuturesActionLiqPrice(action: FuturesOrderAction): string | null {
  const isLong = action.endsWith('long')
  if (action.startsWith('close')) {
    return tradeState.futuresPreOrder?.positions.find(item => item.holdSide === (isLong ? 'long' : 'short'))?.liquidationPrice ?? null
  }

  const result = isLong ? longLiqPrice.value : shortLiqPrice.value
  return result?.supported ? result.liqPrice : null
}

function createFuturesOrderPreview(action: FuturesOrderAction): FuturesOrderPreview | null {
  const rules = symbolRules.value
  const symbol = tradeState.futuresSymbol
  const credentialId = tradeState.selectedCredential?.credentialId
  const preOrder = tradeState.futuresPreOrder
  if (!rules || !symbol || !credentialId || !preOrder) return null

  const isLong = action.endsWith('long')
  const isOpening = action.startsWith('open')
  return resolveFuturesOrderPreview({
    symbol: symbol.symbol,
    credentialId,
    baseCoin: symbol.baseCoin,
    quoteCoin: symbol.quoteCoin,
    productType: symbol.productType,
    action,
    orderType: orderType.value,
    marginMode: marginMode.value,
    leverage: leverage.value,
    price: price.value,
    currentPrice: preOrder.currentPrice,
    quantity: isLong ? statsValues.value.longSubmitQuantity : statsValues.value.shortSubmitQuantity,
    closeAvailable: isLong ? positionsAvailable.value.longAvailable : positionsAvailable.value.shortAvailable,
    margin: isOpening ? (isLong ? statsValues.value.longCost : statsValues.value.shortCost) : '',
    liqPrice: getFuturesActionLiqPrice(action),
    takeProfit: isOpening && takeProfitStopLossEnabled.value ? takeProfit.value : '',
    stopLoss: isOpening && takeProfitStopLossEnabled.value ? stopLoss.value : '',
    pricePrecision: symbol.pricePrecision,
    quantityPrecision: rules.quantityPrecision
  })
}

function resetFuturesOrderFormFields() {
  if (orderType.value === 'limit') {
    limitOrderUnitState.value = createFuturesOrderUnitFormState()
  } else {
    marketOrderUnitState.value = createFuturesOrderUnitFormState()
  }
  takeProfitStopLossEnabled.value = false
  takeProfit.value = ''
  stopLoss.value = ''
}

function resetFuturesPositionModeFormFields() {
  limitOrderUnitState.value = createFuturesOrderUnitFormState()
  marketOrderUnitState.value = createFuturesOrderUnitFormState()
  takeProfitStopLossEnabled.value = false
  takeProfit.value = ''
  stopLoss.value = ''
  clearFuturesCalculationState()
  resetPriceFromPreOrder()
}

async function handleFuturesSubmit(side: 'long' | 'short') {
  const preview = createFuturesOrderPreview(getFuturesOrderAction(side))
  if (!preview) {
    toast?.warning($t('user.operationFailed'))
    return
  }

  const passwordStatus = await loadTradePasswordStatus()
  if (!passwordStatus) return
  futuresOrderPreview.value = preview
  futuresOrderConfirmVisible.value = true
}

function isTradePasswordTokenInvalidError(error: unknown): boolean {
  return typeof error === 'object'
    && error !== null
    && 'code' in error
    && (error as { code?: unknown }).code === 21006
}

async function placeFuturesOrder(tradePasswordToken: string | null = null, retryOnInvalidToken = true) {
  const preview = futuresOrderPreview.value
  if (!preview) return

  futuresOrderSubmitting.value = true
  try {
    await api_placeFuturesOrder({
      ...preview.request,
      ...(tradePasswordToken ? { tradePasswordToken } : {})
    })
    futuresOrderConfirmVisible.value = false
    tradePasswordVisible.value = false
    toast?.success($t('user.tradeOrderPlaceSuccess'))
    resetFuturesOrderFormFields()
    void setFuturesPreOrder()
    void futuresTabsRef.value?.refreshCurrent()
    void refreshFuturesMarginModePosition()
  } catch (error) {
    if (retryOnInvalidToken && isTradePasswordTokenInvalidError(error)) {
      clearTradePasswordToken()
      const retryToken = await requestTradePasswordToken()
      if (retryToken !== undefined) await placeFuturesOrder(retryToken, false)
      return
    }

    // The global Alova handler provides server error feedback.
  } finally {
    futuresOrderSubmitting.value = false
  }
}

async function handleConfirmFuturesOrder() {
  if (!futuresOrderPreview.value) return
  const tradePasswordToken = await requestTradePasswordToken()
  if (tradePasswordToken === undefined) return

  await placeFuturesOrder(tradePasswordToken)
}

async function requestTradePasswordToken(): Promise<string | null | undefined> {
  const passwordStatus = await loadTradePasswordStatus()
  if (!passwordStatus) return undefined
  if (!tradeState.tradePasswordSet) return null
  if (tradeState.tradePasswordStatus === 0) {
    toast?.warning($t('user.tradePasswordDisabled'))
    return undefined
  }
  if (hasValidTradePasswordToken()) return tradeState.tradePasswordToken!

  clearTradePasswordToken()
  tradePasswordVisible.value = true
  return new Promise(resolve => {
    resolveTradePasswordToken = resolve
  })
}

function settleTradePasswordToken(token: string | null | undefined) {
  resolveTradePasswordToken?.(token)
  resolveTradePasswordToken = null
}

async function handleTradePasswordConfirm(password: string) {
  tradePasswordSubmitting.value = true
  try {
    const result = await api_verifyTradePassword({ password })
    const token = typeof result === 'string' ? result : result.tradePasswordToken || result.token
    if (!token) {
      settleTradePasswordToken(undefined)
      return
    }

    const expireSeconds = typeof result === 'string' ? 300 : result.expireSeconds || result.expireInSeconds || 300
    setTradePasswordToken(token, expireSeconds)
    tradePasswordVisible.value = false
    settleTradePasswordToken(token)
  } catch {
    clearTradePasswordToken()
    settleTradePasswordToken(undefined)
  } finally {
    tradePasswordSubmitting.value = false
  }
}

function handleTradePasswordCancel() {
  if (tradePasswordSubmitting.value) return

  tradePasswordVisible.value = false
  settleTradePasswordToken(undefined)
}

function handleCancelFuturesOrder() {
  if (!futuresOrderSubmitting.value) {
    futuresOrderConfirmVisible.value = false
    futuresOrderPreview.value = null
  }
}

function handleScrollToLower() {
  futuresTabsRef.value?.loadMore()
}

function handleOpenTradeTransfer() {
  const credential = tradeState.selectedCredential
  if (!credential) {
    toast?.warning($t('user.tradeDialogSelectApiKeyFirst'))
    return
  }
  if (!canOpenTradeTransfer(credential.accountType)) {
    toast?.warning($t('user.tradeDialogTransferNotSupported'))
    return
  }
  tradeTransferPopupVisible.value = true
}

function handleOpenTradeAssetOverview() {
  if (!tradeState.selectedCredential) {
    toast?.warning($t('user.tradeDialogSelectApiKeyFirst'))
    return
  }
  tradeAssetOverviewPopupVisible.value = true
}

function handleTradeTransferSuccess() {
  refreshTradeAssets()
  void setFuturesPreOrder()
}

function clearFuturesCalculationState() {
  clearFuturesMaxOpenRequest()
  clearFuturesLiqPriceRequests()
}

function clearFuturesMaxOpenRequest() {
  if (maxOpenTimer) {
    clearTimeout(maxOpenTimer)
    maxOpenTimer = null
  }

  abortFuturesMaxOpen()
  futuresMaxOpenAvailable.value = null
  maxOpenRequestSnapshot.value = ''
  maxOpenLoading.value = false
}

function clearFuturesLiqPriceRequests() {
  if (liqPriceTimer) {
    clearTimeout(liqPriceTimer)
    liqPriceTimer = null
  }

  abortLongLiqPrice()
  abortShortLiqPrice()
  longLiqPrice.value = null
  shortLiqPrice.value = null
  longLiqPriceSnapshot.value = ''
  shortLiqPriceSnapshot.value = ''
}

function buildMaxOpenParams(): FuturesMaxOpenAvailableParams | null {
  const symbol = tradeState.futuresSymbol
  const credentialId = tradeState.selectedCredential?.credentialId
  if (
    tradeState.mode !== 'futures'
    || positionMode.value !== 'open'
    || !symbol
    || !credentialId
    || !symbolRules.value
    || !maxOpenReferencePrice.value
  ) {
    return null
  }

  const params: FuturesMaxOpenAvailableParams = {
    symbol: symbol.symbol,
    credentialId,
    productType: symbol.productType,
    marginCoin: symbol.quoteCoin,
    orderType: orderType.value,
    marginMode: marginMode.value === 'cross' ? 'crossed' : 'isolated',
    leverage: leverage.value
  }
  if (orderType.value === 'limit') {
    params.buyPrice = maxOpenReferencePrice.value
    params.sellPrice = currentPrice.value
  }
  return params
}

function scheduleFuturesMaxOpenRequest() {
  const params = buildMaxOpenParams()
  clearFuturesMaxOpenRequest()
  if (!params) return

  maxOpenTimer = setTimeout(() => {
    maxOpenTimer = null
    void requestFuturesMaxOpen(params, 'base')
  }, FUTURES_MAX_OPEN_DEBOUNCE_MS)
}

async function requestFuturesMaxOpen(params: FuturesMaxOpenAvailableParams, stage: 'base' | 'cost') {
  const snapshot = JSON.stringify(params)
  abortFuturesMaxOpen()
  maxOpenRequestSnapshot.value = snapshot
  maxOpenLoading.value = true
  try {
    const result = await sendFuturesMaxOpen(params)
    if (maxOpenRequestSnapshot.value !== snapshot) return
    futuresMaxOpenAvailable.value = result
    if (
      stage === 'base'
      && result.supported
      && positionMode.value === 'open'
      && orderUnitMode.value === 'cost'
      && (result.maxBuyOpen || result.maxSellOpen)
    ) {
      const costParams: FuturesMaxOpenAvailableParams = {
        ...params,
        buyDelegateCount: result.maxBuyOpen || undefined,
        sellDelegateCount: result.maxSellOpen || undefined
      }
      await requestFuturesMaxOpen(costParams, 'cost')
    }
  } catch {
    if (maxOpenRequestSnapshot.value === snapshot) futuresMaxOpenAvailable.value = null
  } finally {
    if (maxOpenRequestSnapshot.value === snapshot) {
      maxOpenLoading.value = false
    }
  }
}

function buildLiqPriceParams(posSide: 'long' | 'short', openAmount: string): FuturesLiqPriceParams | null {
  const symbol = tradeState.futuresSymbol
  const credentialId = tradeState.selectedCredential?.credentialId
  if (
    tradeState.mode !== 'futures'
    || positionMode.value !== 'open'
    || !symbol
    || !credentialId
    || !$b(openAmount).isFinite()
    || !$b(openAmount).gt(0)
    || (orderType.value === 'limit' && !referencePrice.value)
  ) {
    return null
  }

  return {
    symbol: symbol.symbol,
    credentialId,
    productType: symbol.productType,
    marginCoin: symbol.quoteCoin,
    posSide,
    orderType: orderType.value,
    openAmount,
    ...(orderType.value === 'limit' ? { openPrice: referencePrice.value } : {})
  }
}

async function requestLiqPrice(posSide: 'long' | 'short', params: FuturesLiqPriceParams, snapshot: string) {
  const abort = posSide === 'long' ? abortLongLiqPrice : abortShortLiqPrice
  const send = posSide === 'long' ? sendLongLiqPrice : sendShortLiqPrice
  const response = posSide === 'long' ? longLiqPrice : shortLiqPrice
  const responseSnapshot = posSide === 'long' ? longLiqPriceSnapshot : shortLiqPriceSnapshot
  abort()
  try {
    const result = await send(params)
    if (responseSnapshot.value === snapshot) response.value = result
  } catch {
    if (responseSnapshot.value === snapshot) response.value = null
  }
}

function scheduleFuturesLiqPriceRequests() {
  clearFuturesLiqPriceRequests()

  const longParams = buildLiqPriceParams('long', statsValues.value.longSubmitQuantity)
  const shortParams = buildLiqPriceParams('short', statsValues.value.shortSubmitQuantity)
  if (!longParams && !shortParams) return

  const longSnapshot = longParams ? JSON.stringify(longParams) : ''
  const shortSnapshot = shortParams ? JSON.stringify(shortParams) : ''
  longLiqPriceSnapshot.value = longSnapshot
  shortLiqPriceSnapshot.value = shortSnapshot

  liqPriceTimer = setTimeout(() => {
    liqPriceTimer = null
    if (longParams && longLiqPriceSnapshot.value === longSnapshot) {
      void requestLiqPrice('long', longParams, longSnapshot)
    }
    if (shortParams && shortLiqPriceSnapshot.value === shortSnapshot) {
      void requestLiqPrice('short', shortParams, shortSnapshot)
    }
  }, FUTURES_LIQ_PRICE_DEBOUNCE_MS)
}

async function loadFuturesMarketSymbols() {
  futuresMarketSymbolsLoading.value = true
  try {
    const items = await api_getTradeFuturesSymbols({ productType: 'USDT-FUTURES' })
    futuresMarketSymbols.value = items ?? []

    const currentItem = props.preferredVsTokenId !== null && props.preferredVsTokenId !== undefined
      ? resolveTradeVsToken(futuresMarketSymbols.value, props.preferredVsTokenId)
      : props.preferredSymbol
        ? resolveTradeSymbol(futuresMarketSymbols.value, props.preferredSymbol)
        : tradeState.futuresSymbol
    setFuturesSymbol(currentItem ?? futuresMarketSymbols.value[0] ?? null)
  } catch {
    futuresMarketSymbols.value = []
    setFuturesSymbol(null)
  } finally {
    futuresMarketSymbolsLoading.value = false
  }
}

function handleNavigateToToken() {
  const vsTokenId = tradeState.futuresSymbol?.baseVsTokenId
  if (vsTokenId !== null && vsTokenId !== undefined) {
    void props.onNavigateToToken(vsTokenId)
  }
}

const stopFuturesPreOrderWatch = watch(
  [
    () => tradeState.mode,
    () => tradeState.selectedCredential?.credentialId,
    () => tradeState.credentialListLoading,
    () => tradeState.futuresSymbol?.symbol,
    futuresMarketSymbolsLoading
  ],
  () => {
    stopFuturesPreOrderPolling()
    if (
      tradeState.mode !== 'futures'
      || tradeState.credentialListLoading
      || futuresMarketSymbolsLoading.value
      || !tradeState.selectedCredential?.credentialId
      || !tradeState.futuresSymbol?.symbol
    ) {
      clearFuturesPreOrder()
      return
    }
    setFuturesPreOrder()
  },
  { immediate: true }
)

watch(
  [
    () => tradeState.futuresSymbol?.symbol,
    () => tradeState.selectedCredential?.credentialId
  ],
  () => {
    resetPrice()
  }
)

watch(() => tradeState.futuresSymbol?.symbol, () => {
  marginMode.value = 'cross'
  leverage.value = leverageRange.value.minLever
  limitOrderUnitState.value = createFuturesOrderUnitFormState()
  marketOrderUnitState.value = createFuturesOrderUnitFormState()
  clearFuturesCalculationState()
})

watch(
  [
    () => tradeState.mode,
    () => tradeState.selectedCredential?.credentialId,
    () => tradeState.credentialListLoading,
    () => tradeState.futuresSymbol?.baseVsTokenId,
    () => tradeState.futuresSymbol?.productType,
    futuresMarketSymbolsLoading
  ],
  () => {
    void refreshFuturesMarginModePosition()
  },
  { immediate: true }
)

watch(leverageRange, range => {
  leverage.value = clampFuturesLeverage(leverage.value, range)
}, { immediate: true })

watch(positionMode, resetFuturesPositionModeFormFields)

watch(orderType, nextOrderType => {
  resetPriceFromPreOrder()
})

watch(
  [
    () => tradeState.futuresPreOrder?.currentPrice,
    pricePrecision,
    () => orderType.value,
    () => tradeState.futuresSymbol?.symbol,
    () => tradeState.futuresPreOrderLoading,
    () => tradeState.futuresPreOrderPriceRefreshTick
  ],
  (values, previousValues) => {
    const [currentPrice, precision, priceType, _symbol, loading, priceRefreshTick] = values
    const previousPriceRefreshTick = previousValues?.[5]
    if (loading || !currentPrice || precision === null || precision === undefined) {
      resetPrice()
      return
    }

    if (previousPriceRefreshTick !== undefined && priceRefreshTick !== previousPriceRefreshTick) {
      return
    }

    if (priceType === 'limit' && !priceEditedByUser.value) {
      price.value = truncateValue(currentPrice, precision)
    }
  },
  { immediate: true }
)

watch(
  [
    () => tradeState.mode,
    () => tradeState.selectedCredential?.credentialId,
    () => tradeState.futuresSymbol?.symbol,
    () => positionMode.value,
    () => orderType.value,
    () => marginMode.value,
    () => leverage.value,
    () => orderUnitMode.value,
    () => maxOpenReferencePrice.value
  ],
  scheduleFuturesMaxOpenRequest,
  { immediate: true }
)

watch(
  [
    () => tradeState.mode,
    () => tradeState.selectedCredential?.credentialId,
    () => tradeState.futuresSymbol?.symbol,
    () => positionMode.value,
    () => orderType.value,
    () => referencePrice.value,
    () => orderUnitMode.value,
    () => statsValues.value.longQuantity,
    () => statsValues.value.shortQuantity
  ],
  scheduleFuturesLiqPriceRequests,
  { immediate: true }
)

watch(futuresPreOrderPollingAvailable, pollingAvailable => {
  if (pollingAvailable) {
    startFuturesPreOrderPolling()
  } else {
    stopFuturesPreOrderPolling()
  }
}, { immediate: true })

onMounted(() => {
  void loadFuturesMarketSymbols()
})

onBeforeUnmount(() => {
  settleTradePasswordToken(undefined)
  stopFuturesPreOrderWatch()
  stopFuturesPreOrderPolling()
  clearFuturesPreOrder()
  clearFuturesCalculationState()
})
</script>

<template>
  <view class="futures-panel-root">
    <scroll-view class="futures-panel" :scroll-y="true" @scrolltolower="handleScrollToLower">
      <FuturesCredentialSelect />

      <view class="futures-panel__symbol-row mt-32rpx">
        <SelectPopup
          v-if="futuresSymbolOptions.length"
          v-model="futuresSymbolValue"
          :title="$t('mock.pair')"
          :options="futuresSymbolOptions"
          :z-index="TRADE_POPUP_SELECT_Z_INDEX"
        >
          <template #activator="{ props: popupProps }">
            <view class="futures-panel__symbol-name" v-bind="popupProps">
              <text class="text-body-2b color-text-950">
                {{ tradingPair }}
              </text>
              <SvgIcon icon="TaillessLineArrowDown1" size="24" :color="appStore.semanticColor.icon['500']" />
            </view>
          </template>
        </SelectPopup>
        <view v-else class="futures-panel__symbol-loading">
          <text class="text-body-2b color-text-500">
            {{ futuresMarketSymbolsLoading ? $t('common.loading') : $t('common.noData') }}
          </text>
        </view>
        <view class="futures-panel__symbol-actions">
          <view class="futures-panel__symbol-action" @click="handleNavigateToToken">
            <SvgIcon icon="DistributeCenterHorizontal" size="40" :color="appStore.semanticColor.icon['950']" />
          </view>
          <view class="futures-panel__symbol-action" @click="tradeMorePopupVisible = true">
            <SvgIcon icon="More1" size="40" :color="appStore.semanticColor.icon['950']" />
          </view>
        </view>
      </view>

      <view class="futures-panel__settings mt-32rpx">
        <view class="futures-panel__setting text-caption-1 color-text-950" @click="handleMarginModeClick">
          {{ marginModeLabel }}
          <wd-loading v-if="marginModePositionLoading" class="futures-panel__margin-mode-loading" size="24rpx" />
        </view>
        <view
          class="futures-panel__setting text-caption-1 color-text-950"
          :class="!leverageEditable && 'futures-panel__setting--disabled'"
          @click="openLeveragePopup"
        >
          {{ leverage }}X
        </view>
      </view>

      <FuturesPositionToggle v-model="positionMode" class="mt-16rpx" />

      <SelectPopup v-model="orderType" :title="$t('user.tradeApiOrderType')" :options="orderTypeOptions" :z-index="TRADE_POPUP_SELECT_Z_INDEX">
        <template #activator="{ props: popupProps }">
          <view class="futures-panel__select-row mt-16rpx text-caption-1 color-text-950" v-bind="popupProps">
            <text>{{ orderTypeLabel }}</text>
            <SvgIcon icon="TaillessLineArrowDown1" size="28" :color="appStore.semanticColor.icon['950']" />
          </view>
        </template>
      </SelectPopup>

      <InputDigitThousandth
        v-if="orderType === 'limit'"
        v-model="price"
        class="futures-panel__input mt-16rpx"
        :placeholder="$t('mock.price')"
        :suffix-text="quoteCoin"
        :disabled="priceInputDisabled"
        @input="handlePriceInput"
        @blur="handlePriceBlur"
      />
      <view v-else class="futures-panel__market-price mt-16rpx text-caption-1 color-text-950">
        <text class="color-text-500">
          {{ $t('user.tradeDialogMarketFill') }}
        </text>
      </view>
      <view class="futures-panel__current-price mt-16rpx text-caption-2 color-text-500">
        <text>{{ $t('user.tradeDialogConfirmCurrentPrice') }}</text>
        <text>{{ currentPriceDisplay }} {{ quoteCoin }}</text>
      </view>

      <FuturesOrderUnitField
        v-model="activeOrderUnitState"
        class="futures-panel__order-unit mt-16rpx"
        :order-unit-mode="orderUnitMode"
        :rules="symbolRules"
        :base-coin="baseCoin"
        :quote-coin="quoteCoin"
        :slider-maximum="positionMode === 'open' ? sliderMaximum : closeSliderMaximum"
        :disabled="orderUnitInputDisabled"
        @unit-click="orderUnitPopupVisible = true"
      />

      <view class="futures-panel__stats mt-16rpx text-caption-2 color-text-500">
        <view class="futures-panel__stat-row">
          <text>{{ orderUnitMode === 'quantity' ? $t('user.tradeDialogContractUnitValueLabel') : $t('user.tradeDialogContractUnitQuantityLabel') }}</text>
          <text>
            <text class="color-state-success-500">
              {{ orderUnitMode === 'quantity' ? statsValues.longValue : statsValues.longQuantity }}
            </text> / <text class="color-state-error-500">
              {{ orderUnitMode === 'quantity' ? statsValues.shortValue : statsValues.shortQuantity }}
            </text> {{ orderUnitMode === 'quantity' ? quoteCoin : baseCoin }}
          </text>
        </view>
        <view v-if="positionMode === 'open'" class="futures-panel__stat-row mt-16rpx">
          <text>{{ $t('user.tradeDialogContractUnitCostLabel') }}</text>
          <text>
            <text class="color-state-success-500">
              {{ statsValues.longCost }}
            </text> / <text class="color-state-error-500">
              {{ statsValues.shortCost }}
            </text> {{ quoteCoin }}
          </text>
        </view>
        <view class="futures-panel__stat-row mt-16rpx">
          <text>{{ $t('user.tradeDialogLiquidationPrice') }}</text>
          <text>
            <text class="color-state-success-500">
              {{ positionMode === 'open'
                ? estimatedLiquidationPriceDisplay.longDisplay
                : closeLiquidationPriceDisplay.longDisplay }}
            </text> / <text class="color-state-error-500">
              {{ positionMode === 'open'
                ? estimatedLiquidationPriceDisplay.shortDisplay
                : closeLiquidationPriceDisplay.shortDisplay }}
            </text>
          </text>
        </view>
      </view>

      <view class="mt-32rpx">
        <wd-checkbox v-model="takeProfitStopLossEnabled" type="square" :disabled="takeProfitStopLossDisabled">
          {{ $t('user.tradeDialogTpsl') }}
        </wd-checkbox>
      </view>
      <view v-if="takeProfitStopLossEnabled" class="futures-panel__tpsl-fields mt-16rpx">
        <InputDigitThousandth
          v-model="takeProfit"
          class="futures-panel__input"
          :placeholder="$t('user.tradeDialogTakeProfitTriggerPrice')"
          :suffix-text="quoteCoin"
          :disabled="takeProfitStopLossDisabled"
        />
        <InputDigitThousandth
          v-model="stopLoss"
          class="futures-panel__input mt-16rpx"
          :placeholder="$t('user.tradeDialogStopLossTriggerPrice')"
          :suffix-text="quoteCoin"
          :disabled="takeProfitStopLossDisabled"
        />
      </view>

      <view class="futures-panel__open-availability mt-32rpx text-caption-2 color-text-500">
        <view class="futures-panel__available-side">
          <text>{{ positionMode === 'open' ? $t('user.tradeDialogCanOpenLong') : $t('user.tradeDialogCanCloseLong') }}</text><text class="color-text-950">
            {{ positionMode === 'open' ? availabilityDisplay.longDisplay : closeAvailabilityDisplay.longDisplay }}
            {{ positionMode === 'open' ? activeUnitSuffix : baseCoin }}
          </text>
        </view>
        <view class="futures-panel__available-side">
          <text>{{ positionMode === 'open' ? $t('user.tradeDialogCanOpenShort') : $t('user.tradeDialogCanCloseShort') }}</text><text class="color-text-950">
            {{ positionMode === 'open' ? availabilityDisplay.shortDisplay : closeAvailabilityDisplay.shortDisplay }}
            {{ positionMode === 'open' ? activeUnitSuffix : baseCoin }}
          </text>
        </view>
      </view>

      <view class="futures-panel__actions mt-16rpx">
        <wd-button type="success" block @click="handleFuturesSubmit('long')">
          {{ longActionLabel }}
        </wd-button>
        <wd-button type="danger" block @click="handleFuturesSubmit('short')">
          {{ shortActionLabel }}
        </wd-button>
      </view>

      <SpotTabs ref="futuresTabsRef" :trade-type="2" />
    </scroll-view>
    <TradeMorePopup
      v-model="tradeMorePopupVisible"
      @transfer="handleOpenTradeTransfer"
      @asset-overview="handleOpenTradeAssetOverview"
    />
    <TradeAssetOverviewPopup
      v-model="tradeAssetOverviewPopupVisible"
      mode="futures"
      @transfer="handleOpenTradeTransfer"
    />
    <TradeTransferPopup
      v-model="tradeTransferPopupVisible"
      :credential-id="tradeState.selectedCredential?.credentialId ?? null"
      :quote-coin="quoteCoin"
      @success="handleTradeTransferSuccess"
    />
    <FuturesMarginModePopup
      v-model="marginModePopupVisible"
      :symbol="tradingPair === '--' ? '' : tradingPair"
      :margin-mode="marginMode"
      @confirm="handleMarginModeConfirm"
    />
    <FuturesLeveragePopup
      v-model="leveragePopupVisible"
      :leverage="leverage"
      :min-lever="leverageRange.minLever"
      :max-lever="leverageRange.maxLever"
      :marks="leverageMarks"
      :on-confirm="handleLeverageConfirm"
    />
    <FuturesOrderUnitPopup
      v-model="orderUnitPopupVisible"
      :mode="orderUnitMode"
      :base-coin="baseCoin"
      :quote-coin="quoteCoin"
      @confirm="orderUnitMode = $event"
    />
    <FuturesOrderConfirmPopup
      v-model="futuresOrderConfirmVisible"
      :preview="futuresOrderPreview"
      :loading="futuresOrderSubmitting"
      @confirm="handleConfirmFuturesOrder"
      @cancel="handleCancelFuturesOrder"
    />
    <TradePasswordPopup
      v-model="tradePasswordVisible"
      :loading="tradePasswordSubmitting"
      @confirm="handleTradePasswordConfirm"
      @cancel="handleTradePasswordCancel"
    />
  </view>
</template>

<style scoped lang="less">
.futures-panel-root {
  display: flex;
  flex: 1;
  min-height: 0;
}
.futures-panel {
  display: block;
  flex: 1;
  width: 100%;
  box-sizing: border-box;
  padding: 24rpx 32rpx 32rpx;
  overflow: hidden;
}
.futures-panel__select-row,
.futures-panel__input,
.futures-panel__market-price {
  height: 72rpx;
  box-sizing: border-box;
}
.futures-panel__select-row,
.futures-panel__market-price {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 16rpx;
  border: 2rpx solid var(--v-border-200);
}
.futures-panel__symbol-row,
.futures-panel__symbol-name,
.futures-panel__symbol-loading,
.futures-panel__symbol-actions,
.futures-panel__settings,
.futures-panel__stat-row,
.futures-panel__current-price,
.futures-panel__open-availability,
.futures-panel__actions {
  display: flex;
  align-items: center;
}
.futures-panel__symbol-row,
.futures-panel__stat-row,
.futures-panel__current-price,
.futures-panel__open-availability {
  justify-content: space-between;
}
.futures-panel__actions,
.futures-panel__open-availability {
  gap: 16rpx;
}
.futures-panel__symbol-name,
.futures-panel__settings {
  gap: 12rpx;
}
.futures-panel__symbol-actions {
  gap: 24rpx;
}
.futures-panel__setting {
  position: relative;
  display: flex;
  flex: 1;
  align-items: center;
  justify-content: center;
  height: 64rpx;
  background: var(--v-bg-100);
}
.futures-panel__margin-mode-loading {
  position: absolute;
  right: 16rpx;
}
.futures-panel__setting:first-child {
  flex: 2;
}
.futures-panel__setting--disabled {
  opacity: 0.5;
}
.futures-panel__input {
  --wot-input-padding: 0 16rpx;
  --wot-input-bg: var(--v-bg-dialog-000);
  --wot-input-inner-color: var(--v-text-950);
  --wot-input-inner-placeholder-color: var(--v-text-500);
  --wot-input-disabled-color: var(--v-text-500);
  --input-digit-thousandth-display-inset: 2rpx;
}
.futures-panel__order-unit :deep(.futures-order-unit-field__input) {
  height: 72rpx;
  --wot-input-padding: 0 16rpx;
  --wot-input-bg: var(--v-bg-dialog-000);
  --wot-input-inner-color: var(--v-text-950);
  --wot-input-inner-placeholder-color: var(--v-text-500);
  --wot-input-disabled-color: var(--v-text-500);
  --input-digit-thousandth-display-inset: 2rpx;
}
.futures-panel__input :deep(.wd-input) {
  box-sizing: border-box;
  height: 100%;
  border: 2rpx solid var(--v-border-200);
}
.futures-panel__order-unit :deep(.wd-input) {
  box-sizing: border-box;
  height: 100%;
  border: 2rpx solid var(--v-border-200);
}
.futures-panel__available-side {
  display: flex;
  flex: 1;
  align-items: center;
  justify-content: space-between;
  gap: 8rpx;
}
.futures-panel__actions .wd-button {
  flex: 1;
}
</style>
