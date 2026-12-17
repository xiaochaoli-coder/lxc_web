/** 交易预下单当前价静默轮询间隔。 */
export const TRADE_PRE_ORDER_POLL_INTERVAL_MS = 10_000

/** 百分比数量展示切换为数字输入前的渲染缓冲时间。 */
export const SPOT_QUANTITY_PERCENT_INPUT_FOCUS_DELAY_MS = 100

/** Waits for the futures form input to settle before estimating liquidation prices. */
export const FUTURES_LIQ_PRICE_DEBOUNCE_MS = 300

/** Waits for the futures price input to settle before refreshing max-open availability. */
export const FUTURES_MAX_OPEN_DEBOUNCE_MS = 300

/** Controls whether an empty credential list shows the bind-API entry point. */
export const TRADE_SHOW_BIND_API_GUIDE = false

/** Matches the z-index used by the root TradePopup component. */
export const TRADE_POPUP_Z_INDEX = 201
export const TRADE_POPUP_SELECT_Z_INDEX = TRADE_POPUP_Z_INDEX + 1
export const TRADE_POPUP_PASSWORD_Z_INDEX = TRADE_POPUP_Z_INDEX + 2

const FUTURES_MARGIN_MODE_HINT_DISMISSED_PREFIX = 'valulu-trade-dialog-margin-mode-hint-dismissed'

export function getFuturesMarginModeHintDismissed(symbol: string): boolean {
  if (!symbol) return false

  try {
    return uni.getStorageSync(`${FUTURES_MARGIN_MODE_HINT_DISMISSED_PREFIX}:${symbol}`) === '1'
  } catch {
    return false
  }
}

export function setFuturesMarginModeHintDismissed(symbol: string, dismissed: boolean) {
  if (!symbol) return

  try {
    uni.setStorageSync(
      `${FUTURES_MARGIN_MODE_HINT_DISMISSED_PREFIX}:${symbol}`,
      dismissed ? '1' : '0'
    )
  } catch {
    // Storage can be unavailable in private browsing contexts.
  }
}
