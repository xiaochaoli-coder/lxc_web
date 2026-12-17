import { alova } from '../../provider'

/** GET `/vs-point/deduct/config` 指定商品下单页积分抵扣配置 */
export interface PointDeductConfig {
  balance: number
  /** 多少积分 = 1 USDT */
  pointToUsdtRatio: number
  /** 单笔订单最多可抵扣百分比 */
  maxDeductPercent: number
}

export function api_pointDeductConfig(bizType: number, productId: string | number) {
  return alova.Get<PointDeductConfig>('/vs-point/deduct/config', {
    params: { bizType, productId }
  })
}

export function api_pointAccountInfo() {
  return alova.Get('/vs-point/account/info')
}

export function api_pointAccountFlowPage(data: any) {
  return alova.Post('/vs-point/account/flow-page', data)
}

export function api_pointSignDo() {
  return alova.Post('/vs-point/sign/do')
}

export function api_pointSignCalendar(params?: any) {
  return alova.Get<any>('/vs-point/sign/calendar', { params })
}

export function api_pointTaskList() {
  return alova.Get('/vs-point/task/list')
}

export interface PointTaskStayStartBody {
  taskKey: string
}

export interface PointTaskStayStartData {
  stayToken: string
  staySeconds: number
}

export function api_pointTaskStayStart(data: PointTaskStayStartBody) {
  return alova.Post('/vs-point/task/stay/start', data) as Promise<PointTaskStayStartData>
}

export interface PointTaskStayEndBody {
  taskKey: string
  stayToken: string
}

export function api_pointTaskStayEnd(data: PointTaskStayEndBody) {
  return alova.Post('/vs-point/task/stay/end', data)
}

export interface PointTaskCompleteBody {
  taskKey: string
}

export function api_pointTaskComplete(data: PointTaskCompleteBody) {
  return alova.Post('/vs-point/task/complete', data)
}
