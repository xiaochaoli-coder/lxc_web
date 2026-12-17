import type { TradeApiAssetTrendResult, TradeApiOverviewPageResult, TradeApiOverviewResult } from '@valulu/api/tradeApi'

export type AssetUnit = 'USDT' | 'BTC'
export type HoldingsTab = 'spot' | 'futures' | 'operation'
export type TrendRange = 7 | 30

export interface OverviewAccount extends TradeApiOverviewPageResult {}

export interface AssetOverviewData extends TradeApiOverviewResult {}

export interface AssetTrendPoint extends TradeApiAssetTrendResult {}
