import { alova } from '../../provider'

// 获取TG Bot绑定状态
export function api_getTgBotBindStatus() {
  return alova.Get<any>('/user-tg-bot/bind-status')
}

// 初始化TG Bot绑定
export function api_initTgBotBind(parmas: { botToken: string }) {
  return alova.Post<any>('/user-tg-bot/init-bind', parmas)
}

// 验证TG Bot绑定
export function api_verifyTgBotBind(parmas: { botToken: string }) {
  return alova.Post<any>('/user-tg-bot/bind', parmas)
}

// 解绑TG Bot
export function api_unbindTgBotBind(params: { botId: string }) {
  return alova.Post<any>('/user-tg-bot/unbind', params)
}

// 获取TG Bot绑定列表
export function api_getTgBotBindList(parmas: { pageNum: number, pageSize: number }) {
  return alova.Get<any>(`/user-tg-bot/list?pageNum=${parmas.pageNum}&pageSize=${parmas.pageSize}`)
}
// 编辑TG Bot
export function api_editTgBotBind(parmas: { botId: string, newName: string }) {
  return alova.Post<any>('/user-tg-bot/rename', parmas)
}
// 获取指定消息类型的TG Bot绑定状态
export function api_getTgBotBindStatusByMessageType(params: { messageType: number }) {
  return alova.Get<any>(`/user-tg-bot/message-type-bound?messageType=${params.messageType}`)
}
// 解绑指定消息类型的TG Bot
export function api_unbindTgBotBindByMessageType(params: { messageType: number }) {
  return alova.Post<any>(`/user-tg-bot/message-type-unbind?messageType=${params.messageType}`)
}
// 绑定指定消息类型的TG Bot
export function api_bindTgBotByMessageType(params: { messageType: number, tgBotId: string }) {
  return alova.Post<any>('/user-tg-bot/message-type-bind', params)
}
// 导出类型
export type * from './types'
