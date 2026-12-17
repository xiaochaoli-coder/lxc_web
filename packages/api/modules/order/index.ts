import type { PageOrderQueryParam } from '../types/common'
import type * as Types from './types'
import { alova } from '../../provider'

// export function api_info(data?: any) {
//   return alova.Post<Types.Order>('/order/info', data)
// }

// 获取会员产品选择页面
export function api_getVipProducts() {
  return alova.Get<{ productList: Types.VipProduct[] }>('/vs-order/vip-product-choose-page')
}

// 获取 ValueClaw 额度商品选择页
export function api_getValueClawCreditProducts() {
  return alova.Get<{ productList: Types.ValueClawCreditProduct[] }>('/vs-order/valueclaw-credit/product-choose-page')
}

// 创建 ValueClaw 额度订单
export function api_createValueClawCreditOrder(data: Types.ValueClawCreditCreateOrderParams) {
  return alova.Post<Types.CreateOrderRes>('/vs-order/valueclaw-credit/create', data)
}

// 创建订单
export function api_createOrder(data: Types.CreateOrderParams) {
  return alova.Post<Types.CreateOrderRes>('/vs-order/create', data)
}

// 获取支付链
export function api_getPayChain(productId: string | number, currency: string) {
  console.log('获取支付链-----', currency)
  return alova.Get<Types.PayChain[]>(`/vs-order/pay-chain?productId=${productId}&currency=${currency}`)
}

// 支付订单
// export function api_payOrder(data: Types.PayOrderParams) {
//   return alova.Post<Types.PayOrderRes>('/vs-order/pay', data)
// }

// 取消订单
export function api_cancelOrder(orderCode: string) {
  return alova.Put(`/vs-order/cancel?orderCode=${orderCode}`)
}

// 获取订单详情
export function api_getOrderDetail(orderCode: string) {
  return alova.Get<Types.GetOrderDetailRes>(`/vs-order/detail?orderCode=${orderCode}`)
}

// 订单列表分页
export function api_orderListPage(data: PageOrderQueryParam & { status: string | number }) {
  return alova.Post<Types.OrderListRes[]>(`/vs-order/page-list`, data)
}

// 订单列表
export function api_orderList(params: { status: string | number, orderCodeCursor: string }) {
  return alova.Get<Types.OrderListRes[]>(`/vs-order/list`, { params })
}

// 获取订单状态
export function api_getOrderStatus(orderCode: string) {
  return alova.Get<number>(`/vs-order/status?orderCode=${orderCode}`)
}

// 订单取消原因收集
export function api_orderCancelReason(data: any) {
  return alova.Post<any>(`/vs-order-feedback/report-fail`, data)
}

/**
 * 近期他人订阅/VIP 购买动态列表（单次拉取）。
 * TODO: 与 Knife4j 文档核对最终 GET path；若为 WebSocket/SSE 等实时方案再行替换调用方式。
 */
export function api_getVipRecentPurchases() {
  return alova.Get<Types.VipRecentPurchaseItem[]>(`/vs-order/recent-broadcast-list`)
}

// 导出类型
export type * from './types'
