// 市值
export const marketOptions = [
  { label: '<10M', value: ['', '10000000'] },
  { label: '10M-50M', value: ['10000000', '50000000'] },
  { label: '50M-100M', value: ['50000000', '100000000'] },
  { label: '10M-100M', value: ['10000000', '100000000'] },
  { label: '>100M', value: ['100000000', ''] }
]

// 价格
export const priceOptions = [
  { label: '$0-$1', value: ['0', '1'] },
  { label: '$1-$10', value: ['1', '10'] },
  { label: '$10-$50', value: ['10', '50'] },
  { label: '$50-$100', value: ['50', '100'] },
  { label: '$100-$500', value: ['100', '500'] },
  { label: '$500-$1000', value: ['500', '1000'] },
  { label: '$1000-$5000', value: ['1000', '5000'] },
  { label: '$5000-$10000', value: ['5000', '10000'] },
  { label: '>$10000', value: ['10000', ''] }
]

// 涨跌幅
export const percentChangeOptions = [
  { label: '<-100%', value: ['', '-100'] },
  { label: '-100%-50%', value: ['-100', '-50'] },
  { label: '-50%-0%', value: ['-50', '0'] },
  { label: '0%-50%', value: ['0', '50'] },
  { label: '50%-100%', value: ['50', '100'] },
  { label: '>100%', value: ['100', ''] }
]

// 持仓成本
export const costOptions = [
  { label: '$0-$1', value: ['0', '1'] },
  { label: '$1-$10', value: ['1', '10'] },
  { label: '$10-$100', value: ['10', '100'] },
  { label: '$100-$1000', value: ['100', '1000'] },
  { label: '$1000-$10000', value: ['1000', '10000'] },
  { label: '>$10000', value: ['10000', ''] }
]

// 成本变化
export const costChangeOptions = [
  { label: '<-100%', value: ['', '-100'] },
  { label: '-100%-50%', value: ['-100', '-50'] },
  { label: '-50%-0%', value: ['-50', '0'] },
  { label: '0%-50%', value: ['0', '50'] },
  { label: '50%-100%', value: ['50', '100'] },
  { label: '>100%', value: ['100', ''] }
]

// 偏离度
export const deviationOptions = [
  { label: '<-100%', value: ['', '-100'] },
  { label: '-100%-50%', value: ['-100', '-50'] },
  { label: '-50%-0%', value: ['-50', '0'] },
  { label: '0%-50%', value: ['0', '50'] },
  { label: '50%-100%', value: ['50', '100'] },
  { label: '>100%', value: ['100', ''] }
]

// 净流入
export const inflowOptions = [
  { label: '<-50M', value: ['', '-50000000'] },
  { label: '-50M--1M', value: ['-50000000', '-1000000'] },
  { label: '-1M--500K', value: ['-1000000', '-500000'] },
  { label: '-500K-0', value: ['-500000', '0'] },
  { label: '0-500K', value: ['0', '500000'] },
  { label: '500K-1M', value: ['500000', '1000000'] },
  { label: '1M-50M', value: ['1000000', '50000000'] },
  { label: '>50M', value: ['50000000', ''] }
]

// 交易量
export const volumeOptions = [
  { label: '0-100K', value: ['0', '100000'] },
  { label: '100K-500K', value: ['100000', '500000'] },
  { label: '500K-1M', value: ['500000', '1000000'] },
  { label: '1M-10M', value: ['1000000', '10000000'] },
  { label: '10M-100M', value: ['10000000', '100000000'] },
  { label: '>100M', value: ['100000000', ''] }
]

// 流通率
export const circulationRateOptions = [
  { label: '0%-20%', value: ['0', '20'] },
  { label: '20%-40%', value: ['20', '40'] },
  { label: '40%-60%', value: ['40', '60'] },
  { label: '60%-80%', value: ['60', '80'] },
  { label: '80%-100%', value: ['80', '100'] },
  { label: '0%-100%', value: ['0', '100'] }
]
