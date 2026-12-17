export interface TgBotConfigItem {
  id: number
  vsTokenId: number
  symbol: string
  icon: string
  history: boolean // AI追踪
  popUps: boolean // 弹窗通知
  email: boolean // 邮箱通知
  tgBot: boolean // Telegram Bot通知
}
