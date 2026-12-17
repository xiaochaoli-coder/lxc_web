/**
 * AIChatDialog 静态配置常量。
 * 集中维护弹窗默认/极限尺寸、创建对话默认标题、SSE 事件名与 data JSON 键名、输入长度等。
 */

/** 默认选中的会话：文档列表为更新时间倒序，`first` 为最近活跃；`last` 为数组最旧一条 */
export type ConversationPickStrategy = 'first' | 'last'

export const DEFAULT_CONVERSATION_PICK_STRATEGY: ConversationPickStrategy = 'first'

/**
 * 弹窗宽度 ≥ 此值（px）时侧栏始终展开，header 不显示会话列表切换；
 * 低于此值时可完全收起侧栏（不占宽），仅通过 header 按钮展开/收起。
 * 取 4 的倍数。
 */
export const AI_CHAT_SIDEBAR_BREAKPOINT_WIDTH = 560

/** 含侧栏时主区仍需可读，总宽不低于 480px（4 的倍数） */
export const AI_CHAT_MIN_WIDTH = 560

/** 弹窗默认宽度：与 {@link AI_CHAT_MIN_WIDTH} 一致，避免首次打开窄于可拉伸下限 */
export const AI_CHAT_DEFAULT_WIDTH = AI_CHAT_MIN_WIDTH

/** 弹窗默认高度（与初始 pos 计算一致；略高以便起始页主视觉 + 推荐提问少滚动） */
export const AI_CHAT_DEFAULT_HEIGHT = 700
export const AI_CHAT_MAX_WIDTH = 1600
export const AI_CHAT_MIN_HEIGHT = 320
export const AI_CHAT_MAX_HEIGHT = 960

/** 创建/修改对话标题时与接口一致的上限（字符） */
export const AI_CHAT_CONVERSATION_TITLE_MAX = 100

/**
 * 测试用静态欢迎语（已弃用：消息区仅展示接口 `/load` 与流式回复，勿再注入首条 bot 气泡）。
 * 保留注释便于回溯文案。
 *
 * export const AI_CHAT_WELCOME_CONTENT = '您好！我是 ValueBot，您的专属智能投资助手。...'
 */

/** 用户问题最大长度（前端约束；后端文档上限 10000，此处默认更严，可按产品改） */
export const AI_CHAT_USER_QUESTION_MAX_LENGTH = 10000

/**
 * 打开弹窗、尚无用户消息时请求 `/recommend-questions` 的占位 `user_question` 文案见 `aiChatDialog.openRecommendSeedQuestion`。
 */

/**
 * 消息区距底部超过该值（px）视为用户在查看历史；
 * 此时推荐骨架出现或推荐结果返回后**不**再自动滚到底。
 */
export const AI_CHAT_RECOMMEND_AUTO_SCROLL_SUPPRESS_PX = 80

/**
 * 智能客服 SSE（`text/event-stream`）与后端约定的可配置项。
 * - `id:` 行可选。
 * - 后端示例：`event: note` / `message` / `done`，`data:` 为单行 JSON，正文在 `data` 字段。
 *
 * ```text
 * event: note
 * data: {"data": "Analyzing..."}
 * event: message
 * data: {"data": "片段"}
 * event: done
 * data: {"data": "finished"}
 * ```
 */
export const AI_CHAT_SSE_CONFIG = {
  events: {
    /** 过程提示，默认不拼入最终回答气泡（可接 onNote 做状态展示） */
    note: 'note',
    /** 回答正文增量，JSON `data` 字段拼入界面 */
    message: 'message',
    done: 'done',
    error: 'error'
  },
  dataKeys: {
    /** `note` / `message` / `done` 等 JSON 内承载字符串的键名（后端为 `data`） */
    messagePayload: 'data',
    errorCode: 'code',
    errorMessage: 'message'
  },
  /** 预留：非文本附件类型判别（当前流式协议未使用） */
  attachmentKinds: {
    link: 'link'
  }
} as const

export type AIChatSseEventName
  = (typeof AI_CHAT_SSE_CONFIG.events)[keyof typeof AI_CHAT_SSE_CONFIG.events]
