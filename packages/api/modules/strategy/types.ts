export type StrategyMarketType = 'spot' | 'perpetual' | 'delivery'
export type StrategyNavKind = 'backtest' | 'live' | 'blended'

interface Token {
  icon: string
  name: string
  symbol: string
  vsTokenId: string
}

interface TrendItem {
  ts: number
  nav: string
}

interface StrategyCostModel {
  feeBps: string | null
  slippageBps: string | null
}

export interface StrategyPageParams {
  pageNum?: number
  pageSize?: number
  marketType?: StrategyMarketType
  riskLabel?: string
}

export interface StrategyPageResult<T> {
  records: T[]
  total: number
  size: number
  current: number
  pages: number
}

export interface StrategyPerformance {
  navKind: StrategyNavKind | null
  fromTs: number | null
  toTs: number | null
  totalReturn: string | null
  cagr: string | null
  sharpe: string | null
  maxDrawdown: string | null
}

export interface StrategySummary {
  id: string
  name: string
  description: string | null
  riskLabel: string | null
  marketType: StrategyMarketType | null
  performance: StrategyPerformance | null
  providerStatus: string | null
  publishStatus: number
  signalStatus: number
  lastSignalSeq: string | null
  lastSignalTs: number | null
}

export interface StrategyPageSummary extends StrategySummary {
  totalReturn?: string | number | null
  backtestCagr: string | null
  liveSignalDays: number | null
  maxLeverage: string | null
  avgLeverage: string | null
  tokens: Token[]
  winRate: string | null
  maxDrawdown30d: string
  trend: {
    backtest: TrendItem[]
    live: TrendItem[]
  }
}

export interface StrategyDetailParams {
  strategyId: string
}

export interface StrategyVersion {
  id: string
  version: string
  marketType: StrategyMarketType | null
  navKind: StrategyNavKind | null
  costModel: StrategyCostModel | null
  feeBasis: string | null
  maxLeverage: string | null
  avgLeverage: string | null
  failureModes: string | null
  remark: string | null
  changelog: string[] | null
  ruleSpec: string | null
  selfStats: Record<string, unknown> | null
  selfMetrics: Record<string, unknown> | null
}

export interface StrategyCalculatedMetrics {
  source: string
  pointCount: number
  totalReturn: string | null
  maxDrawdown: string | null
}

export interface StrategySymbol {
  symbol: string
  vsTokenId: string
  vsTokenSymbol: string
  vsTokenName: string | null
  vsTokenIcon: string | null
  exchange: string
  marketType: string
  productType: string
  exchangeSymbol: string
  settleCoin: string | null
  contractSize: string | null
}

export interface StrategyDrawdownMetric {
  rate: string | null
  peakTs: number | null
  troughTs: number | null
  recoveryTs: number | null
  durationDays: number | null
}

export interface StrategyAnalyticsMetrics {
  source: string
  asOfTs: number | null
  cagr: string | null
  sharpe: string | null
  maxDrawdown: StrategyDrawdownMetric
  winRate: string | null
  profitFactor: string | null
  sortino: string | null
  strategyTotalReturn: string | null
  benchmarkTotalReturn: string | null
  benchmarkExcessReturn: string | null
  maxDrawdown30d: string
}

export interface StrategyReturnCurvePoint {
  ts: string
  returnRate: string
}

export interface StrategyDrawdownCurvePoint {
  ts: string
  drawdownRate: string
}

export interface StrategyAnalyticsCurve {
  range: '7d' | '30d'
  fromTs: number | null
  toTs: number | null
  returnCurve: StrategyReturnCurvePoint[]
}

export interface StrategyMonthlyReturn {
  month: string
  fromTs: number
  toTs: number
  returnRate: string
}

export interface StrategyAnalytics {
  metrics: StrategyAnalyticsMetrics
  curves: {
    '7d': StrategyAnalyticsCurve
    '30d': StrategyAnalyticsCurve
    'all': StrategyAnalyticsCurve
  }
  drawdownCurve: StrategyDrawdownCurvePoint[]
  monthlyReturns: StrategyMonthlyReturn[]
}

export interface StrategyBacktestWindow {
  startTs: string
  endTs: string
  durationDays: string
}

export interface StrategyRiskScope {
  tokens: Token[]
  maxLeverage: string | null
  backtestWindow: StrategyBacktestWindow | null
  historicalWorstFloatingLoss: StrategyDrawdownMetric
  costModel: StrategyCostModel | null
  feeBasis: string | null
}

export interface StrategyDetailResult {
  summary: StrategyPageSummary
  strategy: StrategySummary
  version?: StrategyVersion
  calculatedMetrics?: StrategyCalculatedMetrics
  symbols: StrategySymbol[]
  analytics?: StrategyAnalytics
  riskScope?: StrategyRiskScope
}
