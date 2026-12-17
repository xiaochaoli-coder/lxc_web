import type { PageResult } from '../types/common'
import type * as Types from './types'
import { alova } from '../../provider'

export function api_getExchangeNotice() {
  return alova.Get<Array<any>>('/account/message/getExchangeNotice')
}

export function api_getExchangeNoticeDetail(id: string) {
  return alova.Get(`/account/message/getExchangeNotice/${id}`)
}

// 注册
export function api_register(data: Types.RegisterParam) {
  return alova.Post<any>('/account/register', data)
}

/** 检测邮箱后缀是否被限制注册（失焦后调用） */
export function api_checkRegisterEmail(params: { email: string }) {
  return alova.Get<Types.CheckRegisterEmailResult>('/account/check-email', { params, cacheFor: 0 })
}

// 获取用户信息
export function api_getAccount(params?: { needMessage: boolean }) {
  return alova.Get<Types.UserInfo>('/account/getAccount', { params })
}

// 删除用户
export function api_deleteAccount(id: string | number) {
  return alova.Post(`/account/${id}/deleteAccount`)
}

// 更新用户信息
export function api_update(data?: Types.UpdateUserParam) {
  return alova.Post('/account/update', data)
}

// 获取子账号列表
export function api_subList(data?: any) {
  return alova.Post('/account/sub-list', data)
}

// 找回密码
export function api_updatePassword(data?: any) {
  return alova.Post('/account/updatePassword', data)
}

export function api_saveAccountInfo(params?: object) {
  return alova.Post('/account/saveAccountInfo', {}, { params })
}

// h5获取版本信息
export function api_getVersionInfo(data?: any) {
  return alova.Post<any>('/account/message/getVersionInfo', data)
}

// app获取版本信息
export function api_getMaxVersionInfo(data?: any) {
  return alova.Post<any>('/account/message/getMaxVersionInfo', data)
}

export function api_getFeaturedMessage(params?: object) {
  return alova.Get<Array<any>>('/account/message/getFeaturedMessage', { params, cacheFor: 0 })
}

// 绑定钱包地址
export function api_bindMateMask(params: { signature: string, address: string }) {
  return alova.Get('/account/bindMateMask', { params, cacheFor: 0 })
}

export function api_getHistoryMessage(data?: Types.HistoryMessageParams) {
  return alova.Post<PageResult<Types.HistoryMessage>>('/account/message/historyPage', data)
}

export function api_aiMessagePage(data?: any) {
  return alova.Post<PageResult>('/account/message/aiMessagePage', data)
}

export function api_getWarnMessage(params?: object) {
  return alova.Get<Array<any>>('/account/message/getWarnMessage', { params, cacheFor: 0 })
}

export function api_getHeatMap(params?: object) {
  return alova.Get<Array<any>>('/account/message/getHeatMap', { params, cacheFor: 0 })
}

export function api_getNewFearGreed(params?: object) {
  return alova.Get<any>('/account/message/getNewFearGreed', { params, cacheFor: 0 })
}

// 绑定手机和邮箱
export function api_bindPhoneEmail(data: object) {
  return alova.Post<any>('/account/bindPhoneEmail', data)
}

export function api_pageVersionInfo(data?: any) {
  return alova.Post('/account/message/pageVersionInfo', data)
}

export function api_page(data?: any) {
  return alova.Post<PageResult>('/account/message/personal-message/page', data)
}

export function api_coin(data: any) {
  return alova.Post<Array<any>>('/account/message/user/pop-up/coin', data)
}

export function api_vipBenefit(data: any) {
  return alova.Post<Array<any>>('/account/message/user/pop-up/vip-benefit', data)
}

export function api_current(params?: object) {
  return alova.Get<any>('/account/message/activity-notice/current', { params })
}

// 查询注册渠道信息
export function api_queryRegisterChannel(params?: object) {
  return alova.Get<any>('/account/channel', { params })
}

// 导出类型（便于使用）
export type * from './types'
