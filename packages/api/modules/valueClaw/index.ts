import type { PageResult } from '../types/common'
import type {
  ValueClawActivationBody,
  ValueClawAgentStatus,
  ValueClawApiModeValue,
  ValueClawChatBody,
  ValueClawChatResult,
  ValueClawCreateSessionBody,
  ValueClawCreateSessionResult,
  ValueClawCreditBalance,
  ValueClawCreditBucketItem,
  ValueClawCreditBucketPageBody,
  ValueClawCreditConsumeStatItem,
  ValueClawCreditConsumeStatSearchBody,
  ValueClawCreditFlowItem,
  ValueClawCreditFlowPageBody,
  ValueClawFlashSaleItem,
  ValueClawFlashSaleMyRecord,
  ValueClawInterpretationBody,
  ValueClawInterpretationResult,
  ValueClawMessage,
  ValueClawModePresetQuestion,
  ValueClawQuota,
  ValueClawScheduleTask,
  ValueClawScheduleTaskActionBody,
  ValueClawScheduleTaskDetailQuery,
  ValueClawScheduleTaskPageListBody,
  ValueClawScheduleTaskUpdateBody,
  ValueClawSession,
  ValueClawSessionsQuery,
  
  ValueClawTgBinding,
  ValueClawUpdateTitleBody
} from './types'
import { alova } from '../../provider'

export function api_valueClawActivation(data: ValueClawActivationBody) {
  return alova.Post<unknown>('/valueclaw/activation', data)
}

export function api_valueClawAgentStatus() {
  return alova.Get<ValueClawAgentStatus>('/valueclaw/agent/status')
}

export function api_valueClawChat(data: ValueClawChatBody) {
  return alova.Post<ValueClawChatResult>('/valueclaw/chat', data)
}

/** POST 发起解读（信号 / 策略 / 数据） */
export function api_valueClawInterpretations(data: ValueClawInterpretationBody) {
  return alova.Post<ValueClawInterpretationResult>('/valueclaw/interpretations', data)
}

/** POST 创建会话，可绑定模式 */
export function api_valueClawCreateSession(data?: ValueClawCreateSessionBody) {
  return alova.Post<ValueClawCreateSessionResult>('/valueclaw/sessions', data ?? {})
}

export function api_valueClawSessions(params?: ValueClawSessionsQuery) {
  const searchParams = new URLSearchParams()
  if (params?.type)
    searchParams.set('type', params.type)
  if (params?.mode)
    searchParams.set('mode', params.mode)
  const query = searchParams.toString()
  return alova.Get<ValueClawSession[]>(`/valueclaw/sessions${query ? `?${query}` : ''}`)
}

export function api_valueClawDeleteSession(sessionId: number) {
  return alova.Delete<unknown>(`/valueclaw/sessions/${sessionId}`)
}

export function api_valueClawUpdateSessionTitle(sessionId: number, data: ValueClawUpdateTitleBody) {
  return alova.Put<unknown>(`/valueclaw/sessions/${sessionId}/title`, data)
}

export function api_valueClawMessages(sessionId: number) {
  return alova.Get<ValueClawMessage[]>(`/valueclaw/sessions/${sessionId}/messages`)
}

export function api_valueClawScheduleTaskPageList(data: ValueClawScheduleTaskPageListBody) {
  return alova.Post<PageResult<ValueClawScheduleTask>>('/valueclaw/schedule-task/page-list', data)
}

export function api_valueClawScheduleTaskDetail(params: ValueClawScheduleTaskDetailQuery) {
  return alova.Get<ValueClawScheduleTask>(`/valueclaw/schedule-task/detail?taskId=${params.taskId}`)
}

export function api_valueClawScheduleTaskUpdate(data: ValueClawScheduleTaskUpdateBody) {
  return alova.Put<ValueClawScheduleTask>('/valueclaw/schedule-task/update', data)
}

export function api_valueClawScheduleTaskPause(data: ValueClawScheduleTaskActionBody) {
  return alova.Put<unknown>('/valueclaw/schedule-task/pause', data)
}

export function api_valueClawScheduleTaskResume(data: ValueClawScheduleTaskActionBody) {
  return alova.Put<unknown>('/valueclaw/schedule-task/resume', data)
}

export function api_valueClawScheduleTaskCancel(data: ValueClawScheduleTaskActionBody) {
  return alova.Put<unknown>('/valueclaw/schedule-task/cancel', data)
}

/** GET 查询指定模式预设问题 */
export function api_valueClawModePresetQuestions(mode: ValueClawApiModeValue) {
  return alova.Get<ValueClawModePresetQuestion[]>(
    `/valueclaw/mode-preset-questions?mode=${mode}`,
    { cacheFor: 0 }
  )
}

export function api_valueClawQuota() {
  return alova.Get<ValueClawQuota>('/valueclaw/quota', { cacheFor: 0 })
}

export function api_valueClawTgAuthLink() {
  return alova.Get<string>('/valueclaw/tg/auth-link')
}

export function api_valueClawTgBinding() {
  return alova.Get<ValueClawTgBinding>('/valueclaw/tg/binding')
}

export function api_valueClawTgUnbind() {
  return alova.Delete<unknown>('/valueclaw/tg/binding')
}

export function api_valueClawFlashSaleList() {
  return alova.Get<ValueClawFlashSaleItem[]>('/valueclaw/flash-sale/list')
}

export function api_valueClawFlashSaleGrab(saleId: number) {
  return alova.Post<string>(`/valueclaw/flash-sale/${saleId}/grab`)
}

export function api_valueClawFlashSaleMyRecords() {
  return alova.Get<ValueClawFlashSaleMyRecord[]>('/valueclaw/flash-sale/my-records')
}

/** GET 查询额度余额 */
export function api_valueClawCreditBalance() {
  return alova.Get<ValueClawCreditBalance>('/valueclaw/credit/balance', { cacheFor: 0 })
}

/** POST 查询日消耗趋势 */
export function api_valueClawCreditConsumeStatSearch(data: ValueClawCreditConsumeStatSearchBody) {
  return alova.Post<ValueClawCreditConsumeStatItem[]>('/valueclaw/credit-consume/stat/search', data, { shareRequest: false })
}

/** POST 分页查询额度桶 */
export function api_valueClawCreditBucketPage(data: ValueClawCreditBucketPageBody) {
  return alova.Post<PageResult<ValueClawCreditBucketItem>>('/valueclaw/credit/bucket/page', data)
}

/** POST 分页查询额度流水 */
export function api_valueClawCreditFlowPage(data: ValueClawCreditFlowPageBody) {
  return alova.Post<PageResult<ValueClawCreditFlowItem>>('/valueclaw/credit-flow/page', data)
}

export {
  ValueClawAnalyseType,
  ValueClawApiMode,
  ValueClawCreditBusinessType,
  ValueClawCreditFlowType,
  ValueClawCreditSourceType,
  ValueClawMessageRole,
  ValueClawSessionType
} from './types'
export type * from './types'
