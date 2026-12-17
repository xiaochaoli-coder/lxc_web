import type { TradeApiHoldingResult, TradeApiOverviewResult } from '@valulu/api/tradeApi'
import { api_getTradeApiHoldingPage, api_getTradeApiOverview } from '@valulu/api/tradeApi'
import { isApiTradeIpForbidden } from '../../utils/apiTradeIpGuard'

const TRADE_DIALOG_ASSET_HOLDINGS_PAGE_SIZE = 100

export function useTradeDialogAsset(options: {
  getCredentialId: () => string
  getIsActive: () => boolean
}) {
  const overview = ref<TradeApiOverviewResult | null>(null)
  const holdings = ref<TradeApiHoldingResult | null>(null)
  const loading = ref(false)

  async function refreshAsset() {
    const credentialId = options.getCredentialId()
    if (!credentialId) {
      overview.value = null
      holdings.value = null
      return
    }

    if (isApiTradeIpForbidden())
      return

    loading.value = true
    try {
      const [overviewResponse, holdingsResponse] = await Promise.all([
        api_getTradeApiOverview({ credentialId }),
        api_getTradeApiHoldingPage({
          credentialId,
          spotPage: 1,
          spotPageSize: TRADE_DIALOG_ASSET_HOLDINGS_PAGE_SIZE,
          futuresPage: 1,
          futuresPageSize: TRADE_DIALOG_ASSET_HOLDINGS_PAGE_SIZE
        })
      ])
      overview.value = overviewResponse
      holdings.value = holdingsResponse
    } catch (error) {
      console.error(error)
      overview.value = null
      holdings.value = null
    } finally {
      loading.value = false
    }
  }

  watch(
    [() => options.getIsActive(), () => options.getCredentialId()],
    ([isActive, credentialId]) => {
      if (!isActive || !credentialId) {
        overview.value = null
        holdings.value = null
        loading.value = false
        return
      }

      if (isApiTradeIpForbidden()) {
        overview.value = null
        holdings.value = null
        loading.value = false
        return
      }

      void refreshAsset()
    },
    { immediate: true }
  )

  return {
    overview,
    holdings,
    loading,
    refreshAsset
  }
}
