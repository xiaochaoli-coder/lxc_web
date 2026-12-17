<script setup lang="ts">
import type { TradeMarketSymbolItem } from '@valulu/api/trade'
import type { SpotOrderPreview } from '../utils/spotOrder'
import { api_getTradeMarketSymbols } from '@valulu/api/trade'
import { api_verifyTradePassword } from '@valulu/api/tradeApi'
import { api_placeSpotOrder } from '@valulu/api/tradeOrder'
import InputDigitThousandth from '@/components/InputDigitThousandth'
import SelectPopup from '@/components/SelectPopup'
import SvgIcon from '@/components/SvgIcon'
import Tag from '@/components/Tag'
import { useWotToast } from '@/hooks/useWotMessage'
import { useAppStore } from '@/stores/app'
import { $b, $t } from '@/utils'
import {
  abortCurrentSpotPreOrderCurrentPriceRequest,
  clearSpotPreOrder,
  clearTradePasswordToken,
  hasValidTradePasswordToken,
  loadTradePasswordStatus,
  refreshSpotPreOrderCurrentPrice,
  refreshTradeAssets,
  setSelectedCredential,
  setSpotPreOrder,
  setSpotSymbol,
  setTradePasswordToken,
  tradeState
} from '../tradeState'
import {
  SPOT_QUANTITY_PERCENT_INPUT_FOCUS_DELAY_MS,
  TRADE_POPUP_SELECT_Z_INDEX,
  TRADE_PRE_ORDER_POLL_INTERVAL_MS,
  TRADE_SHOW_BIND_API_GUIDE
} from '../utils/config'
import { resolveTradeSymbol, resolveTradeVsToken } from '../utils/resolveTradeSymbol'
import { resolveSpotOrderPreview } from '../utils/spotOrder'
import { canOpenTradeTransfer } from '../utils/tradeTransfer'
import PercentScale from './PercentScale.vue'
import SpotOrderConfirmPopup from './SpotOrderConfirmPopup.vue'
import SpotTabs from './SpotTabs.vue'
import TradeAssetOverviewPopup from './TradeAssetOverviewPopup.vue'
import TradeMorePopup from './TradeMorePopup.vue'
import TradePasswordPopup from './TradePasswordPopup.vue'
import TradeTransferPopup from './TradeTransferPopup.vue'

type Side = 'buy' | 'sell'
type OrderType = 'limit' | 'market'
type EditedField = 'price' | 'quantity' | 'amount'
type MarketInputMode = 'quantity' | 'amount'

const props = defineProps<{
  onNavigateToToken: (vsTokenId: number) => void | Promise<void>
  preferredVsTokenId?: number | string | null
  preferredSymbol?: string | null
}>()

const TPSL_PERCENT_PRECISION = 2

const appStore = useAppStore()
const toast = useWotToast()
const spotMarketSymbols = ref<TradeMarketSymbolItem[]>([])
const spotMarketSymbolsLoading = ref(false)
const side = ref<Side>('buy')
const orderType = ref<OrderType>('limit')
const marketInputMode = ref<MarketInputMode>('quantity')
const takeProfitStopLossEnabled = ref(false)
const price = ref('')
const quantityAmount = ref('')
const quantityPercent = ref<number | undefined>()
const quantitySliderValue = ref(0)
const amount = ref('')
const takeProfit = ref('')
const stopLoss = ref('')
const takeProfitPercent = ref('')
const stopLossPercent = ref('')
const lastEdited = ref<EditedField>('quantity')
const priceEditedByUser = ref(false)
const spotOrderConfirmVisible = ref(false)
const tradeMorePopupVisible = ref(false)
const tradeAssetOverviewPopupVisible = ref(false)
const tradeTransferPopupVisible = ref(false)
const tradePasswordVisible = ref(false)
const spotOrderSubmitting = ref(false)
const spotOrderPreview = ref<SpotOrderPreview | null>(null)
const spotTabsRef = ref<InstanceType<typeof SpotTabs> | null>(null)
let spotPreOrderPollTimer: ReturnType<typeof setInterval> | null = null

const quantityAmountInput = computed({
  get: () => quantityAmount.value,
  set: value => {
    quantityAmount.value = value
  }
})

const baseCoin = computed(() => tradeState.spotSymbol?.baseCoin ?? '')
const quoteCoin = computed(() => tradeState.spotSymbol?.quoteCoin ?? '')
const tradingPair = computed(() => {
  if (!baseCoin.value || !quoteCoin.value) {
    return '--'
  }
  return `${baseCoin.value}${quoteCoin.value}`
})
const spotSymbolValue = computed({
  get: () => tradeState.spotSymbol?.symbol ?? null,
  set: (symbol: string | null) => {
    setSpotSymbol(spotMarketSymbols.value.find(item => item.symbol === symbol) ?? null)
  }
})
const spotSymbolOptions = computed(() =>
  spotMarketSymbols.value.map(item => ({
    label: `${item.baseCoin}/${item.quoteCoin}`,
    value: item.symbol
  }))
)
const symbolRules = computed(() => {
  const symbol = tradeState.spotSymbol
  const minTradeAmount = symbol?.minTradeAmount
  const minTradeUsdt = symbol?.minTradeUsdt
  const pricePrecision = symbol?.pricePrecision
  const quantityPrecision = symbol?.quantityPrecision

  if (
    minTradeAmount === null
    || minTradeAmount === undefined
    || minTradeAmount === ''
    || minTradeUsdt === null
    || minTradeUsdt === undefined
    || minTradeUsdt === ''
    || pricePrecision === null
    || pricePrecision === undefined
    || quantityPrecision === null
    || quantityPrecision === undefined
  ) {
    return null
  }

  const decimalIndex = minTradeUsdt.indexOf('.')
  return {
    minTradeAmount,
    minTradeUsdt,
    pricePrecision,
    quantityPrecision,
    usdtPrecision: decimalIndex === -1 ? 0 : minTradeUsdt.length - decimalIndex - 1
  }
})
const orderPriceTypeLabel = computed(() => orderType.value === 'limit' ? $t('mock.limitOrder') : $t('user.tradeDialogOrderTypeMarket'))
const orderPriceTypeOptions = [
  { label: $t('mock.limitOrder'), value: 'limit' as const },
  { label: $t('user.tradeDialogOrderTypeMarket'), value: 'market' as const }
]
const currentPriceDisplay = computed(() => {
  if (tradeState.spotPreOrderLoading) {
    return '--'
  }

  return truncatePrice(tradeState.spotPreOrder?.currentPrice) || '--'
})
const priceInputDisabled = computed(() =>
  tradeState.spotPreOrderLoading
  || !tradeState.spotSymbol
  || !tradeState.spotPreOrder
)
const orderInputDisabled = computed(() =>
  priceInputDisabled.value || !symbolRules.value
)
const isMarketAmountMode = computed(() =>
  orderType.value === 'market' && marketInputMode.value === 'amount'
)
const selectedCredential = computed(() =>
  tradeState.selectedCredential
)
const selectedCredentialLabel = computed(() =>
  selectedCredential.value?.label || selectedCredential.value?.apiKeyMasked || ''
)
const selectedCredentialId = computed({
  get: () => tradeState.selectedCredential?.credentialId ?? null,
  set: (credentialId: string | null) => {
    setSelectedCredential(
      tradeState.credentialList.find(item => item.credentialId === credentialId) ?? null
    )
  }
})
const credentialOptions = computed(() =>
  tradeState.credentialList.map(item => ({
    label: item.label || item.apiKeyMasked || item.credentialId,
    value: item.credentialId
  }))
)
const submitButtonType = computed(() => side.value === 'buy' ? 'success' : 'danger')
const submitButtonLabel = computed(() => side.value === 'buy'
  ? $t('user.tradeDialogBuySymbol', { symbol: baseCoin.value || '--' })
  : $t('user.tradeDialogSellSymbol', { symbol: baseCoin.value || '--' }))
const actionAmountLabel = computed(() => side.value === 'buy' ? $t('mock.maxBuy') : $t('mock.maxSell'))
const availableUnit = computed(() => side.value === 'buy' ? quoteCoin.value : baseCoin.value)
const availableDisplay = computed(() => {
  const preOrder = tradeState.spotPreOrder
  const rules = symbolRules.value
  if (!preOrder || !rules) {
    return '--'
  }

  return side.value === 'buy'
    ? truncateValue(preOrder.availableUsdt, rules.usdtPrecision) || '--'
    : truncateValue(preOrder.holdingQty, rules.quantityPrecision) || '--'
})
const tradeableUnit = computed(() => side.value === 'buy' ? baseCoin.value : quoteCoin.value)
const marketQuantityUnitLabel = computed(() => `${$t('mock.amount')}-${baseCoin.value}`)
const marketAmountUnitLabel = computed(() => `${$t('mock.total')}-${quoteCoin.value}`)
const tradeableDisplay = computed(() => {
  const preOrder = tradeState.spotPreOrder
  const rules = symbolRules.value
  if (!preOrder || !rules) {
    return '--'
  }

  const currentPrice = $b(preOrder.currentPrice)
  if (!currentPrice.isFinite() || currentPrice.lte(0)) {
    return '--'
  }

  if (side.value === 'buy') {
    const availableUsdt = $b(preOrder.availableUsdt)
    if (!availableUsdt.isFinite() || availableUsdt.lt(0)) {
      return '--'
    }

    return truncateValue(
      availableUsdt.dividedBy(currentPrice).toFixed(),
      rules.quantityPrecision
    ) || '--'
  }

  const holdingQty = $b(preOrder.holdingQty)
  if (!holdingQty.isFinite() || holdingQty.lt(0)) {
    return '--'
  }

  return truncateValue(
    holdingQty.times(currentPrice).toFixed(),
    rules.pricePrecision
  ) || '--'
})
const maxQtyForSlider = computed(() => {
  const preOrder = tradeState.spotPreOrder
  const rules = symbolRules.value
  if (!preOrder || !rules) {
    return null
  }

  if (side.value === 'sell') {
    const quantity = truncateValue(preOrder.holdingQty, rules.quantityPrecision)
    return quantity && $b(quantity).gt(0) ? quantity : null
  }

  const balance = $b(preOrder.availableUsdt)
  const currentPrice = $b(preOrder.currentPrice)
  if (!balance.isFinite() || !currentPrice.isFinite() || balance.lte(0) || currentPrice.lte(0)) {
    return null
  }

  const quantity = truncateValue(balance.dividedBy(currentPrice).toFixed(), rules.quantityPrecision)
  return quantity && $b(quantity).gt(0) ? quantity : null
})
const quantitySliderDisabled = computed(() => orderInputDisabled.value || !maxQtyForSlider.value)
const canSubmit = computed(() => !!createSpotOrderPreview())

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
  const pricePrecision = symbolRules.value?.pricePrecision
  return pricePrecision === undefined ? '' : truncateValue(value, pricePrecision)
}

function normalizeFieldOnBlur(value: string, precision: number, min: string): string {
  const decimalValue = $b(value)
  if (!decimalValue.isFinite()) {
    return ''
  }

  const minValue = $b(min)
  const normalized = minValue.isFinite() && decimalValue.lt(minValue) ? minValue : decimalValue
  return truncateValue(normalized.toFixed(), precision)
}

function resetPrice() {
  price.value = ''
  priceEditedByUser.value = false
}

function resetPriceFromPreOrder() {
  priceEditedByUser.value = false
  price.value = truncatePrice(tradeState.spotPreOrder?.currentPrice)
}

function resetQuantityFields() {
  quantityAmount.value = ''
  quantityPercent.value = undefined
  quantitySliderValue.value = 0
}

function resetSpotOrderFormFields() {
  resetQuantityFields()
  amount.value = ''
  takeProfit.value = ''
  stopLoss.value = ''
  takeProfitPercent.value = ''
  stopLossPercent.value = ''
  lastEdited.value = 'quantity'
}

function sanitizePrice(value: string): string {
  return value
    .replace(/[^\d.]/g, '')
    .replace(/\.(?=.*\.)/g, '')
}

function handlePriceInput(event: { value: string }) {
  lastEdited.value = 'price'
  priceEditedByUser.value = true
  price.value = sanitizePrice(event.value)
  syncLinkedFields()
}

function handlePriceBlur() {
  price.value = normalizePositivePriceOnBlur(price.value)
  syncLinkedFields()
}

function normalizePositivePriceOnBlur(value: string): string {
  const pricePrecision = symbolRules.value?.pricePrecision
  if (pricePrecision === undefined) {
    return ''
  }

  const normalized = truncateValue(value, pricePrecision)
  return normalized && $b(normalized).gt(0) ? normalized : ''
}

function getEffectivePrice() {
  const raw = orderType.value === 'market'
    ? tradeState.spotPreOrder?.currentPrice ?? ''
    : price.value
  const value = $b(raw)
  return value.isFinite() && value.gt(0) ? value : null
}

function getEffectiveQuantity() {
  return quantityAmount.value
}

function syncAmountFromQuantity() {
  const rules = symbolRules.value
  const effectivePrice = getEffectivePrice()
  const quantity = $b(getEffectiveQuantity())
  if (!rules || !effectivePrice || !quantity.isFinite() || quantity.lt(0)) {
    amount.value = ''
    return
  }

  amount.value = truncateValue(effectivePrice.times(quantity).toFixed(), rules.pricePrecision)
}

function syncQuantityFromAmount() {
  const rules = symbolRules.value
  const effectivePrice = getEffectivePrice()
  const tradeAmount = $b(amount.value)
  if (!rules || !effectivePrice || !tradeAmount.isFinite() || tradeAmount.lt(0)) {
    quantityAmount.value = ''
    return
  }

  quantityAmount.value = truncateValue(tradeAmount.dividedBy(effectivePrice).toFixed(), rules.quantityPrecision)
  quantityPercent.value = undefined
  quantitySliderValue.value = 0
}

function syncLinkedFields() {
  if (lastEdited.value === 'amount') {
    syncQuantityFromAmount()
  } else {
    syncAmountFromQuantity()
  }
}

function handleQuantityInput(event: { value: string }) {
  lastEdited.value = 'quantity'
  quantityAmount.value = sanitizePrice(event.value)
  quantityPercent.value = undefined
  quantitySliderValue.value = 0
  syncAmountFromQuantity()
}

function handleQuantityFocus() {
  if (quantityPercent.value !== undefined) {
    quantityPercent.value = undefined
    quantitySliderValue.value = 0
  }
}

function handleQuantityPercentDisplayClick() {
  quantityAmount.value = ''
  amount.value = ''
  quantityPercent.value = undefined
  quantitySliderValue.value = 0
}

function handleQuantityBlur() {
  const rules = symbolRules.value
  if (!rules) {
    return
  }

  quantityAmount.value = normalizeFieldOnBlur(
    quantityAmount.value,
    rules.quantityPrecision,
    rules.minTradeAmount
  )
  syncLinkedFields()
}

function handleAmountInput(event: { value: string }) {
  lastEdited.value = 'amount'
  amount.value = sanitizePrice(event.value)
  quantityPercent.value = undefined
  quantitySliderValue.value = 0
  syncQuantityFromAmount()
}

function handleAmountBlur() {
  const rules = symbolRules.value
  if (!rules) {
    return
  }

  amount.value = normalizeFieldOnBlur(amount.value, rules.pricePrecision, rules.minTradeUsdt)
  syncLinkedFields()
}

function handleTakeProfitInput(event: { value: string }) {
  takeProfit.value = sanitizePrice(event.value)
  takeProfitPercent.value = ''
}

function handleTakeProfitBlur() {
  takeProfit.value = normalizePositivePriceOnBlur(takeProfit.value)
  syncTakeProfitPercentFromPrice()
}

function handleStopLossInput(event: { value: string }) {
  stopLoss.value = sanitizePrice(event.value)
  stopLossPercent.value = ''
}

function handleStopLossBlur() {
  stopLoss.value = normalizePositivePriceOnBlur(stopLoss.value)
  syncStopLossPercentFromPrice()
}

function normalizePercentOnBlur(value: string): string {
  const normalized = truncateValue(value, TPSL_PERCENT_PRECISION)
  return normalized && $b(normalized).gte(0) ? normalized : ''
}

function handleTakeProfitPercentInput(event: { value: string }) {
  takeProfitPercent.value = sanitizePrice(event.value)
  takeProfit.value = ''
}

function handleTakeProfitPercentBlur() {
  takeProfitPercent.value = normalizePercentOnBlur(takeProfitPercent.value)
  syncTakeProfitPriceFromPercent()
}

function handleStopLossPercentInput(event: { value: string }) {
  stopLossPercent.value = sanitizePrice(event.value)
  stopLoss.value = ''
}

function handleStopLossPercentBlur() {
  stopLossPercent.value = normalizePercentOnBlur(stopLossPercent.value)
  syncStopLossPriceFromPercent()
}

function getTpslReferencePrice() {
  return getEffectivePrice()
}

function syncPercentFromTpslPrice(value: string, target: 'takeProfit' | 'stopLoss') {
  const referencePrice = getTpslReferencePrice()
  const targetPrice = $b(value)
  if (!referencePrice || !targetPrice.isFinite() || targetPrice.lte(0)) return ''
  const shouldIncrease = (side.value === 'buy') === (target === 'takeProfit')
  const difference = shouldIncrease
    ? targetPrice.minus(referencePrice)
    : referencePrice.minus(targetPrice)
  if (difference.lt(0)) return ''
  return truncateValue(
    difference.dividedBy(referencePrice).times(100).toFixed(),
    TPSL_PERCENT_PRECISION
  )
}

function syncTakeProfitPercentFromPrice() {
  takeProfitPercent.value = syncPercentFromTpslPrice(takeProfit.value, 'takeProfit')
}

function syncStopLossPercentFromPrice() {
  stopLossPercent.value = syncPercentFromTpslPrice(stopLoss.value, 'stopLoss')
}

function syncTpslPriceFromPercent(value: string, target: 'takeProfit' | 'stopLoss') {
  const referencePrice = getTpslReferencePrice()
  const percent = $b(value)
  const pricePrecision = symbolRules.value?.pricePrecision
  if (!referencePrice || !percent.isFinite() || percent.lt(0) || pricePrecision === undefined) return ''
  const shouldIncrease = (side.value === 'buy') === (target === 'takeProfit')
  const multiplier = shouldIncrease ? $b(1).plus(percent.dividedBy(100)) : $b(1).minus(percent.dividedBy(100))
  return truncateValue(referencePrice.times(multiplier).toFixed(), pricePrecision)
}

function syncTakeProfitPriceFromPercent() {
  takeProfit.value = syncTpslPriceFromPercent(takeProfitPercent.value, 'takeProfit')
}

function syncStopLossPriceFromPercent() {
  stopLoss.value = syncTpslPriceFromPercent(stopLossPercent.value, 'stopLoss')
}

function hasValidTpslDirection() {
  if (!takeProfitStopLossEnabled.value) return true
  const referencePrice = getTpslReferencePrice()
  if (!referencePrice) return false
  const takeProfitPrice = takeProfit.value ? $b(takeProfit.value) : null
  const stopLossPrice = stopLoss.value ? $b(stopLoss.value) : null
  if ((takeProfitPrice && (!takeProfitPrice.isFinite() || takeProfitPrice.lte(0))) || (stopLossPrice && (!stopLossPrice.isFinite() || stopLossPrice.lte(0)))) return false
  if (side.value === 'buy') {
    return (!takeProfitPrice || takeProfitPrice.gt(referencePrice)) && (!stopLossPrice || stopLossPrice.lt(referencePrice))
  }
  return (!takeProfitPrice || takeProfitPrice.lt(referencePrice)) && (!stopLossPrice || stopLossPrice.gt(referencePrice))
}

function createSpotOrderPreview() {
  const rules = symbolRules.value
  const symbol = tradeState.spotSymbol
  const credentialId = tradeState.selectedCredential?.credentialId
  const preOrder = tradeState.spotPreOrder
  if (!rules || !symbol || !credentialId || !preOrder || !hasValidTpslDirection()) return null
  return resolveSpotOrderPreview({
    symbol: symbol.symbol,
    credentialId,
    baseCoin: symbol.baseCoin,
    quoteCoin: symbol.quoteCoin,
    side: side.value,
    orderType: orderType.value,
    marketInputMode: marketInputMode.value,
    price: price.value,
    currentPrice: preOrder.currentPrice,
    quantity: getEffectiveQuantity(),
    amount: amount.value,
    takeProfit: takeProfitStopLossEnabled.value ? takeProfit.value : '',
    stopLoss: takeProfitStopLossEnabled.value ? stopLoss.value : '',
    rules
  })
}

async function handleSubmit() {
  const preview = createSpotOrderPreview()
  if (!preview) {
    toast?.warning($t('user.operationFailed'))
    return
  }
  const passwordStatus = await loadTradePasswordStatus()
  if (!passwordStatus) return
  spotOrderPreview.value = preview
  spotOrderConfirmVisible.value = true
}

function isTradePasswordTokenInvalidError(error: unknown): boolean {
  return typeof error === 'object'
    && error !== null
    && 'code' in error
    && (error as { code?: unknown }).code === 21006
}

async function placeSpotOrder() {
  const preview = spotOrderPreview.value
  if (!preview) return
  const usedTradePasswordToken = tradeState.tradePasswordSet && hasValidTradePasswordToken()
  spotOrderSubmitting.value = true
  try {
    await api_placeSpotOrder({
      ...preview.request,
      ...(usedTradePasswordToken ? { tradePasswordToken: tradeState.tradePasswordToken! } : {})
    })
    spotOrderConfirmVisible.value = false
    tradePasswordVisible.value = false
    toast?.success($t('user.tradeOrderPlaceSuccess'))
    resetSpotOrderFormFields()
    void setSpotPreOrder()
    void spotTabsRef.value?.refreshCurrent()
  } catch (error) {
    if (isTradePasswordTokenInvalidError(error)) {
      clearTradePasswordToken()
      tradePasswordVisible.value = true
      return
    }

    // The global Alova handler provides server error feedback.
  } finally {
    spotOrderSubmitting.value = false
  }
}

function handleConfirmSpotOrder() {
  if (!spotOrderPreview.value) return
  if (!tradeState.tradePasswordSet) {
    void placeSpotOrder()
    return
  }
  if (tradeState.tradePasswordStatus === 0) {
    toast?.warning($t('user.tradePasswordDisabled'))
    return
  }
  if (hasValidTradePasswordToken()) {
    void placeSpotOrder()
    return
  }
  clearTradePasswordToken()
  tradePasswordVisible.value = true
}

async function handleTradePasswordConfirm(password: string) {
  spotOrderSubmitting.value = true
  try {
    const result = await api_verifyTradePassword({ password })
    const token = typeof result === 'string' ? result : result.tradePasswordToken || result.token
    if (!token) return
    const expireSeconds = typeof result === 'string' ? 300 : result.expireSeconds || result.expireInSeconds || 300
    setTradePasswordToken(token, expireSeconds)
    tradePasswordVisible.value = false
    await placeSpotOrder()
  } catch {
    clearTradePasswordToken()
  } finally {
    spotOrderSubmitting.value = false
  }
}

function handleCancelSpotOrder() {
  if (!spotOrderSubmitting.value) {
    spotOrderConfirmVisible.value = false
    spotOrderPreview.value = null
  }
}

function handleScrollToLower() {
  spotTabsRef.value?.loadMore()
}

function updateQuantityAmountFromPercent() {
  const maxQuantity = maxQtyForSlider.value
  const rules = symbolRules.value
  if (quantityPercent.value === undefined || !maxQuantity || !rules) {
    return false
  }

  quantityAmount.value = truncateValue(
    $b(maxQuantity).times(quantityPercent.value).dividedBy(100).toFixed(),
    rules.quantityPrecision
  )
  return true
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
  void setSpotPreOrder()
}

function handleQuantitySliderChange(value: number) {
  if (quantitySliderDisabled.value) {
    return
  }

  const percent = Number(value)
  if (!Number.isFinite(percent) || percent < 0 || percent > 100) {
    return
  }

  quantitySliderValue.value = percent
  quantityPercent.value = percent
  if (!updateQuantityAmountFromPercent()) {
    return
  }
  lastEdited.value = 'quantity'
  syncAmountFromQuantity()
}

watch(
  [maxQtyForSlider, () => symbolRules.value?.quantityPrecision],
  () => {
    if (quantityPercent.value !== undefined && updateQuantityAmountFromPercent()) {
      syncAmountFromQuantity()
    }
  }
)

function handleMarketInputModeChange(next: MarketInputMode) {
  if (marketInputMode.value === next) {
    return
  }

  marketInputMode.value = next
  if (next === 'quantity') {
    lastEdited.value = 'amount'
    syncQuantityFromAmount()
    return
  }

  lastEdited.value = 'quantity'
  syncAmountFromQuantity()
}

function toggleMarketInputMode() {
  handleMarketInputModeChange(marketInputMode.value === 'quantity' ? 'amount' : 'quantity')
}

function handleSideSelect(next: Side) {
  if (side.value === next) {
    return
  }

  side.value = next
  resetSpotOrderFormFields()
}

const spotPreOrderPollingAvailable = computed(() =>
  tradeState.mode === 'spot'
  && !tradeState.credentialListLoading
  && !spotMarketSymbolsLoading.value
  && !tradeState.spotPreOrderLoading
  && !!tradeState.selectedCredential?.credentialId
  && !!tradeState.spotSymbol?.symbol
  && !!tradeState.spotPreOrder
)
const router = useRouter()

function stopSpotPreOrderPolling() {
  if (spotPreOrderPollTimer !== null) {
    clearInterval(spotPreOrderPollTimer)
    spotPreOrderPollTimer = null
  }
  abortCurrentSpotPreOrderCurrentPriceRequest()
}

function startSpotPreOrderPolling() {
  if (spotPreOrderPollTimer !== null) {
    return
  }

  spotPreOrderPollTimer = setInterval(() => {
    void refreshSpotPreOrderCurrentPrice()
  }, TRADE_PRE_ORDER_POLL_INTERVAL_MS)
}

function handleBindApi() {
  router.push({ path: '/pages/tradeAPI/bind' })
}

function handleNavigateToToken() {
  const vsTokenId = tradeState.spotSymbol?.baseVsTokenId
  if (vsTokenId !== null && vsTokenId !== undefined) {
    void props.onNavigateToToken(vsTokenId)
  }
}

async function loadSpotMarketSymbols() {
  spotMarketSymbolsLoading.value = true
  try {
    const items = await api_getTradeMarketSymbols()
    spotMarketSymbols.value = items ?? []

    const currentItem = props.preferredVsTokenId !== null && props.preferredVsTokenId !== undefined
      ? resolveTradeVsToken(spotMarketSymbols.value, props.preferredVsTokenId)
      : props.preferredSymbol
        ? resolveTradeSymbol(spotMarketSymbols.value, props.preferredSymbol)
        : tradeState.spotSymbol
    setSpotSymbol(currentItem ?? spotMarketSymbols.value[0] ?? null)
  } catch {
    spotMarketSymbols.value = []
    setSpotSymbol(null)
  } finally {
    spotMarketSymbolsLoading.value = false
  }
}

const stopSpotPreOrderWatch = watch(
  [
    () => tradeState.mode,
    () => tradeState.selectedCredential?.credentialId,
    () => tradeState.credentialListLoading,
    () => tradeState.spotSymbol?.symbol,
    spotMarketSymbolsLoading
  ],
  () => {
    stopSpotPreOrderPolling()
    if (
      tradeState.mode !== 'spot'
      || tradeState.credentialListLoading
      || spotMarketSymbolsLoading.value
      || !tradeState.selectedCredential?.credentialId
      || !tradeState.spotSymbol?.symbol
    ) {
      clearSpotPreOrder()
      return
    }
    setSpotPreOrder()
  },
  { immediate: true }
)

watch(
  [
    () => tradeState.spotSymbol?.symbol,
    () => tradeState.selectedCredential?.credentialId
  ],
  () => {
    resetPrice()
    resetSpotOrderFormFields()
  }
)

watch(side, resetPriceFromPreOrder)

watch(orderType, () => {
  marketInputMode.value = 'quantity'
  resetSpotOrderFormFields()
  resetPriceFromPreOrder()
})

watch(takeProfitStopLossEnabled, enabled => {
  if (!enabled) {
    takeProfit.value = ''
    stopLoss.value = ''
    takeProfitPercent.value = ''
    stopLossPercent.value = ''
  }
})

watch(
  [
    () => tradeState.spotPreOrder?.currentPrice,
    () => tradeState.spotSymbol?.pricePrecision,
    () => orderType.value,
    () => tradeState.spotSymbol?.symbol,
    () => tradeState.spotPreOrderLoading,
    () => tradeState.spotPreOrderPriceRefreshTick
  ],
  (values, previousValues) => {
    const [currentPrice, pricePrecision, priceType, _symbol, loading, priceRefreshTick] = values
    const previousPriceRefreshTick = previousValues?.[5]
    if (loading || !currentPrice || pricePrecision === null || pricePrecision === undefined) {
      resetPrice()
      return
    }

    if (previousPriceRefreshTick !== undefined && priceRefreshTick !== previousPriceRefreshTick) {
      return
    }

    if (priceType === 'limit' && !priceEditedByUser.value) {
      price.value = truncatePrice(currentPrice)
      syncLinkedFields()
    }
  },
  { immediate: true }
)

watch(spotPreOrderPollingAvailable, pollingAvailable => {
  if (pollingAvailable) {
    startSpotPreOrderPolling()
  } else {
    stopSpotPreOrderPolling()
  }
}, { immediate: true })

onMounted(() => {
  void loadSpotMarketSymbols()
})

onBeforeUnmount(() => {
  stopSpotPreOrderWatch()
  stopSpotPreOrderPolling()
  clearSpotPreOrder()
})
</script>

<template>
  <view class="spot-panel-root">
    <scroll-view class="spot-panel" :scroll-y="true" @scrolltolower="handleScrollToLower">
      <view v-if="tradeState.credentialListLoading" class="spot-panel__select-row text-caption-1 color-text-500">
        <text>{{ $t('common.loading') }}</text>
      </view>
      <SelectPopup
        v-else-if="tradeState.credentialList.length"
        v-model="selectedCredentialId"
        :title="$t('user.tradeDialogTradeAccount')"
        :options="credentialOptions"
        :z-index="TRADE_POPUP_SELECT_Z_INDEX"
      >
        <template #activator="{ props: popupProps }">
          <view class="spot-panel__select-row text-caption-1 color-text-950" v-bind="popupProps">
            <text class="color-text-500">
              {{ selectedCredentialLabel }}
            </text>
            <SvgIcon icon="TaillessLineArrowDown1" size="28" :color="appStore.semanticColor.icon['950']" />
          </view>
        </template>
      </SelectPopup>
      <wd-button v-else-if="TRADE_SHOW_BIND_API_GUIDE" class="spot-panel__bind-api" block type="primary" @click="handleBindApi">
        {{ $t('user.tradeApiEmptyBindApiKey') }}
      </wd-button>
      <view v-else class="spot-panel__select-row text-caption-1 color-text-950">
        <text class="color-text-500">
          {{ $t('user.tradeApiApiPlaceholder') }}
        </text>
        <SvgIcon icon="TaillessLineArrowDown1" size="28" :color="appStore.semanticColor.icon['950']" />
      </view>

      <view class="flex flex-items-center flex-justify-between min-h-56rpx mt-32rpx">
        <SelectPopup
          v-if="spotSymbolOptions.length"
          v-model="spotSymbolValue"
          :title="$t('mock.pair')"
          :options="spotSymbolOptions"
          :z-index="TRADE_POPUP_SELECT_Z_INDEX"
        >
          <template #activator="{ props: popupProps }">
            <view class="flex flex-items-center gap-12rpx" v-bind="popupProps">
              <text class="text-body-2b color-text-950">
                {{ tradingPair }}
              </text>
              <SvgIcon icon="TaillessLineArrowDown1" size="24" :color="appStore.semanticColor.icon['500']" />
            </view>
          </template>
        </SelectPopup>
        <view v-else class="flex flex-items-center gap-12rpx">
          <text class="text-body-2b color-text-500">
            {{ spotMarketSymbolsLoading ? $t('common.loading') : $t('common.noData') }}
          </text>
        </view>
        <view class="flex flex-items-center gap-24rpx">
          <view class="flex flex-items-center" @click="handleNavigateToToken">
            <SvgIcon icon="DistributeCenterHorizontal" size="40" :color="appStore.semanticColor.icon['950']" />
          </view>
          <view class="flex flex-items-center" @click="tradeMorePopupVisible = true">
            <SvgIcon icon="More1" size="40" :color="appStore.semanticColor.icon['950']" />
          </view>
        </view>
      </view>

      <view class="spot-panel__direction-toggle mt-32rpx">
        <view class="spot-panel__direction-slider" :class="side === 'sell' && 'is-sell'" />
        <view
          class="spot-panel__direction-option text-body-3"
          :class="side === 'buy' ? 'color-text-static-0' : 'color-text-500'"
          @click="handleSideSelect('buy')"
        >
          {{ $t('user.tradeApiOpBuy') }}
        </view>
        <view
          class="spot-panel__direction-option text-body-3"
          :class="side === 'sell' ? 'color-text-static-0' : 'color-text-500'"
          @click="handleSideSelect('sell')"
        >
          {{ $t('user.tradeApiOpSell') }}
        </view>
      </view>

      <SelectPopup
        v-model="orderType"
        :title="$t('user.tradeApiOrderType')"
        :options="orderPriceTypeOptions"
        :z-index="TRADE_POPUP_SELECT_Z_INDEX"
      >
        <template #activator="{ props: popupProps }">
          <view class="spot-panel__select-row mt-16rpx text-caption-1 color-text-950" v-bind="popupProps">
            <text>{{ orderPriceTypeLabel }}</text>
            <SvgIcon icon="TaillessLineArrowDown1" size="28" :color="appStore.semanticColor.icon['950']" />
          </view>
        </template>
      </SelectPopup>

      <InputDigitThousandth
        v-if="orderType === 'limit'"
        v-model="price"
        class="spot-panel__price-input mt-16rpx"
        :suffix-text="quoteCoin"
        :disabled="priceInputDisabled"
        :placeholder="$t('mock.price')"
        @input="handlePriceInput"
        @blur="handlePriceBlur"
      />
      <view v-else class="spot-panel__field spot-panel__market-price mt-16rpx text-caption-1 color-text-950">
        <text class="color-text-500">
          {{ $t('user.tradeDialogMarketFill') }}
        </text>
      </view>
      <view class="flex flex-items-center flex-justify-between mt-16rpx text-caption-2 color-text-500">
        <text>{{ $t('user.tradeDialogConfirmCurrentPrice') }}</text>
        <text>{{ currentPriceDisplay }} {{ quoteCoin }}</text>
      </view>

      <InputDigitThousandth
        v-if="orderType === 'limit' || !isMarketAmountMode"
        v-model="quantityAmountInput"
        class="spot-panel__numeric-input mt-16rpx"
        :suffix-clickable="orderType === 'market'"
        :display-value="`${quantityPercent ?? 0}%`"
        :display-active="quantityPercent !== undefined"
        :display-focus-delay="SPOT_QUANTITY_PERCENT_INPUT_FOCUS_DELAY_MS"
        :disabled="orderInputDisabled"
        :placeholder="$t('mock.amount')"
        @input="handleQuantityInput"
        @focus="handleQuantityFocus"
        @blur="handleQuantityBlur"
        @display-click="handleQuantityPercentDisplayClick"
        @suffix-click="toggleMarketInputMode"
      >
        <template #suffix>
          <Tag v-if="orderType === 'market'" class="spot-panel__market-unit-tag">
            {{ marketQuantityUnitLabel }}
          </Tag>
          <text v-else>
            {{ baseCoin }}
          </text>
        </template>
      </InputDigitThousandth>

      <PercentScale
        v-if="orderType === 'limit'"
        v-model="quantitySliderValue"
        class="mt-16rpx"
        :disabled="quantitySliderDisabled"
        @update:model-value="handleQuantitySliderChange"
      />

      <InputDigitThousandth
        v-if="orderType === 'limit' || isMarketAmountMode"
        v-model="amount"
        class="spot-panel__numeric-input mt-16rpx"
        :suffix-clickable="orderType === 'market'"
        :disabled="orderInputDisabled"
        :placeholder="$t('mock.total')"
        @input="handleAmountInput"
        @blur="handleAmountBlur"
        @suffix-click="toggleMarketInputMode"
      >
        <template #suffix>
          <Tag v-if="orderType === 'market'" class="spot-panel__market-unit-tag">
            {{ marketAmountUnitLabel }}
          </Tag>
          <text v-else>
            {{ quoteCoin }}
          </text>
        </template>
      </InputDigitThousandth>

      <PercentScale
        v-if="orderType === 'market'"
        v-model="quantitySliderValue"
        class="mt-16rpx"
        :disabled="quantitySliderDisabled"
        @update:model-value="handleQuantitySliderChange"
      />
      <view class="flex flex-items-center flex-justify-between mt-16rpx text-caption-2 color-text-500">
        <text>{{ $t('mock.available') }}</text>
        <text>{{ availableDisplay }} {{ availableUnit }}</text>
      </view>

      <view class="flex flex-items-center gap-8rpx mt-32rpx text-caption-1 color-text-950">
        <wd-checkbox v-model="takeProfitStopLossEnabled" type="square">
          {{ $t('user.tradeDialogTpsl') }}
        </wd-checkbox>
      </view>
      <view v-if="takeProfitStopLossEnabled" class="spot-panel__tpsl-fields">
        <InputDigitThousandth
          v-model="takeProfit"
          class="spot-panel__tpsl-input"
          :suffix-text="quoteCoin"
          :disabled="orderInputDisabled"
          :placeholder="$t('user.tradeDialogTakeProfitTriggerPrice')"
          @input="handleTakeProfitInput"
          @blur="handleTakeProfitBlur"
        />
        <InputDigitThousandth
          v-model="takeProfitPercent"
          class="spot-panel__tpsl-percent-input"
          suffix-text="%"
          :disabled="orderInputDisabled"
          @input="handleTakeProfitPercentInput"
          @blur="handleTakeProfitPercentBlur"
        />
        <InputDigitThousandth
          v-model="stopLoss"
          class="spot-panel__tpsl-input"
          :suffix-text="quoteCoin"
          :disabled="orderInputDisabled"
          :placeholder="$t('user.tradeDialogStopLossTriggerPrice')"
          @input="handleStopLossInput"
          @blur="handleStopLossBlur"
        />
        <InputDigitThousandth
          v-model="stopLossPercent"
          class="spot-panel__tpsl-percent-input"
          suffix-text="%"
          :disabled="orderInputDisabled"
          @input="handleStopLossPercentInput"
          @blur="handleStopLossPercentBlur"
        />
      </view>

      <view class="flex flex-items-center flex-justify-between mt-32rpx text-caption-2 color-text-500">
        <text>{{ actionAmountLabel }}</text>
        <text>{{ tradeableDisplay }} {{ tradeableUnit }}</text>
      </view>
      <wd-button
        class="spot-panel__submit w-full mt-16rpx"
        :type="submitButtonType"
        :disabled="!canSubmit || spotOrderSubmitting"
        :loading="spotOrderSubmitting"
        block
        @click="handleSubmit"
      >
        {{ submitButtonLabel }}
      </wd-button>

      <SpotTabs ref="spotTabsRef" :symbols="spotMarketSymbols" />
    </scroll-view>
    <TradeMorePopup
      v-model="tradeMorePopupVisible"
      @transfer="handleOpenTradeTransfer"
      @asset-overview="handleOpenTradeAssetOverview"
    />
    <TradeAssetOverviewPopup
      v-model="tradeAssetOverviewPopupVisible"
      mode="spot"
      @transfer="handleOpenTradeTransfer"
    />
    <TradeTransferPopup
      v-model="tradeTransferPopupVisible"
      :credential-id="tradeState.selectedCredential?.credentialId ?? null"
      :quote-coin="quoteCoin"
      @success="handleTradeTransferSuccess"
    />
    <SpotOrderConfirmPopup
      v-model="spotOrderConfirmVisible"
      :preview="spotOrderPreview"
      :loading="spotOrderSubmitting"
      @confirm="handleConfirmSpotOrder"
      @cancel="handleCancelSpotOrder"
    />
    <TradePasswordPopup
      v-model="tradePasswordVisible"
      :loading="spotOrderSubmitting"
      @confirm="handleTradePasswordConfirm"
      @cancel="tradePasswordVisible = false"
    />
  </view>
</template>

<style scoped lang="less">
.spot-panel-root {
  display: flex;
  flex: 1;
  min-height: 0;
}

.spot-panel {
  flex: 1;
  box-sizing: border-box;
  padding: 24rpx 32rpx 32rpx;
  overflow: hidden;

  &__select-row,
  &__field {
    display: flex;
    align-items: center;
    justify-content: space-between;
    height: 72rpx;
    box-sizing: border-box;
    padding: 0 16rpx;
    border: 2rpx solid var(--v-border-200);
  }

  &__bind-api {
    height: 72rpx;
  }

  &__price-input,
  &__numeric-input,
  &__tpsl-input,
  &__tpsl-percent-input {
    height: 72rpx;
    --wot-input-padding: 0 16rpx;
    --wot-input-bg: var(--v-bg-dialog-000);
    --wot-input-inner-color: var(--v-text-950);
    --wot-input-inner-placeholder-color: var(--v-text-500);
    --wot-input-disabled-color: var(--v-text-500);
    --input-digit-thousandth-display-inset: 2rpx;

    :deep(.wd-input) {
      height: 100%;
      box-sizing: border-box;
      border: 2rpx solid var(--v-border-200);
    }
  }

  &__market-price {
    height: 72rpx;
    box-sizing: border-box;
    padding: 0 16rpx;
    background: var(--v-bg-000);
    border: 2rpx solid var(--v-border-200);
  }

  &__direction-toggle {
    position: relative;
    display: flex;
    height: 72rpx;
    box-sizing: border-box;
    padding: 4rpx;
    overflow: hidden;
    background: var(--v-bg-150);
  }

  &__direction-slider {
    position: absolute;
    top: 4rpx;
    left: 4rpx;
    z-index: 0;
    width: calc(50% - 4rpx);
    height: 64rpx;
    background: var(--v-state-success-500);
    pointer-events: none;
    transition:
      transform 300ms ease,
      background-color 300ms ease;

    &.is-sell {
      background: var(--v-state-error-500);
      transform: translateX(100%);
    }
  }

  &__direction-option {
    position: relative;
    z-index: 1;
    display: flex;
    flex: 1;
    align-items: center;
    justify-content: center;
    height: 64rpx;
    transition: color 300ms ease;
  }

  &__tpsl-fields {
    display: grid;
    grid-template-columns: minmax(0, 1fr) 224rpx;
    gap: 16rpx;
    margin-top: 16rpx;
  }

  &__market-unit-tag {
    cursor: pointer;
  }
}
</style>
