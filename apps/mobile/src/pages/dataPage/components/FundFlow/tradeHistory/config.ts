import type { Time } from '@/components/TimeSelectPopup'

export const TRADE_HISTORY_VARIANTS = {
  fundFlow: {
    flow: true,
    trackPath: '/FundFlow/FundFlowHistory',
    tagListStorageKey: 'fund-flow-history-tags',
    defaultTagList: ['m5', 'm15', 'm30', 'H1', 'H2', 'H4', 'H12', 'H24', 'D3', 'D7', 'D15', 'D30'] as Array<Time>,
    fullScreenTagList: ['m5', 'm15', 'm30', 'H1', 'H2', 'H4', 'H12', 'H24', 'D3', 'D7', 'D15', 'D30'] as Array<Time>,
    subtitleKey: 'fund.netInflowStatisticHistory'
  },
  volume: {
    flow: false,
    trackPath: '/FundFlow/VolumeHistory',
    tagListStorageKey: 'volume-history-tags',
    defaultTagList: ['m5', 'm15', 'm30', 'H1', 'H2', 'H4', 'H12', 'H24', 'D3', 'D7', 'D15', 'D30'] as Array<Time>,
    fullScreenTagList: ['m5', 'm15', 'm30', 'H1', 'H2', 'H4', 'H12', 'H24', 'D3', 'D7', 'D15', 'D30'] as Array<Time>,
    subtitleKey: 'fund.fundVolumeHist'
  }
} as const

export type TradeHistoryVariantKey = keyof typeof TRADE_HISTORY_VARIANTS

export type TradeHistoryVariantConfig = (typeof TRADE_HISTORY_VARIANTS)[TradeHistoryVariantKey]
