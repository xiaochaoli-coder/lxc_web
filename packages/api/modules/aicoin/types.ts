export interface AIConfigItem {
  id: number
  vsTokenId: number
  symbol: string
  icon: string
  history: boolean // AI追踪
  popUps: boolean // 弹窗通知
  email: boolean // 邮箱通知
  tg: boolean // Telegram Bot通知
  tgDedup: boolean // Telegram Bot消息去重
}

export interface AIConfigPageRes {
  list: AIConfigItem[]
  total: number
}

export interface AIConfigStatusRes {
  history: boolean
  popUps: boolean
  email: boolean
  tg: boolean
  tgDedup: boolean
}
