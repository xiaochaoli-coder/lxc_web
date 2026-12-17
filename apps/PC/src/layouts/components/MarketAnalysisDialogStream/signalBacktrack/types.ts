export type BacktrackTone = 'bull' | 'bear' | 'neutral'

export interface BacktrackSignalSegment {
  text: string
  tone: BacktrackTone | 'missing'
}

export interface BacktrackCoinRow {
  symbol: 'BTC' | 'ETH'
  signalChain: BacktrackSignalSegment[]
  klinePoints: number[]
  dailyChange: string
  conclusionRatio: string
}

export interface BacktrackDayItem {
  dateKey: string
  dateLabel: string
  weekdayLabel: string
  isToday?: boolean
  rows: BacktrackCoinRow[]
}
