import type * as Types from './types'
import { alova } from '../../provider'

// 获取交易API列表
export function api_getTradeApiList(params?: {
  exchange?: string
  page?: number
  pageSize?: number
}) {
  return alova.Get<Types.TradeApiOverviewListResult>('/exchange-credential/list', { params })
}
// 获取交易API概览列表
export function api_getTradeApiOverviewList(params?: {
  exchange?: string
}) {
  return alova.Get<any>('/exchange-credential/switch-list', { params })
}
// 设置默认
export function api_setDefaultTradeApi(data: { id: string }) {
  return alova.Post<any>('/exchange-credential/set-default', data)
}
// 修改交易API名称
export function api_editTradeApiName(data: { id: string, label?: string }) {
  return alova.Put<any>('/exchange-credential/update', data)
}
// 删除交易API
export function api_deleteTradeApi(data: { id: string }) {
  return alova.Delete<any>(`/exchange-credential/${data.id}`)
}
// 获取交易密码设置状态
export function api_getTradeApiSecurityStatus() {
  return alova.Get<Types.TradeApiSecurityStatus>('/trade-password/status')
}
// 校验交易密码，获取短效 token
export function api_verifyTradePassword(data: { password: string }) {
  return alova.Post<Types.TradePasswordVerifyResult>('/trade-password/verify', data)
}
// 设置交易密码
export function api_setTradePassword(data: { password: string, confirmPassword: string }) {
  return alova.Post<any>('/trade-password/set', data)
}
// 修改交易密码
export function api_editTradePassword(data: { oldPassword: string, newPassword: string, confirmPassword: string }) {
  return alova.Post<any>('/trade-password/change', data)
}
// 删除交易密码 
export function api_deleteTradePassword(data: { password: string }) {
  return alova.Post<any>('/trade-password/delete', data)
}
// 重置交易密码
export function api_resetTradePassword(data: { verifyCode: string, newPassword: string, confirmPassword: string }) {
  return alova.Post<any>('/trade-password/reset', data)
}
// 发送重置密码邮箱验证码
export function api_sendResetPasswordEmailCode() {
  return alova.Post<any>('/trade-password/send-reset-code')
}
// 智能粘贴解析
export function api_intelligentParsing(data: { rawText: string }) {
  return alova.Post<Types.TradeApiIntelligentParsingResult>('/exchange-credential/parse', data)
}
// 绑定API
export function api_bindTradeApi(data: Types.TradeApiBindParams) {
  return alova.Post<any>('/exchange-credential/bind', data)
}
// FastApi 发起授权
export function api_startFastApi(data: Types.FastApiStartParams) {
  return alova.Post<Types.FastApiStartResult>('/exchange-credential/fast-api/start', data)
}
// FastApi 回跳结果确认
export function api_confirmFastApiRedirect(data: Types.FastApiRedirectConfirmParams) {
  return alova.Post<any>('/exchange-credential/fast-api/redirect-confirm', data)
}
// FastApi 授权状态查询
export function api_getFastApiStatus(params: { serialNo: string }) {
  return alova.Get<Types.FastApiStatusResult>('/exchange-credential/fast-api/status', { params })
}
// 获取交易API概览
export function api_getTradeApiOverview(params: { credentialId: number | string | null }) {
  return alova.Get<Types.TradeApiOverviewResult>(`trade/asset/overview?credentialId=${params.credentialId}`)
}
// 获取交易API资产走势图
export function api_getTradeApiAssetTrend(params: { credentialId: number | string | null, days: number }) {
  return alova.Get<Types.TradeApiAssetTrendResult[]>(`/trade/asset/trend?credentialId=${params.credentialId}&days=${params.days}`)
}
// 获取api对应的持仓
export function api_getTradeApiHoldingPage(params: {
  spotPage?: number
  spotPageSize?: number
  spotSortField?: string
  spotSortAsc?: boolean
  futuresPage?: number
  futuresPageSize?: number
  futuresSortField?: string
  futuresSortAsc?: boolean
  credentialId: number | string | null
}) {
  return alova.Get<Types.TradeApiHoldingResult>('/trade/asset/holdings', { params })
}

export function api_getFuturesPositionsByToken(params: Types.FuturesTokenPositionParams) {
  return alova.Get<Types.FuturesTokenPositionItem[]>('/trade/asset/futures/positions', { params })
}

export function api_getFuturesHistoryPositions(params: Types.FuturesHistoryPositionParams) {
  return alova.Get<Types.FuturesHistoryPositionItem[]>('/trade/asset/futures/history-positions', { params })
}

// 获取api对应的操作记录
export function api_getTradeApiOperationRecordPage(params: {
  credentialId?: number | string | null
  page?: number
  pageNum?: number
  pageSize?: number
  type?: number | string
  symbol?: string
  startTime?: string
  endTime?: string
}) {
  return alova.Get<Types.TradeApiOperationRecordResult>('/trade/record/list', { params })
}

// 导出类型
export type * from './types'
