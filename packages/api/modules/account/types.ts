import type { UserPermissionType, UserRole } from '@valulu/enums'

/** GET /account/check-email — 注册前邮箱后缀是否在黑名单 */
export interface CheckRegisterEmailResult {
  blocked: boolean
}

/** POST /account/register */
export interface RegisterParam {
  endpoint: number
  phoneOrEmail: string
  password: string
  code: string
  parentInviteCode?: string
  /** 设备指纹 SHA256 hex（64 字符） */
  deviceCode: string
}

export interface UpdateUserParam {
  username?: string
  icon?: string
  parentInviteCode?: string | number
  introduction?: string
  backgroundImage?: string
}

export interface UserInfo {
  id: string
  icon: string
  updateTime: number
  phone: string
  username: string
  email: string
  mateMaskAddress: string
  passwordStrength: number
  createTime: number
  expireTime: string
  isEnable: boolean
  type: number
  memberVo: {
    member: {
      id: string
      name: string // 实际存储的是序列化后的多语言JSON字符串
      type: string
      price: string
      discount: string
      discountBegin: string
      discountEnd: string
      func: any[] // 根据实际功能类型替换 any[]
      status: boolean
      creator: string
      updateTime: number
      createTime: number
      memberTimeType: string
      averagePrice: string
      expiredTime: string
      currentPrice: string
    }
    enableTime: string
    expiredTime: string
    type: string
    permissionType: UserPermissionType
    memberId: string
    memberTimeType: string
    expired: boolean
  }
  loginTime: number
  inviteCode: string
  parentInviteCode: string
  partnerExpiredTime: string
  partner: number
  userAccountConfig: {
    id?: string
    creator?: string
    updateTime?: number
    createTime?: number
    warnPushSwitch: boolean
    warnWindowSwitch: boolean
    warnVoiceSwitch: boolean
    warnVoiceType: number
    warnVoiceSize: number
  } | null
  loginSession: {
    date: number
    sessionId: string
    endpointEnum: number
    accountType: number
    ip: string
    ipLocal: string
  }
  permissionType: UserPermissionType
  permissionExpired: number
  userRole: UserRole
  updateInviteCodeStatus: boolean
  noAgreeIds: string[]
  communityFeaturedPickEnabled: boolean
  commentBanEndTime: number
}

// 0:全部; 1:机会; 2:风险; 3:资金; 4:价格; 5:净流入; 6:交易量; 7:链上代币; 8:链上地址;
export type HistoryMessageType = '' | 'CHANCE' | 'RISK' | 'FUNDS' | 'PRICE' | 'INFLOW' | 'VOLUME' | 'CHAIN_COIN' | 'CHAIN_ADDRESS'

export interface HistoryMessageParams {
  page: number
  pageSize: number
  order: { column: string, asc: boolean }[]
  messageType: HistoryMessageType
  vsTokenId?: string
  search?: string
  searchCount: boolean
}

export interface HistoryMessage {
  id: number
  /* ->【1:系统通知;  2:合伙人申请;  3:有人填写邀请码;  4:有下级购买会员;  5:转账;  6:填写邀请码;  7:订单创建成功;  8:订单即将过期;  9:用户会员即将过期;  10:用户会员已经过期;  11:风险预警;  100:ai追踪;  101:资金净流入监控涨幅;  -101:资金净流入监控跌幅;  107:资金净流入监控涨幅;  -107:资金净流入监控跌幅;  103:信号代币监控;  104:信号地址监控;  105:币价固定涨幅监控;  -105:币价固定跌幅监控;  106:币价百分比涨幅监控;  -106:币价百分比跌幅监控;  108:资金异动;  109:上下币公告;  110:资金异动异常通知;  111:资金异动退榜;  113:资金FOMO情绪;  112:资金FOMO情绪加剧);  114:资金涨幅止盈;  】,可用值:SYSTEM,PARTNER_APPLY,INVITE,INVITE_ORDER_CALLBACK,WITHDRAW,INVITE_CODE,ORDER_CALLBACK,ORDER_WILL_EXPIRED,USER_MEMBER_WILL_EXPIRED,USER_MEMBER_EXPIRED,RISK_WARNING,AI,GAINS_MONITOR_FUND_NET_INFLOW,DECLINE_MONITOR_FUND_NET_INFLOW,GAINS_MONITOR_FUND_NET_VOLUME,DECLINE_MONITOR_FUND_NET_VOLUME,MONITOR_SIGNAL_TOKEN,MONITOR_SIGNAL_ADDRESS,GAINS_MONITOR_PRICE_FIXEDE,DECLINE_MONITOR_PRICE_FIXEDE,GAINS_MONITOR_PRICE_PERCENT,DECLINE_MONITOR_PRICE_PERCENT,FUNDS_MOVEMENT,ANNOUNCEMENT_CURRENCY,FUNDS_STRANGE_MOVEMENT,FUNDS_STRANGE_EXIT,Funds_FOMO_EMOTION,Funds_FOMO_EMOTION_INCREASE,Funds_FOMO_GAINS */
  type: string | number
  /* ->【0:无;  1:机会;  2:风险;  3:资金;  4:价格;  5:净流入;  6:交易量;  7:链上代币;  8:链上地址;  】,可用值:NONE,CHANCE,RISK,FUNDS,PRICE,INFLOW,VOLUME,CHAIN_COIN,CHAIN_ADDRESS */
  messageType: string
  title: string
  content: string
  isRead: boolean
  param: string
  createTime: Record<string, unknown>
  observe: boolean
  keyword: number
  /* ->【1:现货;  2:合约;  3:交割合约;  】,可用值:SPOT_GOODS,CONTRACT,DELIVERY_CONTRACT */
  tradeType: string
}
