/** ValueClaw 消息角色（文档 ValueClawMessageRole） */
export const ValueClawMessageRole = {
  USER: 1,
  ASSISTANT: 2
} as const

export type ValueClawMessageRoleValue = (typeof ValueClawMessageRole)[keyof typeof ValueClawMessageRole]

/** 后端会话模式（手册：default / job / strategy） */
export const ValueClawApiMode = {
  DEFAULT: 'default',
  JOB: 'job',
  STRATEGY: 'strategy',
  INTERPRETATION: 'interpretation',
  TOKEN_ANALYSIS: 'token_analysis'
} as const

export type ValueClawApiModeValue = (typeof ValueClawApiMode)[keyof typeof ValueClawApiMode]

/** 会话大类：对话 / 解读 */
export const ValueClawSessionType = {
  CHAT: 'chat',
  ANALYSIS: 'analysis'
} as const

export type ValueClawSessionTypeValue = (typeof ValueClawSessionType)[keyof typeof ValueClawSessionType]

/** 解读 analyseType（POST /valueclaw/interpretations） */
export const ValueClawAnalyseType = {
  INTERPRETATION: 'interpretation',
  STRATEGY: 'strategy',
  TOKEN_ANALYSIS: 'token_analysis'
} as const

export type ValueClawAnalyseTypeValue = (typeof ValueClawAnalyseType)[keyof typeof ValueClawAnalyseType]

/** 解读请求语言（与前端 LocaleType 一致） */
export type ValueClawInterpretationLanguage = 'zh-CN' | 'zh-TW' | 'en-US' | 'vi-VN'

export interface ValueClawInterpretationBody {
  vsTokenId: number | string
  analyseType: ValueClawAnalyseTypeValue
  language: ValueClawInterpretationLanguage
}

/** 解读会话（二期字段；id / 时间戳按文档为字符串与毫秒数） */
export interface ValueClawInterpretationSession {
  id: string
  title: string
  subscriptionId: string
  type: ValueClawSessionTypeValue
  mode: ValueClawAnalyseTypeValue
  lastMessageTime: number
  createTime: number
}

// export const ValueClawSessionType = {
//   CHAT: 'chat',
//   ANALYSIS: 'analysis'
// } as const

// export type ValueClawSessionTypeValue = (typeof ValueClawSessionType)[keyof typeof ValueClawSessionType]

export interface ValueClawSessionsQuery {
  type?: ValueClawSessionTypeValue
  mode?: ValueClawApiModeValue
}

/** GET `/valueclaw/mode-preset-questions` 单项 */
export interface ValueClawModePresetQuestion {
  id: number
  mode: ValueClawApiModeValue
  title: string
  questionText: string
  sort: number
}

export interface ValueClawChatBody {
  sessionId?: number
  message: string
  /** 仅新建会话时生效 */
  mode?: ValueClawApiModeValue
}

export interface ValueClawChatResult {
  sessionId: string
  messageId: string
  /** WS `subscribe` 使用的订阅 id，来自 REST `POST /valueclaw/chat`，与会话列表字段一致 */
  subscriptionId: string
}

export interface ValueClawCreateSessionBody {
  mode?: ValueClawApiModeValue
}

export interface ValueClawCreateSessionResult {
  sessionId: number
  subscriptionId: string
  mode?: ValueClawApiModeValue | null
}

/** GET `/valueclaw/sessions` 列表单项 */
export interface ValueClawSession {
  id: number
  title?: string
  createTime?: string
  /** 该会话最新消息时间（侧栏展示优先于 createTime） */
  lastMessageTime?: string
  status?: number
  /**
   * GET `/valueclaw/sessions`：与该会话绑定的订阅 id，
   * 与同会话下 `POST /valueclaw/chat` 返回的 `subscriptionId` 一致（用于前端 WS `subscribe`）。
   */
  subscriptionId?: string
  /** 会话大类；解读会话为 analysis */
  type?: ValueClawSessionTypeValue | null
  mode?: ValueClawApiModeValue | ValueClawAnalyseTypeValue | null
}

export interface ValueClawSessionsQuery {
  type?: ValueClawSessionTypeValue
  mode?: ValueClawApiModeValue | ValueClawAnalyseTypeValue
}

export interface ValueClawMessage {
  id: string
  role: ValueClawMessageRoleValue
  content: string
  messageId: string
  channel: string
  createTime: number
}

export interface ValueClawInterpretationResult {
  noData: boolean
  created: boolean
  messageId: string
  /** 无会话时可能为 "" / null */
  session: ValueClawInterpretationSession | '' | null
  messages: ValueClawMessage[]
}

export interface ValueClawUpdateTitleBody {
  title: string
}

export type ValueClawScheduleTaskStatus = 1 | 2 | 3 | 4

export interface ValueClawScheduleTask {
  id: string
  displayName: string
  notifyOnEmpty: boolean
  status: ValueClawScheduleTaskStatus
  nextTriggerTimes: number[]
  lastSuccessTime: number | string | null
  startTime: number | string | null
  endTime: number | string | null
  createTime: number | string | null
  editable: boolean
  pausable: boolean
  resumable: boolean
  cancelable: boolean
}

export interface ValueClawScheduleTaskPageListBody {
  page: number
  pageSize: number
  statuses?: ValueClawScheduleTaskStatus[]
}

export interface ValueClawScheduleTaskDetailQuery {
  taskId: string
}

export interface ValueClawScheduleTaskUpdateBody {
  taskId: string
  displayName: string
  notifyOnEmpty: boolean
  startTime?: number | null
  endTime?: number | null
}

export interface ValueClawScheduleTaskActionBody {
  taskId: string
}

export interface ValueClawActivationBody {
  code: string
}

export interface ValueClawAgentStatus {
  /** 状态：1=未开通 2=已开通正常使用中 3=已过期 */
  status: 1 | 2 | 3
  statusDesc: string
  /** ISO 字符串或 null */
  expireTime: string | null
  /** VIP 及以上身份是否有效 */
  vipValid?: boolean
  /** ValueClawCredit 余额 */
  balance?: number
}

/** GET /valueclaw/quota 兼容额度 */
export interface ValueClawQuota {
  totalQuota: number
  usedQuota: number
  remainQuota: number
}

/** GET /valueclaw/tg/binding */
export interface ValueClawTgBinding {
  bound: boolean
  botUsername: string | null
}

/** GET /valueclaw/flash-sale/list 单项 */
export interface ValueClawFlashSaleItem {
  id: number
  name: string
  /** ISO 字符串或毫秒时间戳 */
  startTime: string | number
  /** ISO 字符串或毫秒时间戳 */
  endTime: string | number
  totalQuota: number
  remainCount: number
  /** 展示状态：1=待开始 2=进行中 3=已抢完 4=已过期 5=已关闭 */
  displayStatus: 1 | 2 | 3 | 4 | 5
  displayStatusDesc: string
  grabbed: boolean
  myCode: string | null
  myCodeActivated: boolean
}

/** GET /valueclaw/flash-sale/my-records 单项 */
export interface ValueClawFlashSaleMyRecord {
  id?: number
  /** 激活码 */
  activationCode: string
  /** 领取时间（ISO） */
  grabTime: string
  /** 激活码失效时间（ISO，逾期未激活则不可再用；可与场次 grabbed 联动判断是否可再次抢码） */
  expireTime?: string | number | null
  /** 使用权限到期时间（ISO） */
  useExpireTime?: string | number | null
  /** 1=未使用 2=已使用 3=停用 4=已占用（已领取，尚未激活） */
  status: 1 | 2 | 3 | 4
}

/** 额度桶来源类型 */
export const ValueClawCreditSourceType = {
  /** 直购 */
  BUY: 1,
  /** 开通会员 */
  VIP: 2,
  /** 激活码 */
  ACTIVATION_CODE: 3,
  /** 管理员发放 */
  ADMIN_GRANT: 4,
  /** 历史迁移 */
  MIGRATION: 5
} as const

export type ValueClawCreditSourceTypeValue = (typeof ValueClawCreditSourceType)[keyof typeof ValueClawCreditSourceType]

/** 额度流水业务类型 */
export const ValueClawCreditBusinessType = {
  /** 购买套餐 */
  BUY_PACKAGE: 1,
  /** Agent 用量 */
  AGENT_USAGE: 2,
  /** 购买会员 */
  BUY_VIP: 3,
  /** 激活码 */
  ACTIVATION_CODE: 4,
  /** 过期桶 */
  BUCKET_EXPIRE: 5,
  /** 管理员发放 */
  ADMIN_GRANT: 6,
  /** 历史迁移 */
  MIGRATION: 7
} as const

export type ValueClawCreditBusinessTypeValue = (typeof ValueClawCreditBusinessType)[keyof typeof ValueClawCreditBusinessType]

/** 额度流水类型 */
export const ValueClawCreditFlowType = {
  /** 发放 */
  ISSUE: 1,
  /** 消耗 */
  CONSUME: 2,
  /** 过期 */
  EXPIRE: 3,
  /** 退回 */
  RETURN: 4,
  /** 调整 */
  ADJUST: 5
} as const

export type ValueClawCreditFlowTypeValue = (typeof ValueClawCreditFlowType)[keyof typeof ValueClawCreditFlowType]

/** GET /valueclaw/credit/balance */
export interface ValueClawCreditBalance {
  /** 总余额（所有有效桶剩余额度之和） */
  totalBalance: number
  /** 直购余额，仅统计 sourceType=1 */
  buyBalance: number
  /** 赠送余额，统计除直购外全部来源 */
  giveBalance: number
  /** 最近到期有效桶的剩余额度 */
  recentBalance: number
  /** 最近到期时间（ISO） */
  recentExpireTime: string
}

/** POST /valueclaw/credit-consume/stat/search 请求体 */
export interface ValueClawCreditConsumeStatSearchBody {
  /** 开始日期，后端按当日 0:00 处理（ISO 或 YYYY-MM-DD） */
  startTime: string
  /** 结束日期，后端按当日 0:00 处理（ISO 或 YYYY-MM-DD） */
  endTime: string
}

/** POST /valueclaw/credit-consume/stat/search 单项 */
export interface ValueClawCreditConsumeStatItem {
  /** 统计日期（ISO 或 YYYY-MM-DD） */
  statDate: string
  /** 当日消耗 token 数 */
  tokenCount: number
  /** 当日消耗额度 */
  consumeAmount: number
}

/** POST /valueclaw/credit/bucket/page 请求体 */
export interface ValueClawCreditBucketPageBody {
  page: number
  pageSize: number
  /** 来源类型筛选，见 ValueClawCreditSourceType */
  sourceType?: ValueClawCreditSourceTypeValue
  /** 排序字段，见 ValueClawCreditBucketPageOrder */
  order?: any[]
}

/** POST /valueclaw/credit/bucket/page 列表单项 */
export interface ValueClawCreditBucketItem {
  id: number
  totalAmount: number
  remainingAmount: number
  /** 过期时间（ISO） */
  expireTime: string
  sourceType: ValueClawCreditSourceTypeValue
  /** 创建时间（ISO） */
  createTime: string
}

/** POST /valueclaw/credit-flow/page 请求体 */
export interface ValueClawCreditFlowPageBody {
  page: number
  pageSize: number
  /** 额度桶 ID 筛选 */
  bucketId?: number
  /** 业务类型筛选，见 ValueClawCreditBusinessType */
  businessType?: ValueClawCreditBusinessTypeValue
}

/** POST /valueclaw/credit-flow/page 列表单项 */
export interface ValueClawCreditFlowItem {
  id: number
  bucketId: number
  flowType: ValueClawCreditFlowTypeValue
  /** 变动额度，发放为正，消耗/过期为负 */
  amount: number
  /** 变动后该桶剩余额度 */
  balanceAfter: number
  businessType: ValueClawCreditBusinessTypeValue
  remark: string
  /** 流水发生时间（ISO） */
  flowTime: string
}
