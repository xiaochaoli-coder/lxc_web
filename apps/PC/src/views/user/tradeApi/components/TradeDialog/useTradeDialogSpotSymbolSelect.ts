import type { TradeMarketSymbolItem } from '@valulu/api/trade'
import type { TdSelectProps } from 'tdesign-vue-next'
import type { Ref } from 'vue'
import type { SelectOption } from './types'
import { api_getTradeMarketSymbols } from '@valulu/api/trade'
import {
  buildTradeDialogStepFromPrecision,
  normalizeTradeDialogSymbolOptions,
  resolveBaseSymbol,
  resolveTradeDialogPrecision
} from './tradeDialogHelpers'

interface UseTradeDialogSpotSymbolSelectOptions {
  symbol: Ref<string>
  isActive: () => boolean
  getInitVsTokenId?: () => number | string
  clearInitVsTokenId?: () => void
}

export function useTradeDialogSpotSymbolSelect(options: UseTradeDialogSpotSymbolSelectOptions) {
  const coinOptions = ref<SelectOption[]>([])
  const symbolLoading = ref(false)

  const displaySymbol = computed(() => resolveBaseSymbol(coinOptions.value, options.symbol.value))

  const selectedSymbolMeta = computed(() =>
    coinOptions.value.find(item => item.value === options.symbol.value) ?? null
  )

  const minTradeUsdt = computed(() => selectedSymbolMeta.value?.minTradeUsdt ?? '')
  const minTradeAmount = computed(() => selectedSymbolMeta.value?.minTradeAmount ?? '')

  const pricePrecision = computed(() =>
    resolveTradeDialogPrecision(selectedSymbolMeta.value?.pricePrecision)
  )

  const quantityPrecision = computed(() =>
    resolveTradeDialogPrecision(selectedSymbolMeta.value?.quantityPrecision)
  )

  const priceStep = computed(() => buildTradeDialogStepFromPrecision(pricePrecision.value))
  const quantityStep = computed(() => buildTradeDialogStepFromPrecision(quantityPrecision.value))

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
    symbol?: string
  } = {}) {
    const {
      initSymbol = '',
      initVsTokenId = '',
      symbol = ''
    } = fetchOptions

    symbolLoading.value = true
    try {
      const normalizedSymbol = symbol.trim().toUpperCase()
      const symbolResponse = await (initVsTokenId
        ? api_getTradeMarketSymbols({ vsTokenId: initVsTokenId })
        : initSymbol
          ? api_getTradeMarketSymbols({ symbol: initSymbol })
          : normalizedSymbol
            ? api_getTradeMarketSymbols({ symbol: normalizedSymbol })
            : api_getTradeMarketSymbols())

      const optionList = normalizeTradeDialogSymbolOptions(symbolResponse as TradeMarketSymbolItem[])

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

    void fetchSymbolOptions({ symbol: filterWords })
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
    minTradeAmount,
    minTradeUsdt,
    pricePrecision,
    priceStep,
    quantityPrecision,
    quantityStep,
    selectedSymbolMeta,
    symbolLoading
  }
}
