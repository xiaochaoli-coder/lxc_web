/**
 * 活动中心页面级常量（非系统配置，可按运营需要直接改这里）
 * 跳转均为新开页面
 */
export const ACTIVITY_PAGE_LINKS = {
  /** Bitget 专属注册通道 */
  bitgetRegisterUrl: import.meta.env.VITE_FAST_API_BITGET_REGISTER_URL,
  /** Bitget 新人活动详情 */
  bitgetActivityDetailUrl: 'https://www.bitget.com/events'
} as const

export const ACTIVITY_ROUTES = {
  myTrade: '/user/tradeApi/history',
  tokenDetail: '/agentHub/dev-portal/home',
  bindApi: '/user/tradeApi/api'
} as const

/** 进度条最多展示的常规节点数 */
export const MAX_PROGRESS_UNIT_NODES = 6

/** 进度条展示离当前进度最近的里程碑数量 */
export const NEAREST_MILESTONE_COUNT = 2
