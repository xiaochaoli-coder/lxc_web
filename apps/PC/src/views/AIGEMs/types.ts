export enum AIScoreType {
  AI_SCORE = 'AIScore',
  SCORE_CHANGES = 'scoreChange',
  RISK_LEVEL = 'riskLevel'
}

export enum HistoricalPricesType {
  PRICE = 'price',
  ATH = 'ATH',
  ATL = 'ATL',
  MARK_TIME = 'markTime',
  MARK_PRICE = 'markPrice',
  MAX_GAIN = 'maxGain',
  MAX_LOSS = 'maxLoss',
  DRAWDOWN = 'drawdown'
}

export enum PriceChangesType {
  H1 = 'percentChange1h',
  H24 = 'percentChange24h',
  D7 = 'percentChange7d',
  D30 = 'percentChange30d',
  D60 = 'percentChange60d',
  D90 = 'percentChange90d'
}

export enum HoldingCostType {
  HOLDING_COST = 'holdingCost',
  COST_CHANGE = 'costChange',
  DEVIATION = 'deviation'
}

export enum MarketCapType {
  MARKET_CAP = 'marketCap',
  CIRCULATION_RATE = 'circulationRate'
}

export enum OnChainAddressType {
  ACTIVE_ADDRESSES = 'activeAddresses',
  NEW_ADDRESSES = 'newAddresses'
}

export enum PublicSentimentType {
  LONG = 'long',
  SHORT = 'short'
}

export type TagValue = AIScoreType
  | HistoricalPricesType
  | PriceChangesType
  | HoldingCostType
  | MarketCapType
  | OnChainAddressType
  | PublicSentimentType
