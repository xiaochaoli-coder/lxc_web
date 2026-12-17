import type { TradeFuturesSymbolItem } from '@valulu/api/trade'
import type { TdSelectProps } from 'tdesign-vue-next'
import type { Ref } from 'vue'
import type { SelectOption } from './types'
import { api_getTradeFuturesSymbols } from '@valulu/api/trade'
import { TRADE_DIALOG_FUTURES_PRODUCT_TYPE } from './config'
import {
  normalizeTradeDialogFuturesSymbolOptions,
  resolveBaseSymbol,
  resolveTradeDialogPrecision,
  resolveTradeDialogStep
} from './tradeDialogHelpers'

interface UseTradeDialogFuturesSymbolSelectOptions {
  symbol: Ref<string>
  isActive: () => boolean
  getInitVsTokenId?: () => number | string
  clearInitVsTokenId?: () => void
}

export function useTradeDialogFuturesSymbolSelect(options: UseTradeDialogFuturesSymbolSelectOptions) {
  const coinOptions = ref<SelectOption[]>([])
  const symbolLoading = ref(false)

  const displaySymbol = computed(() => resolveBaseSymbol(coinOptions.value, options.symbol.value))

  const selectedSymbolMeta = computed(() =>
    coinOptions.value.find(item => item.value === options.symbol.value) ?? null
  )

  const minTradeNum = computed(() => selectedSymbolMeta.value?.minTradeNum ?? '')
  const minTradeUsdt = computed(() => selectedSymbolMeta.value?.minTradeUsdt ?? '')

  const pricePrecision = computed(() =>
    resolveTradeDialogPrecision(selectedSymbolMeta.value?.pricePrecision)
  )

  const quantityPrecision = computed(() =>
    resolveTradeDialogPrecision(selectedSymbolMeta.value?.quantityPrecision)
  )

  const priceStep = computed(() =>
    resolveTradeDialogStep(selectedSymbolMeta.value?.priceEndStep, pricePrecision.value)
  )

  const quantityStep = computed(() =>
    resolveTradeDialogStep(selectedSymbolMeta.value?.sizeMultiplier, quantityPrecision.value)
  )

  const canFetchPreOrder = computed(() => {
    if (symbolLoading.value || !options.symbol.value)
      return false

    return coinOptions.value.some(item => item.value === options.symbol.value)
  })

  function applyDefaultSymbol() {
    if (!options.symbol.value && coinOptions.value.length) {
      options.symbol.value = coinOptions.value[0]?.value ?? ''
    }
  }

  function syncSymbolWithOptions(optionList: SelectOption[]) {
    if (options.symbol.value && !optionList.some(item => item.value === options.symbol.value)) {
      options.symbol.value = ''
    }
  }

  async function fetchSymbolOptions(fetchOptions: {
    initSymbol?: string
    initVsTokenId?: number | string
    searchSymbol?: string
  } = {}) {
    const {
      initSymbol = '',
      initVsTokenId = '',
      searchSymbol = ''
    } = fetchOptions

    symbolLoading.value = true
    try {
      const normalizedSearchSymbol = searchSymbol.trim().toUpperCase()
      const symbolResponse = await (initVsTokenId
        ? api_getTradeFuturesSymbols({
            productType: TRADE_DIALOG_FUTURES_PRODUCT_TYPE,
            vsTokenId: initVsTokenId
          })
        : initSymbol
          ? api_getTradeFuturesSymbols({
              productType: TRADE_DIALOG_FUTURES_PRODUCT_TYPE,
              symbol: initSymbol
            })
          : normalizedSearchSymbol
            ? api_getTradeFuturesSymbols({
                productType: TRADE_DIALOG_FUTURES_PRODUCT_TYPE,
                symbol: normalizedSearchSymbol
              })
            : api_getTradeFuturesSymbols({
                productType: TRADE_DIALOG_FUTURES_PRODUCT_TYPE
              }))

      const optionList = normalizeTradeDialogFuturesSymbolOptions(symbolResponse as TradeFuturesSymbolItem[])

      coinOptions.value = optionList
      if (initVsTokenId && optionList.length) {
        options.symbol.value = optionList[0]?.value ?? ''
      } else {
        const symbolBeforeValidate = options.symbol.value
        syncSymbolWithOptions(optionList)
        if (!symbolBeforeValidate) {
          applyDefaultSymbol()
        }
      }
    } finally {
      symbolLoading.value = false
    }
  }

  function fetchFullSymbolList() {
    return fetchSymbolOptions()
  }

  const handleSymbolSearch: TdSelectProps['onSearch'] = filterWords => {
    if (!filterWords?.trim()) {
      void fetchFullSymbolList()
      return
    }

    void fetchSymbolOptions({ searchSymbol: filterWords })
  }

  const handleSymbolBlur: TdSelectProps['onBlur'] = () => {
    void fetchFullSymbolList()
  }

  function handleSymbolChange() {
    void fetchFullSymbolList()
  }

  watch(
    () => options.isActive(),
    active => {
      if (!active)
        return

      const initVsTokenId = options.getInitVsTokenId?.()
      if (initVsTokenId) {
        void (async () => {
          await fetchSymbolOptions({ initVsTokenId })
          await fetchFullSymbolList()
          options.clearInitVsTokenId?.()
        })()
        return
      }

      void fetchFullSymbolList()
    },
    { immediate: true }
  )

  return {
    canFetchPreOrder,
    coinOptions,
    displaySymbol,
    fetchSymbolOptions,
    handleSymbolBlur,
    handleSymbolChange,
    handleSymbolSearch,
    minTradeNum,
    minTradeUsdt,
    pricePrecision,
    priceStep,
    quantityPrecision,
    quantityStep,
    selectedSymbolMeta,
    symbolLoading
  }
}
