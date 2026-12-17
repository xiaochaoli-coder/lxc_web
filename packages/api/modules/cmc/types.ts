export interface QueryCoin {
  cmcCoinVoList: Array<any>
  tradeCoins: Array<any>
}

export interface ChainCoin {
  chain: string[]
  coinName: string
  icon: string
  keyword: number
  marketCap: string
  name: string
  percentChange24h: string
  price: string
  symbol: string
  vsTokenId: string
}
