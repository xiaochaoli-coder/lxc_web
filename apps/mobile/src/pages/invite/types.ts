import type { RebateType } from '@valulu/api/commission'

export type InviteRebateType = 'apiTrade' | 'friendTrade' | 'subscription'

export type MainTab = 'invite' | 'rebate'

export type RecordTab = 'invite' | 'rebate'

export const INVITE_TYPE_TO_REBATE_TYPE: Record<InviteRebateType, RebateType> = {
  apiTrade: 'API_TRADING_REBATE',
  friendTrade: 'FRIEND_TRADING_REBATE',
  subscription: 'FRIEND_SUBSCRIPTION_REBATE'
}

export const INVITE_REBATE_TABS: Array<{
  type: InviteRebateType
  titleKey: string
}> = [
  {
    type: 'apiTrade',
    titleKey: 'route.MyTrade'
  },
  {
    type: 'friendTrade',
    titleKey: 'route.FriendTrade'
  },
  {
    type: 'subscription',
    titleKey: 'route.FriendSubscription'
  }
]
