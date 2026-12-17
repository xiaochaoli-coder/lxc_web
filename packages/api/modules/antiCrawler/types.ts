export interface AntiCrawlerMouseStats {
  moveCount: number
  moveDistance: number
  activeSeconds: number
}

export interface AntiCrawlerKeyboardStats {
  inputCount: number
  keyDownCount: number
  inputFieldCount: number
}

export interface AntiCrawlerClickStats {
  count: number
  targetCount: number
}

export interface AntiCrawlerApiItem {
  method: string
  path: string
  count: number
  successCount: number
  failCount: number
}

export interface AntiCrawlerApiStats {
  totalCount: number
  items: AntiCrawlerApiItem[]
}

export interface AntiCrawlerPageStats {
  visibleSeconds: number
  hiddenSeconds: number
  visibilityChangeCount: number
}

export interface AntiCrawlerBehaviorPayload {
  windowSeconds: number
  mouse: AntiCrawlerMouseStats
  keyboard: AntiCrawlerKeyboardStats
  click: AntiCrawlerClickStats
  api: AntiCrawlerApiStats
  page: AntiCrawlerPageStats
  ext: Record<string, unknown>
}

export interface AntiCrawlerReportPayload {
  reportId: string
  windowStartTime: number
  windowEndTime: number
  deviceFingerprint?: string
  deviceFingerprintVersion?: string
  sessionId?: string
  clientId?: string
  pagePath?: string
  routeName?: string
  timezone?: string
  language?: string
  behaviorPayload: AntiCrawlerBehaviorPayload
}
