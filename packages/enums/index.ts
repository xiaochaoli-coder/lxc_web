// BCP 47 规范
export enum LocaleType {
  ZH_CN = 'zh-CN',
  ZH_TW = 'zh-TW',
  EN_US = 'en-US',
  VI_VN = 'vi-VN'
}

export enum ThemeType {
  LIGHT = 'light',
  DARK = 'dark',
  AUTO = 'auto'
}

export enum StorageKeyType {
  TICKET = 'ticket',
  ACCOUNT_TOKEN = 'account_token',
  REFRESH_TOKEN = 'refresh_token',
  TOKEN = 'token',
  THEME = 'vueuse-color-scheme',
  LOCALE = 'language',
  SEARCH_HISTORY = 'search-history',
  LG_INFO = 'lg_info',
  INTRO = 'intro',
  TOKEN_HISTORY = 'token_history',
  TOKEN_AUTO_REFRESH = 'token_auto_refresh',
  /** Token 详情页 Tabs 一级/二级菜单拖拽顺序 */
  TOKEN_TABS_ORDER = 'token_tabs_order',
  TUTORIAL = 'tutorial',
  VIP_GUIDE = 'vip-guide',
  AUTO_REFRESH = 'auto_refresh',
  TV_RESOLUTION = 'tv_resolution',
  TV_RESOLUTIONS = 'tv_resolutions',
  TV_STUDY_TEMPLATE_COUNT = 'tv_study_template_count',
  TV_DRAWINGS = 'tv_drawings',
  TV_POINT_RANGE = 'tv_point_range',
  TV_LINE_RANGE = 'tv_line_range',
  TV_LINE_RANGE_SELECTED = 'tv_line_range_selected',
  TV_TREND_RANGE = 'tv_trend_range',
  TV_TREND_RANGE_SELECTED = 'tv_trend_range_selected',
  READ_NOTIFICATION_ID = 'read-notification-id',
  READ_UPDATE_VERSION = 'read-update-version',
  READ_ALERT_MESSAGE_LIST = 'read-alert-message-list',
  FUND_HISTORY_TIME = 'fund_history_time',
  FUND_HISTORY_DATA_TIME = 'fund_history_data_time',
  LOCAL_CHART_KEY = 'local_tv_chart',
  USER_UUID = 'user_uuid',
  RANK_TIP_VISIBLE = 'rank_tip_visible',
  LOGIN_AGREEMENT = 'login_agreement',
  POINT_RULES_DIALOG_SEEN = 'point_rules_dialog_seen',
  NO_LOGIN_DIALOG_SEEN = 'no_login_dialog_seen',
  /** App 端设备指纹兜底：首次安装生成的持久 ID */
  DEVICE_INSTALL_ID = 'device_install_id',
  /** GA4 埋点 clientId */
  ANALYTICS_CLIENT_ID = 'analytics_client_id',
  /** GA4 埋点会话 */
  ANALYTICS_SESSION = 'analytics_session',
  /** Token 详情 AI 解读「不再提示」 */
  AI_INTERPRETATION_TIP_DISMISSED = 'ai_interpretation_tip_dismissed'
}

export interface StorageValueType {
  [StorageKeyType.TICKET]: string | null
  [StorageKeyType.ACCOUNT_TOKEN]: string | null
  [StorageKeyType.REFRESH_TOKEN]: string | null
  [StorageKeyType.TOKEN]: string | null
  [StorageKeyType.THEME]: ThemeType
  [StorageKeyType.LOCALE]: LocaleType
  [StorageKeyType.SEARCH_HISTORY]: Array<{
    vsTokenId: string
    name: string
    icon: string
    [key: string]: any
  }>
  [StorageKeyType.LG_INFO]: { ac: string, pw: string, ts: number } | null
  [StorageKeyType.INTRO]: {
    version: string
    times: number
    timestamp: number
  }
  [StorageKeyType.TOKEN_HISTORY]: Array<any>
  [StorageKeyType.TOKEN_AUTO_REFRESH]: Record<string, boolean>
  [StorageKeyType.TOKEN_TABS_ORDER]: {
    primary: string[]
    secondary: Record<string, string[]>
  }
  [StorageKeyType.AUTO_REFRESH]: Record<string, boolean>
  [StorageKeyType.TV_RESOLUTION]: string
  [StorageKeyType.TV_RESOLUTIONS]: any
  [StorageKeyType.TV_STUDY_TEMPLATE_COUNT]: any
  [StorageKeyType.TV_DRAWINGS]: Array<any>
  [StorageKeyType.TV_POINT_RANGE]: any
  [StorageKeyType.TV_LINE_RANGE]: any
  [StorageKeyType.READ_NOTIFICATION_ID]: string
  [StorageKeyType.READ_UPDATE_VERSION]: string
  [StorageKeyType.READ_ALERT_MESSAGE_LIST]: Array<string>
  [StorageKeyType.FUND_HISTORY_TIME]: any
  [StorageKeyType.FUND_HISTORY_DATA_TIME]: any
  [StorageKeyType.RANK_TIP_VISIBLE]: boolean
  [StorageKeyType.LOGIN_AGREEMENT]: boolean
  [StorageKeyType.POINT_RULES_DIALOG_SEEN]: boolean
  [StorageKeyType.NO_LOGIN_DIALOG_SEEN]: boolean
  [StorageKeyType.DEVICE_INSTALL_ID]: string
  [StorageKeyType.ANALYTICS_CLIENT_ID]: string
  [StorageKeyType.ANALYTICS_SESSION]: { sessionId: string, lastActivity: number }
  [StorageKeyType.AI_INTERPRETATION_TIP_DISMISSED]: boolean
}

/**
 * 资金流
 * 1:现货; 2:合约; 3:交割合约; 4:现货+合约
 */
export enum CapitalFlow {
  SPOT_AGGREGATION = 1,
  FUTURES_AGGREGATION = 2,
  DELIVERY_AGGREGATION = 3,
  SPOT_FUTURES_AGGREGATION = 4
}

export enum AlertTimeType {
  GAINS_FIXED = 'GAINS_FIXED', // 价格涨到
  DECLINE_FIXED = 'DECLINE_FIXED', // 价格跌到
  GAINS_MINUTE_5 = 'GAINS_MINUTE_5', // 5分钟内涨到
  DECLINE_MINUTE_5 = 'DECLINE_MINUTE_5', // 5分钟内跌到
  GAINS_DAY_1 = 'GAINS_DAY_1', // 1天内涨到
  DECLINE_DAY_1 = 'DECLINE_DAY_1', // 1天内跌到
  GAINS_DAY_7 = 'GAINS_DAY_7', // 7天涨到
  DECLINE_DAY_7 = 'DECLINE_DAY_7' // 7天跌到
}

export default {
  LocaleType,
  ThemeType,
  StorageKeyType,
  CapitalFlow,
  AlertTimeType
}

export enum AIGEMsType {
  LONG = 0, // 机会看涨监控
  CUSTOM_FILTER = 1, // 自由筛选
  RANK_FILTER = 2, // 排名筛选
  MARK = 3, // 自选
  SHORT = 4, // 风险看跌监控
  LONG_INFLOW_ALERT = 5 // 异动看涨监控
}

export enum LoginTypeEnum {
  CODE = 1, // 验证码登录
  PASSWORD // 密码登录
}

export enum EndpointEnum {
  WEB = 1, // web端
  PHONE // 移动端
}

export enum KlineType {
  BINANCE_SPOT = '01', // 币安现货
  BINANCE_CONTRACT = '02', // 币安永续合约
  BINANCE_CONTRACT_CURRENT = '03', // 币安当季交割合约
  BINANCE_CONTRACT_NEXT = '04' // 币安次季交割合约
}

export enum AlertType {
  GAINS_FIXED = 'GAINS_FIXED', // 价格涨到
  DECLINE_FIXED = 'DECLINE_FIXED', // 价格跌到
  GAINS_MINUTE_5 = 'GAINS_MINUTE_5', // 5分钟内涨到
  DECLINE_MINUTE_5 = 'DECLINE_MINUTE_5', // 5分钟内跌到
  GAINS_DAY_1 = 'GAINS_DAY_1', // 1天内涨到
  DECLINE_DAY_1 = 'DECLINE_DAY_1', // 1天内跌到
  GAINS_DAY_7 = 'GAINS_DAY_7', // 7天涨到
  DECLINE_DAY_7 = 'DECLINE_DAY_7' // 7天跌到
}

export enum IntervalType {
  MINUTE_5 = 'MINUTE_5', // 5分钟
  MINUTE_30 = 'MINUTE_30', // 30分钟
  HOUR_1 = 'HOUR_1', // 1小时
  HOUR_4 = 'HOUR_4', // 4小时
  HOUR_12 = 'HOUR_12', // 12小时
  HOUR_24 = 'HOUR_24', // 24小时
  DAY_7 = 'DAY_7' // 7天
}

/**
 * 自定义信号类型
 * 1:代币; 2:地址; 3:实体; 4:价格
 */
export enum CustomSignalType {
  ALL = '',
  COIN = 1,
  ADDRESS = 2,
  ENTITY = 3,
  PRICE = 4
}

export enum MessageType {
  ALL = '',
  LONG = 1,
  SHORT = 2,
  LONG_INFLOW_ALERT = 3,
  PRICE,
  INFLOW,
  VOLUME,
  CHAIN_COIN,
  CHAIN_ADDRESS
}

export enum FileType {
  AVATAR = '1',
  SUPPORT = '2',
  USER_BG = '3'
}

export enum UserType {
  NORMAL = 1, // 普通用户
  VIP = 2, // 推广先锋
  SVIP = 3, // 推广大使
  PARTNER = 4, // 渠道合伙人
  SENIOR_PARTNER = 5, // 高级渠道合伙人
  OPERATOR = 6 // 运营账号
}

export enum UserPermissionType {
  NORMAL = 1, // 普通用户
  VIP = 2, // VIP
  VIP_PRO = 3, // SVIP
  VIP_EXPERIENCE = 4, // 体验 VIP
  VIP_PRO_EXPERIENCE = 5 // 体验 SVIP
}

export enum UserRole {
  ANONYMOUS = 'ANONYMOUS', // 未登录用户
  REGULAR = 'REGULAR', // 普通用户
  VIP = 'VIP', // VIP用户
  VIP_PRO = 'VIP_PRO' // PRO用户
}

export enum PointBizType {
  VIP = 1, // VIP
  OPEN_API = 2, // 开放API额度
  VALUE_CLAW_CREDIT = 3 // ValueClaw额度
}

// LIFELONG(999, "终身"),
// YEAR(12, "年费"),
// QUARTER(3, "季度"),
// MONTH(1, "月费"),
export enum MemberTimeType {
  LIFELONG = 999,
  YEAR = 12,
  QUARTER = 3,
  MONTH = 1
}

/**
 * 会员时长类型
 * 0:天, 1:月, 2:季, 3:年
 */
export enum DurationType {
  DAY = 0,
  MONTH = 1,
  QUARTER = 2,
  YEAR = 3
}

/**
 * 会员权限类型
 * 0:免费, 1:普通会员, 2:专业会员
 */
export enum PermissionType {
  FREE = 0,
  BASIC = 1,
  PRO = 2,
  CUSTOM = 3
}

export enum OrderStatus {
  PAYING = 100, // 支付中
  COMPLETED = 300, // 交易完成
  CLOSED = 600 // 交易关闭
}

export enum BenefitType {
  FIRST_PURCHASE = 1, // 首购
  MEMBER_INVITE = 2, // 会员邀购
  COMMON_INVITE = 3, // 普通邀购
  REMAINING_CONVERSION = 4, // 剩余转化
  USER_BACK = 5, // 回流用户
  REGISTER_USER = 6, // 注册用户
  COMMUNITY_LEADERBOARD_REWARD = 7, // 社区排行榜奖励
  FEEDBACK_REWARD = 9, // 反馈奖励
  ACTIVITY_CENTER = 10, // 活动中心奖励
  MANUAL_ISSUE = 99 // 手动发放
}

export enum BenefitStatus {
  UNCLAIMED = 1, // 待领取
  CLAIMED = 2 // 已领取
}

// 社区帖子类型
export enum PostType {
  TEXT_IMG = 100, // 图文 || 文
  VIDEO = 200, // 视频+文
  ARTICLE = 300 // 文章
}
export enum MediaType {
  IMAGE = 100, // 图片
  VIDEO = 200 // 视频
}
export enum PostStatus {
  DRAFT = 100, // 草稿
  AUDITING = 200, // 审核中
  RELEASED = 300, // 已发布
  REJECTED = 400, // 驳回
  DELETED = 500 // 删除
}

export enum FeedbackStatus {
  PENDING = 0, // 待处理
  ACCEPTED = 1, // 已采纳
  REJECTED = 2 // 已撞车
}
export enum TgMessageType {
  CHANCE = 1, // 机会
  RISK = 2, // 风险
  FUNDS = 3, // 资金
  MARKET_ANALYSIS = 2000 // 市场分析
}

/**
 * 通知渠道 (channelType)
 */
export enum ChannelType {
  HISTORY = 1, // 历史记录（关闭则该子类型消息不写入历史，消息中心不展示）
  POP_UPS = 2, // 弹窗通知
  EMAIL = 3, // 邮件通知
  TG = 4 // TG 机器人通知（配置保存，暂不在子类型级生效，见业务说明）
}

/**
 * AI追踪消息大类
 */
export enum AITrackingMessageType {
  CHANCE = 1, // 机会
  RISK = 2, // 风险
  FUNDS = 3 // 资金
}

/**
 * 机会消息子类型 (messageType=1)
 */
export enum ChanceMessageType {
  ESCAPE = 2, // 主力出逃
  INCREASE = 3, // 主力增持
  REDUCE = 4, // 主力减持
  ADD_CHANCE = 5, // 主力入场
  QUIT_CHANCE = 6, // 追踪结束
  GAINS = 16, // 上涨止盈
  DRAWDOWN = 17, // 下跌止盈
  INCREASE_HOLDINGS_ACCELERATED = 28, // 主力增持加速
  REDUCED_HOLDINGS_ACCELERATED = 29, // 持仓减少加速
  CHANCE_CAPITAL_PRESERVATION_REMINDER = 30 // 保护本金
}

/**
 * 风险消息子类型 (messageType=2)
 */
export enum RiskMessageType {
  ADD_RISK = 7, // 下跌风险
  QUIT_RISK = 8, // 追踪结束
  RISK_DECLINE = 19, // 下跌止盈
  RISK_DRAW_DOWN = 22, // 下跌后反弹
  ADD_TO_RISK = 25, // 短线行情异动
  AND_INFLOW_24H = 27, // 趋势行情异动
  RISK_CAPITAL_PRESERVATION_REMINDER = 31 // 保护本金
}

/**
 * 资金消息子类型 (messageType=3)
 */
export enum FundsMessageType {
  INFLOW_24H = 1, // 短线行情异动
  INFLOW_NOT_24H = 2, // 趋势行情异动
  STRANGE_MOVEMENT = 3, // Alpha
  EXIT = 4, // 追踪结束
  VOLUME_PRICE_CRITERIA = 5, // FOMO
  GAINS = 6, // 上涨止盈
  FOMO_ESCALATION = 7, // 高风险预警
  PROTECTION = 8, // 保护本金
  INFLOW_24H_FIRST = 10, // 首次短线
  INFLOW_NOT_24H_FIRST = 11, // 首次趋势
  STRANGE_MOVEMENT_FIRST = 12, // 首次Alpha
  VOLUME_PRICE_CRITERIA_FIRST = 13 // 首次FOMO
}
export interface AppInfo {
  height: number
  width: number
  safeAreaInsets: {
    top: number
    bottom: number
    left: number
    right: number
  }
}
// 交易API-凭证状态
export enum CredentialStatus {
  ACTIVE = 1,
  INACTIVE = 0
}
// 交易API-账户类型
export enum AccountType {
  CLASSIC = 'CLASSIC',
  UTA = 'UTA',
  UNKNOWN = 'UNKNOWN'
}
// 交易API-授权模式
export enum AuthMode {
  MANUAL = 'MANUAL',
  FAST_API = 'FAST_API'
}
// Bitget FastApi 授权状态
export enum FastApiStatus {
  PENDING = 'PENDING',
  REDIRECT_SUCCESS = 'REDIRECT_SUCCESS',
  SUCCESS = 'SUCCESS',
  FAIL = 'FAIL',
  EXPIRED = 'EXPIRED'
}
// IP 功能封禁功能码
export enum IpFeatureCode {
  API_TRADE = 'API-TRADE'
}
// 交易API-订单状态
export enum TradeOrderStatus {
  PENDING = 0, // 待提交
  SUBMITTING = 1, // 提交中
  SUBMITTED = 2, // 已提交（挂单中）
  PARTIAL_FILLED = 3, // 部分成交
  FILLED = 4, // 完全成交（终态）
  CANCEL_PENDING = 5, // 撤单中
  CANCELLED = 6, // 已撤单（终态）
  REJECTED = 7, // 拒单（终态）
  UNKNOWN_NEED_CONFIRM = 8, // 未知待确认（异常状态，等待系统补偿确认）
  CHANGING = 9 // 改单中
}
