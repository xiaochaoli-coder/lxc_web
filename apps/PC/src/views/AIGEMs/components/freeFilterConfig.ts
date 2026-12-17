// 市值
export const marketSliders = [
  {
    label: 'market',
    value: 'marketValue',
    marks: [
      { label: '<10M', value: 10000000 - 1, placeholder: true },
      { label: '10M', value: 10000000 },
      { label: '50M', value: 50000000 },
      { label: '100M', value: 100000000 },
      { label: '>100M', value: 100000000 + 1, placeholder: true }
    ]
  }
]

// 价格
export const priceSliders = [
  {
    label: 'price',
    value: 'priceValue',
    marks: [
      { label: '0', value: 0 },
      { label: '10', value: 10 },
      { label: '100', value: 100 },
      { label: '1k', value: 1000 },
      { label: '10k', value: 10000 },
      { label: '100k', value: 100000 },
      { label: '>100k', value: 100000 + 1, placeholder: true }
    ]
  }
]

export const ratioSlider = [
  { label: '<-100%', value: -100 - 1, placeholder: true },
  { label: '-100%', value: -100 },
  { label: '-50%', value: -50 },
  { label: '-20%', value: -20 },
  { label: '0%', value: 0 },
  { label: '20%', value: 20 },
  { label: '50%', value: 50 },
  { label: '100%', value: 100 },
  { label: '>100%', value: 100 + 1, placeholder: true }
]

// 成本变化 偏离度
export const ratioSliders = [
  {
    label: 'ratio',
    value: 'ratioValue',
    marks: ratioSlider
  }
]

export const ratio100Slider = [
  { label: '0%', value: 0 },
  { label: '20%', value: 20 },
  { label: '40%', value: 40 },
  { label: '60%', value: 60 },
  { label: '80%', value: 80 },
  { label: '100%', value: 100 }
]

// 流通率
export const ratio100Sliders = [
  {
    label: 'ratio',
    value: 'ratioValue',
    marks: ratio100Slider
  }
]

// 净流入：
// (24h以下)：0，500k,1m,50m,>50M,有正负；
// （30d以下）：0，500k,1m,100M,>100M,有正负
// （30d以上）：0,1m,50M,1b,>1b,有正负
export const netInflow_d = [
  { label: '<-50M', value: -50000000 - 1, placeholder: true },
  { label: '-50M', value: -50000000 },
  { label: '-1M', value: -1000000 },
  { label: '-500K', value: -500000 },
  { label: '0', value: 0 },
  { label: '500K', value: 500000 },
  { label: '1M', value: 1000000 },
  { label: '50M', value: 50000000 },
  { label: '>50M', value: 50000000 + 1, placeholder: true }
]
export const netInflow_m = [
  { label: '<-100M', value: -100000000 - 1, placeholder: true },
  { label: '-100M', value: -100000000 },
  { label: '-1M', value: -1000000 },
  { label: '-500K', value: -500000 },
  { label: '0', value: 0 },
  { label: '500K', value: 500000 },
  { label: '1M', value: 1000000 },
  { label: '100M', value: 100000000 },
  { label: '>100M', value: 100000000 + 1, placeholder: true }
]
export const netInflow_q = [
  { label: '<-1B', value: -1000000000 - 1, placeholder: true },
  { label: '-1B', value: -1000000000 },
  { label: '-50M', value: -50000000 },
  { label: '-1M', value: -1000000 },
  { label: '0', value: 0 },
  { label: '1M', value: 1000000 },
  { label: '50M', value: 50000000 },
  { label: '1B', value: 1000000000 },
  { label: '>1B', value: 1000000000 + 1, placeholder: true }
]

// 交易量：
// (24h以下)：0，100k,500k,1m,10m,100m.>100m
// （1d以上）：0,1m,10m,100m,500m,1b,>1B
export const volume_d = [
  { label: '0', value: 0 },
  { label: '100K', value: 100000 },
  { label: '500K', value: 500000 },
  { label: '1M', value: 1000000 },
  { label: '10M', value: 10000000 },
  { label: '100M', value: 100000000 },
  { label: '>100M', value: 100000000 + 1, placeholder: true }
]
export const volume_m = [
  { label: '0', value: 0 },
  { label: '1M', value: 1000000 },
  { label: '10M', value: 10000000 },
  { label: '100M', value: 100000000 },
  { label: '500M', value: 500000000 },
  { label: '1B', value: 1000000000 },
  { label: '>1B', value: 1000000000 + 1, placeholder: true }
]
