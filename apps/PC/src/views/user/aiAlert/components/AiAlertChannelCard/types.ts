import type { ChannelType } from '@valulu/enums'
import type { Icon } from '@valulu/svg-library'

export interface AiAlertChannelTagItem {
  label: string
  value: string | number
  /** 标签点击事件携带的字段名；不传时使用卡片级 tagField */
  field?: string
  meta?: Record<string, unknown>
}

export interface AiAlertChannelCardConfig {
  key: ChannelType
  icon: Icon
  title: string
  description: string
  /** 信号标签列表，直接渲染 */
  signalRows: AiAlertChannelTagItem[]
  showMore?: boolean
}

export interface AlertMessageType {
  messageType: number // 消息大类 code（1=机会 2=风险 3=资金）
  userMessageType: number // 消息子类型 code
  channelType: number // 通知渠道 code（1=历史 2=弹窗 3=邮件 4=TG）
  isEnabled: boolean // 渠道是否启用
}
