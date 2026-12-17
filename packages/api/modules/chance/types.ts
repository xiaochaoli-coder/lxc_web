export interface ListChanceConfigRes {
  id: number
  vsTokenId: number
  symbol: string
  icon: string
  history: boolean // AI追踪
  popUps: boolean // AI预警弹窗
  email: boolean // 邮箱通知
}
