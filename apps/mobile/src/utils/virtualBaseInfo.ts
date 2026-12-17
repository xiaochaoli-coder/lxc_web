import { likeBTC, likeETH } from './index'

export type ChainSeries = 'BTC' | 'EVM' | 'TRON'

export interface ChainInfo {
  chainName: string
  coinName: string
  symbol: string
  coinKey: string
  icon: string
  blockIcon: string
  nonNft?: boolean // nft流水页签是否支持代币切换
}

export const sortedChainList = [
  'BTC',
  'ETH',
  'TRON',
  'BSC',
  'Polygon',
  'Dogecoin',
  'Litecoin',
  'BitcoinCash',
  'Dash',
  'KCC',
  'Arbitrum',
  'Optimism',
  'Base',
  'Avalanche',
  'zkSync',
  'Scroll',
  'Fantom',
  'Blast',
  'Linea',
  'Core',
  'Manta'
] // 链列表的展示顺序

export function sortChain(chainNames: string[]) {
  return sortedChainList.filter(chainName => chainNames.includes(chainName))
}

export const baseChainList: ChainInfo[] = [
  {
    chainName: 'BTC',
    coinName: 'BTC',
    symbol: 'BTC',
    coinKey: 'BTC_BTC',
    icon: new URL(`@/assets/images/chainIcon/btc.svg`, import.meta.url).href,
    blockIcon: new URL(`@/assets/images/chainIcon/block-btc.webp`, import.meta.url).href
  },
  {
    chainName: 'ETH',
    coinName: 'ETH',
    symbol: 'ETH',
    coinKey: 'ETH_ETH',
    icon: new URL(`@/assets/images/chainIcon/eth.svg`, import.meta.url).href,
    blockIcon: new URL(`@/assets/images/chainIcon/block-eth.webp`, import.meta.url).href,
    nonNft: true
  },
  {
    chainName: 'TRON',
    coinName: 'TRX',
    symbol: 'TRX',
    coinKey: 'TRON_TRX',
    icon: new URL(`@/assets/images/chainIcon/tron.svg`, import.meta.url).href,
    blockIcon: new URL(`@/assets/images/chainIcon/block-tron.webp`, import.meta.url).href
  },
  {
    chainName: 'BSC',
    coinName: 'BNB',
    symbol: 'BNB',
    coinKey: 'BSC_BNB',
    icon: new URL(`@/assets/images/chainIcon/bsc.svg`, import.meta.url).href,
    blockIcon: new URL(`@/assets/images/chainIcon/block-bsc.webp`, import.meta.url).href
  },
  {
    chainName: 'KCC',
    coinName: 'KCS',
    symbol: 'KCS',
    coinKey: 'KCC_KCS',
    icon: new URL(`@/assets/images/chainIcon/kcc.svg`, import.meta.url).href,
    blockIcon: new URL(`@/assets/images/chainIcon/block-kcc.webp`, import.meta.url).href,
    nonNft: true
  },
  {
    chainName: 'Polygon',
    coinName: 'MATIC',
    symbol: 'POL',
    coinKey: 'Polygon_MATIC',
    icon: new URL(`@/assets/images/chainIcon/polygon.svg`, import.meta.url).href,
    blockIcon: new URL(`@/assets/images/chainIcon/block-polygon.webp`, import.meta.url).href
  },
  {
    chainName: 'Dogecoin',
    coinName: 'DOGE',
    symbol: 'DOGE',
    coinKey: 'Dogecoin_DOGE',
    icon: new URL(`@/assets/images/chainIcon/dogecoin.svg`, import.meta.url).href,
    blockIcon: new URL(`@/assets/images/chainIcon/block-doge.webp`, import.meta.url).href
  },
  {
    chainName: 'Litecoin',
    coinName: 'LTC',
    symbol: 'LTC',
    coinKey: 'Litecoin_LTC',
    icon: new URL(`@/assets/images/chainIcon/litecoin.svg`, import.meta.url).href,
    blockIcon: new URL(`@/assets/images/chainIcon/block-litecoin.webp`, import.meta.url).href
  },
  {
    chainName: 'BitcoinCash',
    coinName: 'BCH',
    symbol: 'BCH',
    coinKey: 'BitcoinCash_BCH',
    icon: new URL(`@/assets/images/chainIcon/bitcoin-cash.svg`, import.meta.url).href,
    blockIcon: new URL(`@/assets/images/chainIcon/block-bitcoincash.webp`, import.meta.url).href
  },
  {
    chainName: 'Dash',
    coinName: 'DASH',
    symbol: 'DASH',
    coinKey: 'Dash_DASH',
    icon: new URL(`@/assets/images/chainIcon/dash.svg`, import.meta.url).href,
    blockIcon: new URL(`@/assets/images/chainIcon/block-dash.webp`, import.meta.url).href
  },
  {
    chainName: 'Arbitrum',
    coinName: 'ETH',
    symbol: 'ETH',
    coinKey: 'Arbitrum_ETH',
    icon: new URL(`@/assets/images/chainIcon/arbitrum.svg`, import.meta.url).href,
    blockIcon: new URL(`@/assets/images/chainIcon/block-arbitrum.webp`, import.meta.url).href,
    nonNft: true
  },
  {
    chainName: 'Optimism',
    coinName: 'ETH',
    symbol: 'ETH',
    coinKey: 'Optimism_ETH',
    icon: new URL(`@/assets/images/chainIcon/optimism.svg`, import.meta.url).href,
    blockIcon: new URL(`@/assets/images/chainIcon/block-optimism.webp`, import.meta.url).href,
    nonNft: true
  },
  {
    chainName: 'Base',
    coinName: 'ETH',
    symbol: 'ETH',
    coinKey: 'Base_ETH',
    icon: new URL(`@/assets/images/chainIcon/base.svg`, import.meta.url).href,
    blockIcon: new URL(`@/assets/images/chainIcon/block-base.webp`, import.meta.url).href,
    nonNft: true
  },
  {
    chainName: 'Avalanche',
    coinName: 'AVAX',
    symbol: 'AVAX',
    coinKey: 'Avalanche_AVAX',
    icon: new URL(`@/assets/images/chainIcon/avalanche.svg`, import.meta.url).href,
    blockIcon: new URL(`@/assets/images/chainIcon/block-avalanche.webp`, import.meta.url).href,
    nonNft: true
  },
  {
    chainName: 'Blast',
    coinName: 'ETH',
    symbol: 'ETH',
    coinKey: 'Blast_ETH',
    icon: new URL(`@/assets/images/chainIcon/blast.svg`, import.meta.url).href,
    blockIcon: new URL(`@/assets/images/chainIcon/block-blast.webp`, import.meta.url).href,
    nonNft: true
  },
  {
    chainName: 'zkSync',
    coinName: 'ETH',
    symbol: 'ETH',
    coinKey: 'zkSync_ETH',
    icon: new URL(`@/assets/images/chainIcon/zkSync.svg`, import.meta.url).href,
    blockIcon: new URL(`@/assets/images/chainIcon/block-zkSync.webp`, import.meta.url).href,
    nonNft: true
  },
  {
    chainName: 'Scroll',
    coinName: 'ETH',
    symbol: 'ETH',
    coinKey: 'Scroll_ETH',
    icon: new URL(`@/assets/images/chainIcon/scroll.svg`, import.meta.url).href,
    blockIcon: new URL(`@/assets/images/chainIcon/block-scroll.webp`, import.meta.url).href,
    nonNft: true
  },
  {
    chainName: 'Fantom',
    coinName: 'FTM',
    symbol: 'FTM',
    coinKey: 'Fantom_FTM',
    icon: new URL(`@/assets/images/chainIcon/fantom.svg`, import.meta.url).href,
    blockIcon: new URL(`@/assets/images/chainIcon/block-fantom.webp`, import.meta.url).href,
    nonNft: true
  },
  {
    chainName: 'Linea',
    coinName: 'ETH',
    symbol: 'ETH',
    coinKey: 'Linea_ETH',
    icon: new URL(`@/assets/images/chainIcon/linea.svg`, import.meta.url).href,
    blockIcon: new URL(`@/assets/images/chainIcon/block-linea.webp`, import.meta.url).href,
    nonNft: true
  },
  {
    chainName: 'Core',
    coinName: 'CORE',
    symbol: 'CORE',
    coinKey: 'Core_CORE',
    icon: new URL(`@/assets/images/chainIcon/core.svg`, import.meta.url).href,
    blockIcon: new URL(`@/assets/images/chainIcon/block-core.webp`, import.meta.url).href,
    nonNft: true
  },
  {
    chainName: 'Manta',
    coinName: 'ETH',
    symbol: 'ETH',
    coinKey: 'Manta_ETH',
    icon: new URL(`@/assets/images/chainIcon/manta.svg`, import.meta.url).href,
    blockIcon: new URL(`@/assets/images/chainIcon/block-manta.webp`, import.meta.url).href,
    nonNft: true
  },
  {
    chainName: 'SOL',
    coinName: 'SOL',
    symbol: 'SOL',
    coinKey: 'SOL_SOL',
    icon: new URL(`@/assets/images/chainIcon/solana.webp`, import.meta.url).href,
    blockIcon: '',
    nonNft: true
  }
]

// BTC的usdt 的coinInfo
export const BTCUsdtCoinInfo = {
  chainName: 'BTC',
  coinName: 'USDT',
  symbol: 'USDT',
  coinKey: 'BTC_USDT',
  icon: new URL(`@/assets/images/chainIcon/usdt.svg`, import.meta.url).href
}

export function getChainInfo(chainName: string): ChainInfo {
  return baseChainList.find(item => item.chainName === chainName)!
}

// 通过链名获取链的Icon
export function getChainIcon(chainName: string) {
  let iconUrl
  baseChainList.forEach(val => {
    if (val.chainName === chainName) {
      iconUrl = val.icon
    }
  })
  return iconUrl
}

// 更专业的链名
export function chainNamePlus(chainName: string) {
  let prefix = chainName
  switch (chainName) {
    case 'BTC':
      prefix = 'Bitcoin'
      break
    case 'ETH':
      prefix = 'Ethereum'
      break
    case 'BSC':
      prefix = 'BNB Chain'
      break
    case 'Arbitrum':
      prefix = 'Arbitrum One'
      break
    case 'Avalanche':
      prefix = 'Avalanche-C'
      break
    case 'zkSync':
      prefix = 'zkSync Era'
      break
    case 'Manta':
      prefix = 'Manta Pacific'
      break
  }
  return prefix
}

// 当前的coinkey是否是当前链的本币
export function isSelfCoin(chainName: string, coinKey: string) {
  const chainInfo = baseChainList.filter(val => val.chainName === chainName)[0]
  return chainInfo?.coinKey === coinKey
}

// 根据链名获取当前链的代币合约名称（默认20系）
export function getContractName(chainName: string, num?: string) {
  let series
  if (num) {
    series = num
  } else {
    series = '20'
  }

  if (chainName === 'TRON') {
    return `TRC-${series}`
  } else if (chainName === 'BSC') {
    return `BEP-${series}`
  } else if (chainName === 'KCC') {
    return `KRC-${series}`
  } else {
    return `ERC-${series}`
  }
}

export function getDefaultIcon(chainName: string) {
  return `this.onerror=null;this.src="/icon/${chainName.toLowerCase()}/default.jpg";` // 每次都重置为null，防止无限重复请求
}

// TRON所有交易类型
export const TRONTransTypeList = [
  {
    typeNameEN: 'AccountCreateContract',
    transType: 0,
    typeNameCN: '激活账户'
  },
  {
    typeNameEN: 'TransferContract',
    transType: 1,
    typeNameCN: 'TRX 转账'
  },
  {
    typeNameEN: 'TransferAssetContract',
    transType: 2,
    typeNameCN: 'TRC-10 转账'
  },
  // {
  //   typeNameEN: 'VoteAssetContract',
  //   transType: 3,
  //   typeNameCN: 'VoteAssetContract'
  // },
  {
    typeNameEN: 'VoteWitnessContract',
    transType: 4,
    typeNameCN: '投票'
  },
  {
    typeNameEN: 'WitnessCreateContract',
    transType: 5,
    typeNameCN: '申请成为超级代表候选人'
  },
  {
    typeNameEN: 'AssetIssueContract',
    transType: 6,
    typeNameCN: '发行TRC-10代币'
  },
  {
    typeNameEN: 'WitnessUpdateContract',
    transType: 8,
    typeNameCN: '更新超级代表候选人信息'
  },
  {
    typeNameEN: 'ParticipateAssetIssueContract',
    transType: 9,
    typeNameCN: '参与TRC-10代币发售'
  },
  {
    typeNameEN: 'AccountUpdateContract',
    transType: 10,
    typeNameCN: '修改账户名称'
  },
  {
    typeNameEN: 'FreezeBalanceContract',
    transType: 11,
    typeNameCN: '质押（1.0）'
  },
  {
    typeNameEN: 'UnfreezeBalanceContract',
    transType: 12,
    typeNameCN: '解锁资产（1.0）'
  },
  {
    typeNameEN: 'WithdrawBalanceContract',
    transType: 13,
    typeNameCN: '领取投票收益'
  },
  {
    typeNameEN: 'UnfreezeAssetContract',
    transType: 14,
    typeNameCN: 'TRC-10 代币锁仓解锁'
  },
  {
    typeNameEN: 'UpdateAssetContract',
    transType: 15,
    typeNameCN: '更新 TRC-10 代币参数'
  },
  {
    typeNameEN: 'ProposalCreateContract',
    transType: 16,
    typeNameCN: '创建提议'
  },
  {
    typeNameEN: 'ProposalApproveContract',
    transType: 17,
    typeNameCN: '赞成提议'
  },
  {
    typeNameEN: 'ProposalDeleteContract',
    transType: 18,
    typeNameCN: '撤销提议'
  },
  {
    typeNameEN: 'SetAccountIdContract',
    transType: 19,
    typeNameCN: '设置账户 ID'
  },
  // {
  //   typeNameEN: 'CustomContract',
  //   transType: 20,
  //   typeNameCN: 'CustomContract'
  // },
  {
    typeNameEN: 'CreateSmartContract',
    transType: 30,
    typeNameCN: '创建智能合约'
  },
  {
    typeNameEN: 'TriggerSmartContract',
    transType: 31,
    typeNameCN: '触发智能合约'
  },
  {
    typeNameEN: 'GetContract',
    transType: 32,
    typeNameCN: 'GetContract'
  },
  {
    typeNameEN: 'UpdateSettingContract',
    transType: 33,
    typeNameCN: '更新智能合约参数'
  },
  {
    typeNameEN: 'ExchangeCreateContract',
    transType: 41,
    typeNameCN: '创建 Bancor 交易对'
  },
  {
    typeNameEN: 'ExchangeInjectContract',
    transType: 42,
    typeNameCN: '注资Bancor交易对'
  },
  {
    typeNameEN: 'ExchangeWithdrawContract',
    transType: 43,
    typeNameCN: '撤资Bancor交易对'
  },
  {
    typeNameEN: 'ExchangeTransactionContract',
    transType: 44,
    typeNameCN: '从Bancor交易对购买'
  },
  {
    typeNameEN: 'UpdateEnergyLimitContract',
    transType: 45,
    typeNameCN: '更新合约能量上限'
  },
  {
    typeNameEN: 'AccountPermissionUpdateContract',
    transType: 46,
    typeNameCN: '更新账户权限'
  },
  {
    typeNameEN: 'ClearABIContract',
    transType: 48,
    typeNameCN: '清除合约ABI'
  },
  {
    typeNameEN: 'UpdateBrokerageContract',
    transType: 49,
    typeNameCN: '更新超级代表佣金分成比例'
  },
  // {
  //   typeNameEN: 'ShieldedTransferContract',
  //   transType: 51,
  //   typeNameCN: 'ShieldedTransferContract'
  // },
  // {
  //   typeNameEN: 'MarketSellAssetContract',
  //   transType: 52,
  //   typeNameCN: 'MarketSellAssetContract'
  // },
  // {
  //   typeNameEN: 'MarketCancelOrderContract',
  //   transType: 53,
  //   typeNameCN: 'MarketCancelOrderContract'
  // },
  {
    typeNameEN: 'FreezeBalanceV2Contract',
    transType: 54,
    typeNameCN: '质押（2.0）'
  },
  {
    typeNameEN: 'UnfreezeBalanceV2Contract',
    transType: 55,
    typeNameCN: '解锁资产（2.0）'
  },
  {
    typeNameEN: 'WithdrawExpireUnfreezeContract',
    transType: 56,
    typeNameCN: '提取质押本金'
  },
  {
    typeNameEN: 'DelegateResourceContract',
    transType: 57,
    typeNameCN: '代理资源'
  },
  {
    typeNameEN: 'UnDelegateResourceContract',
    transType: 58,
    typeNameCN: '回收资源'
  },
  {
    typeNameEN: 'CancelAllUnfreezeV2Contract',
    transType: 59,
    typeNameCN: '取消解锁资产'
  }
]

// 用交易类型的id找到对应的名称
export function getTransTypeName(transType: number) {
  let name = ''
  TRONTransTypeList.some(val => {
    if (val.transType === transType) {
      name = val.typeNameCN
    }
  })
  return name
}

// 通过链名和地址跳转到对应的官方浏览器合约界面
export function openContractPage(chainName: string, address: string) {
  switch (chainName) {
    case 'ETH':
      window.open(`https://etherscan.io/address/${address}#code`)
      break
    case 'BSC':
      window.open(`https://bscscan.com/address/${address}#code`)
      break
    case 'KCC':
      window.open(`https://explorer.kcc.io/address/${address}`)
      break
    case 'TRON':
      window.open(`https://tronscan.org/#/contract/${address}/code`)
      break
    case 'Polygon':
      window.open(`https://polygonscan.com/address/${address}#code`)
      break
    case 'Arbitrum':
      window.open(`https://arbiscan.io/address/${address}#code`)
      break
    case 'Optimism':
      window.open(`https://optimistic.etherscan.io/address/${address}#code`)
      break
    case 'Base':
      window.open(`https://basescan.org/address/${address}#code`)
      break
    case 'Avalanche':
      window.open(`https://avascan.info/blockchain/all/address/${address}/contract`)
      break
    case 'zkSync':
      window.open(`https://explorer.zksync.io/address/${address}#contract`)
      break
    case 'Scroll':
      window.open(`https://scrollscan.com/address/${address}#code`)
      break
    case 'Fantom':
      window.open(`https://ftmscan.com/address/${address}#code`)
      break
    case 'Linea':
      window.open(`https://lineascan.build/address/${address}#code`)
      break
    case 'Core':
      window.open(`https://scan.coredao.org/token/${address}#contract`)
      break
    case 'Manta':
      window.open(`https://manta.socialscan.io/address/${address}#contract`)
      break
    case 'Blast':
      window.open(`https://blastscan.io/address/${address}#code`)
      break
  }
}

// 不同链对应的官网名称
export function chainOfficialWebsiteName(chainName: string) {
  switch (chainName) {
    case 'ETH':
      return 'etherscan.io'
    case 'BSC':
      return 'bscscan.com'
    case 'KCC':
      return 'explorer.kcc.io'
    case 'TRON':
      return 'tronscan.org'
    case 'Polygon':
      return 'polygonscan.com'
    case 'Arbitrum':
      return 'arbiscan.io'
    case 'Optimism':
      return 'optimistic.etherscan.io'
    case 'Base':
      return 'basescan.org'
    case 'Avalanche':
      return 'avascan.info'
    case 'zkSync':
      return 'explorer.zksync.io'
    case 'Scroll':
      return 'scrollscan.com'
    case 'Fantom':
      return 'ftmscan.com'
    case 'Linea':
      return 'lineascan.build'
    case 'Core':
      return 'scan.coredao.org'
    case 'Manta':
      return 'manta.socialscan.io'
    case 'Blast':
      return 'blastscan.io'
  }
}

// 前端本地分辨地址的所属链
export function getChainsByLocal(address: string) {
  if (address.startsWith('0x') || address.startsWith('0X')) {
    address = address.toLowerCase() // ETH类型的地址只存在小写，因此统一转化小写搜索
  }
  if (address.length === 0 || address.includes(' ')) {
    return null
  } else if (address.length <= 26) {
    return null
  } else if (address.length > 80) {
    return null
  } else if (address.startsWith('0x') && address.length === 42) {
    return ['ETH', 'BSC', 'Polygon', 'KCC', 'Arbitrum', 'Optimism', 'Base', 'Avalanche', 'Blast', 'zkSync', 'Scroll']
  } else if (address.startsWith('T') && address.length >= 34) {
    return ['TRON']
  } else if (isBTCAddress(address)) {
    return ['BTC']
  } else if (isLitecoinAddress(address)) {
    return ['Litecoin']
  } else if (isDashAddress(address)) {
    return ['Dash']
  } else if (isDogecoinAddress(address)) {
    return ['Dogecoin']
  } else if (isBitcoinCashAddress(address)) {
    return ['BitcoinCash']
  }
}

export function isBTCAddress(address: string) {
  if (
    (address.startsWith('1') && address.length <= 34 && address.length >= 26)
    || (address.startsWith('3') && address.length === 34)
    || (address.startsWith('bc1') && address.length > 34)
  ) {
    return true
  }
  return false
}

export function isLitecoinAddress(address: string) {
  if (address.length >= 26 && address.length <= 63 && (address.startsWith('L') || address.startsWith('l') || address.startsWith('M'))) {
    return true
  }
  return false
}

export function isDashAddress(address: string) {
  if (address.length >= 26 && address.length <= 35) {
    if (address.startsWith('X') || address.startsWith('7')) {
      return true
    }
    return false
  }
}

export function isDogecoinAddress(address: string) {
  if (address.length >= 26 && address.length <= 35) {
    if (address.startsWith('D') || address.startsWith('9') || address.startsWith('A')) {
      return true
    }
    return false
  }
}

export function isBitcoinCashAddress(address: string) {
  if (address.length >= 26 && address.length <= 62 && (address.startsWith('p') || address.startsWith('q'))) {
    return true
  }
  return false
}

// 前端地址格式校验
export function checkAddress(address: string): ChainSeries | undefined {
  address = address.replace(/^0X/, '0x')
  if ([isBTCAddress, isLitecoinAddress, isDashAddress, isDogecoinAddress, isBitcoinCashAddress].some(fn => fn(address))) {
    return 'BTC'
  } else if (address.startsWith('0x') && address.length === 42) {
    return 'EVM'
  } else if (address.startsWith('T') && address.length >= 34) {
    return 'TRON'
  }
}

export function formatMethod(str: string, chainName: string, isInterior?: boolean) {
  if (!str && chainName !== 'TRON') {
    return `${getChainInfo(chainName).coinName} transfer`
  } else if (str === '0x') {
    return '--'
  } else if (str === 'create') {
    return '创建合约'
  } else if (isInterior) {
    return str.split('(')[0].toLowerCase()
  } else {
    return str.split('(')[0]
  }
}

export function getSeriesByChainName(chainName: string): ChainSeries {
  if (likeBTC(chainName)) {
    return 'BTC'
  } else if (likeETH(chainName)) {
    return 'EVM'
  } else {
    return 'TRON'
  }
}
