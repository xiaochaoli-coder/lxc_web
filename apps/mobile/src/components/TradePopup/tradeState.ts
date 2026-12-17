import type { TradeFuturesSymbolItem, TradeMarketSymbolItem } from '@valulu/api/trade'
import type { TradeApiOverviewResult } from '@valulu/api/tradeApi'
import type { FuturesPreOrderResult, SpotPreOrderResult } from '@valulu/api/tradeOrder'
import type { TradeCredentialOption } from './types'
import {
  api_getTradeApiList,
  api_getTradeApiOverview,
  api_getTradeApiSecurityStatus
} from '@valulu/api/tradeApi'
import { api_getFuturesPreOrder, api_getSpotPreOrder } from '@valulu/api/tradeOrder'
import { useRequest } from 'alova/client'

export type TradeMode = 'spot' | 'futures'

export const tradeState = reactive({
  mode: 'spot' as TradeMode,
  credentialList: [] as TradeCredentialOption[],
  credentialListLoading: false,
  selectedCredential: null as TradeCredentialOption | null,
  spotSymbol: null as TradeMarketSymbolItem | null,
  spotPreOrder: null as SpotPreOrderResult | null,
  spotPreOrderLoading: false,
  spotPreOrderPriceRefreshTick: 0,

  futuresSymbol: null as TradeFuturesSymbolItem | null,
  futuresPreOrder: null as FuturesPreOrderResult | null,
  futuresPreOrderLoading: false,
  futuresPreOrderPriceRefreshTick: 0,

  assetOverview: null as TradeApiOverviewResult | null,
  assetOverviewLoading: false,
  assetRefreshTick: 0,

  tradePasswordToken: null as string | null,
  tradePasswordExpiresAt: null as number | null,
  tradePasswordStatusLoaded: false,
  tradePasswordSet: false,
  tradePasswordStatus: null as number | null
})

const {
  loading: spotPreOrderLoading,
  send: sendSpotPreOrder,
  abort: abortSpotPreOrder
} = useRequest(api_getSpotPreOrder, {
  immediate: false,
  force: true
})
  .onSuccess(({ data }) => {
    tradeState.spotPreOrder = data ?? null
  })
  .onError(() => {
    tradeState.spotPreOrder = null
  })

watch(spotPreOrderLoading, loading => {
  tradeState.spotPreOrderLoading = loading
}, { immediate: true })

const {
  send: sendSpotPreOrderCurrentPrice,
  abort: abortSpotPreOrderCurrentPrice
} = useRequest(api_getSpotPreOrder, {
  immediate: false,
  force: true
})

const {
  loading: futuresPreOrderLoading,
  send: sendFuturesPreOrder,
  abort: abortFuturesPreOrder
} = useRequest(api_getFuturesPreOrder, {
  immediate: false,
  force: true
})
  .onSuccess(({ data }) => {
    tradeState.futuresPreOrder = data ?? null
  })
  .onError(() => {
    tradeState.futuresPreOrder = null
  })

watch(futuresPreOrderLoading, loading => {
  tradeState.futuresPreOrderLoading = loading
}, { immediate: true })

const {
  send: sendFuturesPreOrderCurrentPrice,
  abort: abortFuturesPreOrderCurrentPrice
} = useRequest(api_getFuturesPreOrder, {
  immediate: false,
  force: true
})

const {
  loading: assetOverviewLoading,
  send: sendAssetOverview,
  abort: abortAssetOverview
} = useRequest(api_getTradeApiOverview, {
  immediate: false,
  force: true
})

let assetOverviewRequestSnapshot = ''

watch(assetOverviewLoading, loading => {
  tradeState.assetOverviewLoading = loading
}, { immediate: true })

export function setMode(mode: TradeMode) {
  tradeState.mode = mode
  if (mode !== 'spot') {
    abortCurrentSpotPreOrderCurrentPriceRequest()
  }
  if (mode !== 'futures') {
    clearFuturesPreOrder()
  }
}

export function setSelectedCredential(credential: TradeCredentialOption | null) {
  tradeState.selectedCredential = credential
  abortCurrentSpotPreOrderCurrentPriceRequest()
  clearFuturesPreOrder()
  clearAssetOverview()
}

export function setSpotSymbol(symbol: TradeMarketSymbolItem | null) {
  tradeState.spotSymbol = symbol
  abortCurrentSpotPreOrderCurrentPriceRequest()
}

export function clearSpotPreOrder() {
  abortCurrentSpotPreOrderRequest()
  abortCurrentSpotPreOrderCurrentPriceRequest()
  tradeState.spotPreOrder = null
  tradeState.spotPreOrderLoading = false
  tradeState.spotPreOrderPriceRefreshTick = 0
}

export function abortCurrentSpotPreOrderRequest() {
  abortSpotPreOrder()
}

export function abortCurrentSpotPreOrderCurrentPriceRequest() {
  abortSpotPreOrderCurrentPrice()
}

export function setSpotPreOrder() {
  const { mode, spotSymbol, selectedCredential } = tradeState
  const symbol = spotSymbol?.symbol
  const credentialId = selectedCredential?.credentialId

  if (mode !== 'spot' || !symbol || !credentialId) {
    clearSpotPreOrder()
    return
  }

  abortCurrentSpotPreOrderRequest()
  abortCurrentSpotPreOrderCurrentPriceRequest()
  void sendSpotPreOrder({ symbol, credentialId }).catch(() => {})
}

export async function refreshSpotPreOrderCurrentPrice() {
  const { mode, spotSymbol, selectedCredential, spotPreOrder } = tradeState
  const symbol = spotSymbol?.symbol
  const credentialId = selectedCredential?.credentialId

  if (mode !== 'spot' || !symbol || !credentialId || !spotPreOrder) {
    return
  }

  abortCurrentSpotPreOrderCurrentPriceRequest()
  try {
    const response = await sendSpotPreOrderCurrentPrice({ symbol, credentialId })
    if (
      tradeState.mode !== 'spot'
      || tradeState.spotSymbol?.symbol !== symbol
      || tradeState.selectedCredential?.credentialId !== credentialId
      || !tradeState.spotPreOrder
    ) {
      return
    }

    tradeState.spotPreOrder = {
      ...tradeState.spotPreOrder,
      currentPrice: response.currentPrice
    }
    tradeState.spotPreOrderPriceRefreshTick += 1
  } catch {}
}

export function setFuturesSymbol(symbol: TradeFuturesSymbolItem | null) {
  tradeState.futuresSymbol = symbol
  clearFuturesPreOrder()
}

export function clearFuturesPreOrder() {
  abortCurrentFuturesPreOrderRequest()
  abortCurrentFuturesPreOrderCurrentPriceRequest()
  tradeState.futuresPreOrder = null
  tradeState.futuresPreOrderLoading = false
  tradeState.futuresPreOrderPriceRefreshTick = 0
}

export function abortCurrentFuturesPreOrderRequest() {
  abortFuturesPreOrder()
}

export function abortCurrentFuturesPreOrderCurrentPriceRequest() {
  abortFuturesPreOrderCurrentPrice()
}

export function setFuturesPreOrder() {
  const { mode, futuresSymbol, selectedCredential } = tradeState
  const symbol = futuresSymbol?.symbol
  const credentialId = selectedCredential?.credentialId

  if (mode !== 'futures' || !symbol || !credentialId || !futuresSymbol) {
    clearFuturesPreOrder()
    return
  }

  abortCurrentFuturesPreOrderRequest()
  abortCurrentFuturesPreOrderCurrentPriceRequest()
  void sendFuturesPreOrder({
    symbol,
    credentialId,
    productType: futuresSymbol.productType,
    marginCoin: futuresSymbol.quoteCoin
  }).catch(() => {})
}

export async function refreshFuturesPreOrderCurrentPrice() {
  const { mode, futuresSymbol, selectedCredential, futuresPreOrder } = tradeState
  const symbol = futuresSymbol?.symbol
  const credentialId = selectedCredential?.credentialId
  if (mode !== 'futures' || !symbol || !credentialId || !futuresSymbol || !futuresPreOrder) return

  const productType = futuresSymbol.productType
  const marginCoin = futuresSymbol.quoteCoin
  abortCurrentFuturesPreOrderCurrentPriceRequest()
  try {
    const response = await sendFuturesPreOrderCurrentPrice({
      symbol,
      credentialId,
      productType,
      marginCoin
    })
    if (
      tradeState.mode !== 'futures'
      || tradeState.futuresSymbol?.symbol !== symbol
      || tradeState.selectedCredential?.credentialId !== credentialId
      || !tradeState.futuresPreOrder
    ) {
      return
    }

    tradeState.futuresPreOrder = {
      ...tradeState.futuresPreOrder,
      currentPrice: response.currentPrice
    }
    tradeState.futuresPreOrderPriceRefreshTick += 1
  } catch {}
}

export function setAssetOverview(assetOverview: TradeApiOverviewResult | null) {
  tradeState.assetOverview = assetOverview
}

export function setAssetOverviewLoading(loading: boolean) {
  tradeState.assetOverviewLoading = loading
}

export function clearAssetOverview() {
  abortCurrentAssetOverviewRequest()
  tradeState.assetOverview = null
  tradeState.assetOverviewLoading = false
}

export function refreshTradeAssets() {
  tradeState.assetRefreshTick += 1
  void loadTradeAssetOverview()
}

export function abortCurrentAssetOverviewRequest() {
  assetOverviewRequestSnapshot = ''
  abortAssetOverview()
}

export async function loadTradeAssetOverview() {
  const credentialId = tradeState.selectedCredential?.credentialId
  abortCurrentAssetOverviewRequest()

  if (!credentialId) {
    tradeState.assetOverview = null
    tradeState.assetOverviewLoading = false
    return
  }

  const snapshot = credentialId
  assetOverviewRequestSnapshot = snapshot
  try {
    const response = await sendAssetOverview({ credentialId })
    if (assetOverviewRequestSnapshot === snapshot && tradeState.selectedCredential?.credentialId === snapshot) {
      tradeState.assetOverview = response ?? null
    }
  } catch {
    if (assetOverviewRequestSnapshot === snapshot) {
      tradeState.assetOverview = null
    }
  } finally {
    if (assetOverviewRequestSnapshot === snapshot) {
      assetOverviewRequestSnapshot = ''
    }
  }
}

export function setTradePasswordToken(token: string, expireSeconds: string | number) {
  const durationSeconds = Number(expireSeconds)
  tradeState.tradePasswordToken = token
  tradeState.tradePasswordExpiresAt = Date.now() + (durationSeconds > 0 ? durationSeconds : 300) * 1000
}

export function clearTradePasswordToken() {
  tradeState.tradePasswordToken = null
  tradeState.tradePasswordExpiresAt = null
}

export function setTradePasswordStatus(status: { set: boolean, status: number | null } | null) {
  tradeState.tradePasswordStatusLoaded = true
  tradeState.tradePasswordSet = status?.set ?? false
  tradeState.tradePasswordStatus = status?.status ?? null
}

export function clearTradePasswordStatus() {
  tradeState.tradePasswordStatusLoaded = false
  tradeState.tradePasswordSet = false
  tradeState.tradePasswordStatus = null
}

export async function loadTradePasswordStatus() {
  try {
    const status = await api_getTradeApiSecurityStatus()
    setTradePasswordStatus(status)
    return status
  } catch {
    clearTradePasswordStatus()
    return null
  }
}

export function hasValidTradePasswordToken() {
  return !!tradeState.tradePasswordToken
    && !!tradeState.tradePasswordExpiresAt
    && tradeState.tradePasswordExpiresAt > Date.now()
}

export async function loadTradeCredentials() {
  tradeState.credentialListLoading = true
  try {
    const response = await api_getTradeApiList({ exchange: 'BITGET' })
    tradeState.credentialList = (response.list ?? [])
      .filter(item => item.id !== 'OTHER' && item.status === 1)
      .map(item => ({
        credentialId: item.id,
        label: item.label,
        apiKeyMasked: item.apiKeyMasked,
        accountType: item.accountType,
        isDefault: Number(item.isDefault)
      }))
    setSelectedCredential(
      tradeState.credentialList.find(item => item.isDefault === 1)
      ?? tradeState.credentialList[0]
      ?? null
    )
  } catch {
    tradeState.credentialList = []
    setSelectedCredential(null)
  } finally {
    tradeState.credentialListLoading = false
  }
}

export function resetTradeState() {
  tradeState.mode = 'spot'
  tradeState.credentialList = []
  tradeState.credentialListLoading = false
  tradeState.selectedCredential = null
  tradeState.spotSymbol = null
  clearSpotPreOrder()
  tradeState.futuresSymbol = null
  clearFuturesPreOrder()
  clearAssetOverview()
  tradeState.assetRefreshTick = 0
  clearTradePasswordToken()
  clearTradePasswordStatus()
}
