import type { AITrackingMessageType } from '@valulu/enums'
import { alova } from '../../provider'

// 修改AI风险全部开关状态
export function api_setRiskConfigStatus(data: { history: boolean, popUps: boolean, email: boolean }) {
  return alova.Post<any>('/ai-coin/message/config/risk/config/set/status', data)
}

// 获取AI风险配置开关状态
export function api_getRiskConfigStatus() {
  return alova.Get<any>('/ai-coin/message/config/risk/config/status')
}

// 获取AI风险配置分页列表
export function api_getRiskConfigPage(data: { page: number, pageSize: number, search: string, minMarketCap?: number, maxMarketCap?: number }) {
  return alova.Post<any>('/ai-coin/message/config/risk/page', data)
}

// 修改AI机会全部开关状态
export function api_setChanceConfigStatus(data: { history: boolean, popUps: boolean, email: boolean }) {
  return alova.Post<any>('/ai-coin/message/config/chance/config/set/status', data)
}

// 获取AI机会配置开关状态
export function api_getChanceConfigStatus() {
  return alova.Get<any>('/ai-coin/message/config/chance/config/status')
}

// 获取AI机会配置分页列表
export function api_getChanceConfigPage(data: { page: number, pageSize: number, search: string, minMarketCap?: number, maxMarketCap?: number }) {
  return alova.Post<any>('/ai-coin/message/config/chance/page', data)
}

// 修改AI异动全部开关状态
export function api_setFundsConfigStatus(data: { history: boolean, popUps: boolean, email: boolean, tg: boolean }) {
  return alova.Post<any>('/ai-coin/message/config/funds/config/set/status', data)
}

// 获取AI异动配置开关状态
export function api_getFundsConfigStatus() {
  return alova.Get<any>('/ai-coin/message/config/funds/config/status')
}

// 获取AI异动配置分页列表
export function api_getFundsConfigPage(data: { page: number, pageSize: number, search: string, minMarketCap?: number, maxMarketCap?: number }) {
  return alova.Post<any>('/ai-coin/message/config/funds/page', data)
}

export function api_getMarketAnalysisConfigPage(data: { page: number, pageSize: number, search: string }) {
  return alova.Post<any>('/ai-coin/message/config/market-analysis/page', data)
}

export function api_getMarketAnalysisConfigStatus() {
  return alova.Get<any>('/ai-coin/message/config/market-analysis/config/status')
}

export function api_setMarketAnalysisConfigStatus(data: any) {
  return alova.Post<any>('/ai-coin/message/config/market-analysis/config/set/status', data)
}

// 查询当前用户的消息子类型通知渠道配置列表
export function api_getAiMessageChannelConfigList(params: { messageType: AITrackingMessageType | null }) {
  return alova.Get<any>('/ai-coin/message/config/subtype/list', { params })
}

// 修改当前用户的消息子类型通知渠道配置
export function api_setAiMessageChannelConfig(params: any) {
  return alova.Post<any>('/ai-coin/message/config/subtype/save', params)
}

// 导出类型
export type * from './types'
