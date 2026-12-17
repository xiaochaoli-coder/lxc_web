import type { PageQueryParam, PageResult } from '../types/common'
import { alova } from '../../provider'

export interface InviteSummary {
  progress?: number
  total?: number
  vip?: number
  need?: number
  tradingCount?: number
}

export interface InviteFriendInfo {
  email?: string | null
  address?: string | null
  inviteTime: string | number | Date
}

export interface FriendTradingInviteStatistics {
  invitedUserCount: number
  tradingUserCount: number
  tradingAmount: number
}

export interface FriendSubscriptionInviteStatistics {
  invitedUserCount: number
  paidOrderCount: number
}

export interface RebateInviteStatistics {
  friendTrading: FriendTradingInviteStatistics
  friendSubscription: FriendSubscriptionInviteStatistics
}

export function api_getInvitePageFriend(data: PageQueryParam & { order?: unknown }) {
  return alova.Post<PageResult<InviteFriendInfo>>('/partner/invite/pageFriend', data)
}

/** @deprecated 旧邀请汇总，新版页面请用 api_getInviteStatistics */
export function api_getSumInvite() {
  return alova.Get<InviteSummary>('/partner/invite/sumInvite')
}

export function api_getInviteStatistics() {
  return alova.Get<RebateInviteStatistics>('/commission/invite/statistics')
}
