export interface SummarizeContent {
  english: string
  chinese: string
  traditional: string
  vietnamese: string
  updateTime: number
}

export interface AiCoinSummarize {
  vsTokenId: string
  symbol: string
  icon: string
  updateTime: number
  bullishRatio: number
  neutralRatio: number
  bearishRatio: number
  bearishContents: SummarizeContent[]
  neutralContents: SummarizeContent[]
  bullishContents: SummarizeContent[]
}
