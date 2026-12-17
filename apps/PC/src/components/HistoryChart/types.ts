export enum ChartType {
  LINE,
  BAR
}

export interface Props {
  chartType?: ChartType
  timeParticle: string
  data?: any[] // api_fundTradeHistoryTotal
  loading?: boolean
  flow: boolean // true 资金流，false 交易量
}

export interface ChartProps {
  chartType: ChartType
  timeList: string[]
  particleList: string[]
  priceList: string[]
}
