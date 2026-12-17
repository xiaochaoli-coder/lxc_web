import { alova } from '../../provider'

export type WithdrawType = 'subscription' | 'apiTrading' | 'friendTrading'

export type TradingRebateType = 'API_TRADING_REBATE' | 'FRIEND_TRADING_REBATE'

export function isTradingWithdrawType(
  type: WithdrawType
): type is 'apiTrading' | 'friendTrading' {
  return type === 'apiTrading' || type === 'friendTrading'
}

export const WITHDRAW_TYPE_TO_REBATE_TYPE: Record<'apiTrading' | 'friendTrading', TradingRebateType> = {
  apiTrading: 'API_TRADING_REBATE',
  friendTrading: 'FRIEND_TRADING_REBATE'
}

/** GET `/withdraw/chain` 单项 */
export interface WithdrawChainItem {
  chain: string
  showName: string
  fee: number
  minWithdrawAmount: number
  /** 当前用户可用积分余额 */
  pointBalance: number
  /** 多少积分 = 1 USDT */
  pointToUsdtRatio: number
  /** 单笔提现手续费最多可用积分抵扣的百分比 */
  maxDeductPercent: number
  /** 单笔提现手续费最低抵扣百分比，0 表示无下限 */
  deductMinPercent: number
  /** 积分使用步长 */
  pointStep: number
}

/** POST `/withdraw/apply/create` */
export interface WithdrawApplyCreateBody {
  totalAmount: number
  fee: number
  chain: string
  toAddress: string
  /** 使用积分数量；0 或不传表示不使用 */
  usePoints?: number
}

/** POST `/withdraw/apply/page-list` 列表项 */
export interface WithdrawApplyListItem {
  id: number
  applyCode: string
  status: number
  /** 实际到账金额 */
  amount: number
  fee: number
  /** 本次提现抵扣使用的积分数量 */
  deductPoints?: number
  /** 积分折算的手续费抵扣金额 */
  pointDeductAmount?: number
  totalAmount: number
  toAddress: string
  chainShowName?: string
  currency?: string
  applyTime: string
  auditTime?: string | null
}

export interface WithdrawApplyPageListData {
  total: number
  list: WithdrawApplyListItem[]
}

/** POST `/withdraw/trading-rebate/apply/create` */
export interface TradingRebateWithdrawApplyBody extends WithdrawApplyCreateBody {
  rebateType: TradingRebateType
}

export function api_chain(params?: { totalAmount?: number }) {
  return alova.Get<WithdrawChainItem[]>('/withdraw/chain', { params, cacheFor: 0 })
}

export function api_create(data: WithdrawApplyCreateBody) {
  return alova.Post('/withdraw/apply/create', data)
}

export function api_createTradingRebate(data: TradingRebateWithdrawApplyBody) {
  return alova.Post('/withdraw/trading-rebate/apply/create', data)
}

export function api_pageList(data?: object) {
  return alova.Post<WithdrawApplyPageListData>('/withdraw/apply/page-list', data)
}
