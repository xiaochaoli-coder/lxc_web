import type { CustomSignalType } from '@valulu/enums'

export interface CoinKeywordItem {
  coinName: string
  icon: string
  keyword: number | string
  marketCap: string
  percentChange24h: string
  price: string
  symbol: string
  vsTokenId: string
}

export interface ContractAddress {
  contractAddress: string
  chainName: string
  holderCount: string
  transCount: string
  issueDate: number
  precision: string
  totalSupply: string
  coinKey: string
}

export interface ExchangeCoinInfo {
  coinName: string
  symbol: string
  oldSymbol: string
  icon: string
  keyword: number
  price: string
  highPrice: string
  lowPrice: string
  isCmc: boolean
  marketCapDominance: string
  volume24h: string
  volumeChange24h: string
  percentChange1h: string
  percentChange24h: string
  percentChange7d: string
  percentChange30d: string
  percentChange60d: string
  percentChange90d: string
  marketCap: string
  totalSupply: string
  circulationSupply: string
  maxSupply: string
  contractAddresses?: ContractAddress[]
  cost: string
  preCost: string
  costChart: boolean
  favor: boolean
  mockTrade: boolean
}

export interface HoldingItem {
  address: string
  label: {
    labelName: string
    iconUrl: string
    isContract: boolean
    exchangeSymbol: string
    labelType: string
    reliability: string
    nativeLabelName: string
  }
  balance: string
  price: string
  profit: string
  cost: string
  preCost: string
  chainName: string
  vipLimit: boolean
}

// 链上大额转账配置
export interface OnChainTrackingConfig {
  id?: string | null
  type: CustomSignalType // 1:代币; 2:地址
  keyword?: number | string // 代币vsTokenId
  keywords?: string[] // 地址类型多币种关键字数组
  symbol?: string // 代币symbol
  icon?: string // 代币图标
  address?: string // 地址
  addressKeywords?: Array<{ keyword: number, symbol: string, icon: string }> // 地址关联的代币
  coinKeyword?: { keyword: number, symbol: string, icon: string } // 代币信息
  minAmount: number | string // 最小金额
  maxAmount?: number | string // 最大金额
  popUps: boolean // 弹窗通知
  email: boolean // 邮件通知
  status: boolean // 状态
}

// 链上大额转账列表项
export interface OnChainTrackingItem {
  id: string
  type: CustomSignalType // 1:代币; 2:地址
  keyword?: number
  symbol?: string
  icon?: string
  address?: string
  addressKeywords?: Array<{ keyword: number, icon: string }>
  coinKeyword?: { keyword: number, symbol: string, icon: string }
  minAmount: number
  maxAmount?: number
  popUps: boolean
  email: boolean
  status: boolean
  createTime: number
  updateTime: number
}

export interface TagsItem {
  id: string
  keyword: number
  symbol: string
  address: string
  tagKeys: string[]
  tags: {
    [chainKey: string]: {
      chain: string
      tag: string
      symbol: string
      icon: string
      desc: string
      open: boolean
      updateTime: string
    }
  }
}
