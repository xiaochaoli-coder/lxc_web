import type { TokenMarketWinRateItemVo } from '@valulu/api/ai'
import type { ComputedRef, Ref } from 'vue'
import { api_postTokenMarketAnalysisHistoryWinRate } from '@valulu/api/ai'
import { useWatcher } from 'alova/client'

/** 与「胜率统计（最近7天）」文案一致 */
export const BACKTRACK_WIN_RATE_HOURS = 7 * 24

function formatWinRate(item?: TokenMarketWinRateItemVo): string {
  if (!item)
    return '0.0'
  return $b(item.winRate ?? 0).toFixed(1)
}

/** 切换到信号回溯 Tab 且弹窗可见时拉取 BTC/ETH 胜率 */
export function useMarketWinRate(active: Ref<boolean> | ComputedRef<boolean>) {
  const { data, loading, send } = useWatcher(
    () => api_postTokenMarketAnalysisHistoryWinRate({ hours: BACKTRACK_WIN_RATE_HOURS }),
    [active],
    {
      immediate: true,
      middleware: (_context, next) => {
        if (!active.value)
          return
        next()
      }
    }
  )

  const winRateBtc = computed(() => formatWinRate(data.value?.btc))
  const winRateEth = computed(() => formatWinRate(data.value?.eth))

  return {
    winRateBtc,
    winRateEth,
    loading,
    send
  }
}
