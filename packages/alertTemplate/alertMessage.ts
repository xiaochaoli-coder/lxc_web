import type { Template } from './types'
import { LocaleType } from '@valulu/enums'

const templateMap = new Map<number, Template>()

// 资金净流入监控涨幅
templateMap.set(101, {
  title: {
    [LocaleType.ZH_CN]: '{{symbol}} {{tradeType}}最大资金净流入达{{total}}',
    [LocaleType.ZH_TW]: '{{symbol}} {{tradeType}}最大資金凈流入達{{total}}',
    [LocaleType.EN_US]: '{{symbol}} {{tradeType}} Net Inflow Reached {{total}}',
    [LocaleType.VI_VN]: '{{symbol}} {{tradeType}}Mức dòng tiền ròng cao nhất đạt{{total}}'
  },
  content: {
    [LocaleType.ZH_CN]: '{{symbol}} 现报{{price}}，{{tradeType}}{{times}}净流入资金达到{{total}}，涨幅达{{change}}',
    [LocaleType.ZH_TW]: '{{symbol}} 現報{{price}}，{{tradeType}}{{times}}凈流入資金達到{{total}}，漲幅達{{change}}',
    [LocaleType.EN_US]: '{{symbol}} is currently trading at {{price}}. The {{tradeType}} net inflow during the {{times}} reached {{total}}, with a maximum surge of {{change}}.',
    [LocaleType.VI_VN]: '{{symbol}} hiện đang giao dịch ở mức {{price}}, {{tradeType}} {{times}} dòng tiền ròng đạt {{total}}, mức tăng {{change}}.'
  },
  tags: ['tradeType']
})

// 资金净流入监控跌幅
templateMap.set(-101, {
  title: {
    [LocaleType.ZH_CN]: '{{symbol}} {{tradeType}}最大资金净流入跌至{{total}}',
    [LocaleType.ZH_TW]: '{{symbol}} {{tradeType}}最大資金凈流入跌至{{total}}',
    [LocaleType.EN_US]: '{{symbol}} {{tradeType}} Net Inflow Reached {{total}}',
    [LocaleType.VI_VN]: '{{symbol}} {{tradeType}} dòng tiền ròng tối đa giảm xuống {{total}}'
  },
  content: {
    [LocaleType.ZH_CN]: '{{symbol}} 现报{{price}}，{{tradeType}}{{times}}净流入资金跌至{{total}}，跌幅达{{change}}',
    [LocaleType.ZH_TW]: '{{symbol}} 現報{{price}}，{{tradeType}}{{times}}凈流入資金跌至{{total}}，跌幅達{{change}}',
    [LocaleType.EN_US]: '{{symbol}} is currently trading at {{price}}. The {{tradeType}} net inflow during the {{times}} reached {{total}}, with a maximum surge of {{change}}.',
    [LocaleType.VI_VN]: '{{symbol}} hiện đang giao dịch ở {{price}}, {{tradeType}} {{times}} dòng tiền ròng giảm xuống {{total}}, mức giảm {{change}}.'
  },
  tags: ['tradeType']
})

// 交易量流入监控涨幅
templateMap.set(107, {
  title: {
    [LocaleType.ZH_CN]: '{{symbol}} {{tradeType}}最大交易量涨幅突破{{change}}',
    [LocaleType.ZH_TW]: '{{symbol}} {{tradeType}}最大交易量漲幅突破{{change}}',
    [LocaleType.EN_US]: '{{symbol}} {{tradeType}} Surges with Max Volume Increase of {{change}}',
    [LocaleType.VI_VN]: '{{symbol}} {{tradeType}} mức tăng khối lượng giao dịch tối đa vượt {{change}}'
  },
  content: {
    [LocaleType.ZH_CN]: '{{symbol}} 现报{{price}}，{{tradeType}}{{times}}交易量涨幅达{{change}}',
    [LocaleType.ZH_TW]: '{{symbol}} 現報{{price}}，{{tradeType}}{{times}}交易量漲幅達{{change}}',
    [LocaleType.EN_US]: '{{symbol}} is currently trading at {{price}}. {{tradeType}} volume over {{times}} increased by {{change}}.',
    [LocaleType.VI_VN]: '{{symbol}} hiện đang giao dịch ở {{price}}, {{tradeType}} {{times}} mức tăng khối lượng giao dịch đạt {{change}}'
  },
  tags: ['tradeType']
})

// 交易量流入监控跌幅
templateMap.set(-107, {
  title: {
    [LocaleType.ZH_CN]: '{{symbol}} {{tradeType}}最大交易量跌幅突破{{change}}',
    [LocaleType.ZH_TW]: '{{symbol}} {{tradeType}}最大交易量跌幅突破{{change}}',
    [LocaleType.EN_US]: '{{symbol}} {{tradeType}} Surges with Max Volume Increase of {{change}}',
    [LocaleType.VI_VN]: '{{symbol}} {{tradeType}} mức giảm khối lượng giao dịch tối đa vượt {{change}}'
  },
  content: {
    [LocaleType.ZH_CN]: '{{symbol}} 现报{{price}}，{{tradeType}}{{times}}交易量跌幅达{{change}}',
    [LocaleType.ZH_TW]: '{{symbol}} 現報{{price}}，{{tradeType}}{{times}}交易量跌幅達{{change}}',
    [LocaleType.EN_US]: '{{symbol}} is currently trading at {{price}}. {{tradeType}} volume over {{times}} dropped by {{change}}.',
    [LocaleType.VI_VN]: '{{symbol}} hiện đang giao dịch ở {{price}}, {{tradeType}} {{times}} mức giảm khối lượng giao dịch đạt {{change}}'
  },
  tags: ['tradeType']
})

// 信号代币监控
templateMap.set(103, {
  title: {
    [LocaleType.ZH_CN]: '{{symbol}} 发生大额交易,价值约{{value}}',
    [LocaleType.ZH_TW]: '{{symbol}} 發生大額交易,價值約{{value}}',
    [LocaleType.EN_US]: 'Large Transaction Detected in {{symbol}}, Estimated Value ~{{value}}',
    [LocaleType.VI_VN]: '{{symbol}} xuất hiện giao dịch khối lượng lớn, trị giá khoảng {{value}}'
  },
  content: {
    [LocaleType.ZH_CN]: '{{updateTime}}，发生一笔鲸鱼转账，数量为{{amount}} {{symbol}}（价值约{{value}}），交易哈希：{{tradeHash}}',
    [LocaleType.ZH_TW]: '{{updateTime}}，發生一筆鯨魚轉賬，數量為{{amount}} {{symbol}}（價值約{{value}}），交易哈希：{{tradeHash}}',
    [LocaleType.EN_US]: 'At {{updateTime}}, a whale transaction of {{amount}} {{symbol}} was detected (~{{value}}). Transaction Hash:{{tradeHash}}',
    [LocaleType.VI_VN]: '{{updateTime}}, xuất hiện giao dịch chuyển tiền cá voi, số lượng {{amount}} {{symbol}} (trị giá khoảng {{value}}), mã hash giao dịch: {{tradeHash}}'
  },
  tags: []
})

// 信号地址监控
templateMap.set(104, {
  title: {
    [LocaleType.ZH_CN]: '{{address}}发生大额转账',
    [LocaleType.ZH_TW]: '{{address}}發生大額轉賬',
    [LocaleType.EN_US]: 'Large [Outbound/Inbound] Transaction to {{address}}',
    [LocaleType.VI_VN]: '{{address}} xuất hiện chuyển khoản lớn'
  },
  content: {
    [LocaleType.ZH_CN]: '{{fromAddress}}于 {{updateTime}}{{flow}}{{toAddress}}{{action}}{{amount}} {{symbol}}（价值约{{value}}），交易哈希{{tradeHash}}',
    [LocaleType.ZH_TW]: '{{fromAddress}}於 {{updateTime}}{{flow}}{{toAddress}}{{action}}{{amount}} {{symbol}}（價值約{{value}}），交易哈希{{tradeHash}}',
    [LocaleType.EN_US]: '{{fromAddress}} transferred {{amount}} {{symbol}} (~{{value}}) {{flow}} {{toAddress}} at {{updateTime}}. Transaction Hash: {{tradeHash}}',
    [LocaleType.VI_VN]: '{{fromAddress}} vào {{updateTime}}{{flow}}{{toAddress}}{{action}}{{amount}} {{symbol}} (trị giá khoảng {{value}}), mã hash giao dịch {{tradeHash}}'
  },
  tags: []
})

// 币价固定涨幅监控
templateMap.set(105, {
  title: {
    [LocaleType.ZH_CN]: '{{symbol}} {{timeType}}：{{threshold}}',
    [LocaleType.ZH_TW]: '{{symbol}} {{timeType}}：{{threshold}}',
    [LocaleType.EN_US]: '{{symbol}} {{timeType}} at {{threshold}}',
    [LocaleType.VI_VN]: '{{symbol}} {{timeType}}:{{threshold}}'
  },
  content: {
    [LocaleType.ZH_CN]: '您关注的 {{symbol}} {{timeType}}：{{threshold}}，24小时涨跌幅{{percentChange24h}}，突破时间{{updateTime}}',
    [LocaleType.ZH_TW]: '您關註的 {{symbol}} {{timeType}}：{{threshold}}，24小時漲跌幅{{percentChange24h}}，突破時間{{updateTime}}',
    [LocaleType.EN_US]: '{{symbol}} {{timeType}}: {{threshold}}, 24H Change: {{percentChange24h}}. Triggered at: {{updateTime}}',
    [LocaleType.VI_VN]: '{{symbol}} bạn quan tâm {{timeType}}: {{threshold}}, Thay đổi 24H {{percentChange24h}}, thời gian break {{updateTime}}'
  },
  tags: []
})

// 币价固定跌幅监控
templateMap.set(-105, {
  title: {
    [LocaleType.ZH_CN]: '{{symbol}} {{timeType}}：{{threshold}}',
    [LocaleType.ZH_TW]: '{{symbol}} {{timeType}}：{{threshold}}',
    [LocaleType.EN_US]: '{{symbol}} {{timeType}} at {{threshold}}',
    [LocaleType.VI_VN]: '{{symbol}} {{timeType}}:{{threshold}}'
  },
  content: {
    [LocaleType.ZH_CN]: '您关注的 {{symbol}} {{timeType}}：{{threshold}}，24小时涨跌幅{{percentChange24h}}，突破时间{{updateTime}}',
    [LocaleType.ZH_TW]: '您關註的 {{symbol}} {{timeType}}：{{threshold}}，24小時漲跌幅{{percentChange24h}}，突破時間{{updateTime}}',
    [LocaleType.EN_US]: '{{symbol}} {{timeType}}: {{threshold}}, 24H Change: {{percentChange24h}}. Triggered at: {{updateTime}}',
    [LocaleType.VI_VN]: '{{symbol}} bạn quan tâm {{timeType}}: {{threshold}}, Thay đổi 24H {{percentChange24h}}, thời gian break {{updateTime}}'
  },
  tags: []
})

// 币价百分比涨幅监控
templateMap.set(106, {
  title: {
    [LocaleType.ZH_CN]: '{{symbol}} {{timeType}}达到{{change}}',
    [LocaleType.ZH_TW]: '{{symbol}} {{timeType}}達到{{change}}',
    [LocaleType.EN_US]: '{{symbol}} {{timeType}} Reached {{change}}',
    [LocaleType.VI_VN]: '{{symbol}} {{timeType}} đạt {{change}}'
  },
  content: {
    [LocaleType.ZH_CN]: '您关注的 {{symbol}} 现报{{price}}，{{timeType}}{{change}}，突破时间 {{updateTime}}',
    [LocaleType.ZH_TW]: '您關注的 {{symbol}} 現報{{price}}，{{timeType}}{{change}}，突破時間 {{updateTime}}',
    [LocaleType.EN_US]: '{{symbol}} is now trading at {{price}}. {{timeType}}: {{change}} Breakout Time: {{updateTime}}',
    [LocaleType.VI_VN]: '{{symbol}} bạn quan tâm hiện đang giao dịch ở {{price}}, {{timeType}}{{change}}, thời gian break {{updateTime}}'
  },
  tags: []
})

// 币价百分比跌幅监控
templateMap.set(-106, {
  title: {
    [LocaleType.ZH_CN]: '{{symbol}} {{timeType}}达到{{change}}',
    [LocaleType.ZH_TW]: '{{symbol}} {{timeType}}達到{{change}}',
    [LocaleType.EN_US]: '{{symbol}} {{timeType}} Reached {{change}}',
    [LocaleType.VI_VN]: '{{symbol}} {{timeType}} đạt {{change}}'
  },
  content: {
    [LocaleType.ZH_CN]: '您关注的 {{symbol}} 现报{{price}}，{{timeType}}{{change}}，跌破时间 {{updateTime}}',
    [LocaleType.ZH_TW]: '您關注的 {{symbol}} 現報{{price}}，{{timeType}}{{change}}，跌破時間 {{updateTime}}',
    [LocaleType.EN_US]: '{{symbol}} is now trading at {{price}}. {{timeType}}: {{change}} Breakout Time: {{updateTime}}"',
    [LocaleType.VI_VN]: '{{symbol}} bạn quan tâm hiện đang giao dịch ở {{price}}, {{timeType}}{{change}}, thời gian giảm xuống {{updateTime}}'
  },
  tags: []
})

// 资金异动
templateMap.set(108, {
  title: {
    [LocaleType.ZH_CN]: '{{symbol}} {{tradeType}}资金出现{{fundsMovementType}}，请重点关注',
    [LocaleType.ZH_TW]: '{{symbol}} {{tradeType}}資金出現{{fundsMovementType}}，請重點關註',
    [LocaleType.EN_US]: '{{symbol}} {{tradeType}} Funds Shift ({{fundsMovementType}}): High Alert!',
    [LocaleType.VI_VN]: '{{symbol}} {{fundsMovementType}} {{tradeType}} biến động vốn bất thường, cần chú ý quan trọng'
  },
  content: {
    [LocaleType.ZH_CN]: '{{symbol}} 主力资金异常流入，现报{{price}}，24小时涨跌幅{{percentChange24h}}，请注意市场行情变化。',
    [LocaleType.ZH_TW]: '{{symbol}} 主力資金異常流入，現報{{price}}，24小時漲跌幅{{percentChange24h}}，請注意市場行情變化。',
    [LocaleType.EN_US]: 'Abnormal inflow of major capital detected for {{symbol}}. Current price: {{price}}, 24-hour change: {{percentChange24h}}. Please monitor market movements.',
    [LocaleType.VI_VN]: 'Dòng tiền chủ lực chảy vào {{symbol}} bất thường. Giá hiện tại: {{price}}, biến động 24h: {{percentChange24h}}. Vui lòng theo dõi biến động thị trường.'
  },
  tags: ['fundsMovementType', 'tradeType']
})

// 币种公告
templateMap.set(109, {
  title: {
    [LocaleType.ZH_CN]: '{{title}}',
    [LocaleType.ZH_TW]: '{{title}}',
    [LocaleType.EN_US]: '{{title}}',
    [LocaleType.VI_VN]: '{{title}}'
  },
  content: {
    [LocaleType.ZH_CN]: '{{content}}',
    [LocaleType.ZH_TW]: '{{content}}',
    [LocaleType.EN_US]: '{{content}}',
    [LocaleType.VI_VN]: '{{content}}'
  },
  tags: ['source']
})

// 活跃异常
templateMap.set(110, {
  title: {
    [LocaleType.ZH_CN]: '{{symbol}} {{tradeType}}资金异常活跃，可能是利多信号，请重点跟踪',
    [LocaleType.ZH_TW]: '{{symbol}} {{tradeType}}資金異常活躍，可能是利多信號，請重點跟蹤',
    [LocaleType.EN_US]: '{{symbol}} {{tradeType}} Capital Activity Surges – Potential Bullish Signal, Monitor Closely',
    [LocaleType.VI_VN]: '{{symbol}} {{tradeType}} hoạt động vốn bất thường, có thể là tín hiệu tích cực, cần theo dõi sát'
  },
  content: {
    [LocaleType.ZH_CN]: '{{symbol}} 主力资金持续流入，24小时涨跌幅{{percentChange24h}}，现报{{price}}，可能出现上涨行情，但需注意风险。',
    [LocaleType.ZH_TW]: '{{symbol}} 主力資金持續流入，24小時漲跌幅{{percentChange24h}}，現報{{price}}，可能出現上漲行情，但需注意風險。',
    [LocaleType.EN_US]: 'Sustained inflow of major capital into {{symbol}}. 24-hour change: {{percentChange24h}}, current price: {{price}}. An upward trend may emerge, but risks should be noted.',
    [LocaleType.VI_VN]: 'Dòng tiền chủ lực tiếp tục chảy vào {{symbol}}. Biến động 24h: {{percentChange24h}}, giá hiện tại: {{price}}. Xu hướng tăng có thể xuất hiện, nhưng cần lưu ý rủi ro.'
  },
  tags: [
    {
      label: {
        [LocaleType.ZH_CN]: '异常活跃',
        [LocaleType.ZH_TW]: '異常活躍',
        [LocaleType.EN_US]: 'Inflow',
        [LocaleType.VI_VN]: 'hoạt động bất thường'
      },
      className: 'success'
    },
    {
      label: {
        [LocaleType.ZH_CN]: '利多',
        [LocaleType.ZH_TW]: '利多',
        [LocaleType.EN_US]: 'Long',
        [LocaleType.VI_VN]: 'tín hiệu tích cực'
      },
      className: 'success'
    },
    'tradeType'
  ]
})

// 主力资金出逃
templateMap.set(111, {
  title: {
    [LocaleType.ZH_CN]: '{{symbol}} 本轮异动看涨监控追踪结束，注意市场行情变化',
    [LocaleType.ZH_TW]: '{{symbol}} 本輪異動看漲監控追蹤結束，注意市場行情變化',
    [LocaleType.EN_US]: 'Bullish signal monitoring and tracking for this round of anomaly on {{symbol}} has concluded. Please note market changes.',
    [LocaleType.VI_VN]: 'Theo dõi và giám sát tín hiệu tăng cho đợt biến động này của {{symbol}} đã kết thúc. Vui lòng lưu ý biến động thị trường.'
  },
  content: {
    [LocaleType.ZH_CN]: '{{symbol}} 实时追踪结束，现报{{price}}，24小时涨跌幅{{percentChange24h}}，关注下一次异动行情监控。',
    [LocaleType.ZH_TW]: '{{symbol}} 實時追蹤結束，現報{{price}}，24小時漲跌幅{{percentChange24h}}，關注下一次異動行情監控。',
    [LocaleType.EN_US]: 'Real-time tracking for {{symbol}} has ended. Current price: {{price}}, 24H change: {{percentChange24h}}. Stay tuned for the next anomaly market monitoring.',
    [LocaleType.VI_VN]: 'Theo dõi thời gian thực cho {{symbol}} đã kết thúc. Giá hiện tại: {{price}}, biến động 24H: {{percentChange24h}}. Hãy theo dõi cho đợt giám sát thị trường biến động tiếp theo.'
  },
  tags: [
    {
      label: {
        [LocaleType.ZH_CN]: '追踪结束',
        [LocaleType.ZH_TW]: '追蹤結束',
        [LocaleType.EN_US]: 'Tracking Ended',
        [LocaleType.VI_VN]: 'Theo dõi kết thúc'
      },
      className: 'error'
    },
    'tradeType'
  ]
})

// FOMO 加剧
templateMap.set(112, {
  title: {
    [LocaleType.ZH_CN]: '{{symbol}} FOMO情绪加剧，注意止盈，防范突发风险',
    [LocaleType.ZH_TW]: '{{symbol}} FOMO情緒加劇，注意止盈，防範突發風險',
    [LocaleType.EN_US]: '{{symbol}} FOMO Intensifies – Take Profits and Guard Against Sudden Risks',
    [LocaleType.VI_VN]: 'Tâm lý FOMO gia tăng, chú ý chốt lời, phòng ngừa rủi ro đột xuất'
  },
  content: {
    [LocaleType.ZH_CN]: '{{symbol}} 现报{{price}}，24小时涨跌幅{{percentChange24h}}，注意风险管控。',
    [LocaleType.ZH_TW]: '{{symbol}} 現報{{price}}，24小時漲跌幅{{percentChange24h}}，注意風險管控。',
    [LocaleType.EN_US]: '{{symbol}} is currently priced at {{price}}, 24H Change: {{percentChange24h}}. Risk management is advised.',
    [LocaleType.VI_VN]: '{{symbol}} hiện giao dịch ở {{price}}, Thay đổi 24H {{percentChange24h}}, chú ý kiểm soát rủi ro.'
  },
  tags: [
    {
      label: {
        [LocaleType.ZH_CN]: '高风险预警',
        [LocaleType.ZH_TW]: '高風險預警',
        [LocaleType.EN_US]: 'High-Risk Alert',
        [LocaleType.VI_VN]: 'Cảnh báo nguy cơ cao'
      },
      className: 'warning'
    }
  ]
})

// 量价追踪
templateMap.set(113, {
  title: {
    [LocaleType.ZH_CN]: '{{symbol}} 交易量激增，市场FOMO情绪，建议关注',
    [LocaleType.ZH_TW]: '{{symbol}} 交易量激增，市場FOMO情緒，建議關注',
    [LocaleType.EN_US]: '{{symbol}} Volume surge, market FOMO — consider watching',
    [LocaleType.VI_VN]: '{{symbol}} khối lượng giao dịch tăng mạnh, tâm lý FOMO thị trường, nên theo dõi'
  },
  content: {
    [LocaleType.ZH_CN]: '{{symbol}} 现报{{price}}，最近5分钟涨跌幅{{fiveMinPriceChange}}，{{tradeAmount24HContent}}注意风险管控。',
    [LocaleType.ZH_TW]: '{{symbol}} 现报{{price}}，最近5分钟涨跌幅{{fiveMinPriceChange}}，{{tradeAmount24HContent}}注意风险管控。',
    [LocaleType.EN_US]: '{{symbol}} is now {{price}}, {{fiveMinPriceChange}} in 5  minutes, {{tradeAmount24HContent}}24H Change: {{percentChange24h}}.Risk Caution Advised.',
    [LocaleType.VI_VN]: '{{symbol}} hiện giao dịch ở {{price}}, biến động 5 phút gần nhất {{fiveMinPriceChange}}, {{tradeAmount24HContent}}Thay đổi 24H {{percentChange24h}}, chú ý kiểm soát rủi ro.'
  },
  tags: [
    'tradeType',
    {
      label: {
        [LocaleType.ZH_CN]: 'FOMO',
        [LocaleType.ZH_TW]: 'FOMO',
        [LocaleType.EN_US]: 'FOMO',
        [LocaleType.VI_VN]: 'FOMO'
      },
      className: 'mark'
    }
  ]
})

// 涨幅止盈
templateMap.set(114, {
  title: {
    [LocaleType.ZH_CN]: '{{symbol}} 追踪后的涨幅超过{{gains}}，移动止盈以保护利润',
    [LocaleType.ZH_TW]: '{{symbol}} 追蹤後的漲幅超過{{gains}}，移動止盈以保護利潤',
    [LocaleType.EN_US]: '{{symbol}} tracking increase of more than {{gains}}, move the stop profit to protect profits',
    [LocaleType.VI_VN]: '{{symbol}} Mức tăng sau khi theo dõi vượt {{gains}}, chốt lời di động để bảo vệ lợi nhuận'
  },
  content: {
    [LocaleType.ZH_CN]: 'AI追踪后涨幅{{gains}}，现报{{price}}，注意移动止盈以保护利润。',
    [LocaleType.ZH_TW]: 'AI追蹤後漲幅{{gains}}，現報{{price}}，留意移動止盈以保護利潤。',
    [LocaleType.EN_US]: 'AI tracking increase of {{gains}}, the current price is {{price}}, pay attention to move the stop profit to protect profits.',
    [LocaleType.VI_VN]: 'Sau khi AI theo dõi tăng {{gains}}, hiện giao dịch ở {{price}}, chú ý chốt lời di động để bảo vệ lợi nhuận.'
  },
  tags: [
    {
      label: {
        [LocaleType.ZH_CN]: '上涨止盈',
        [LocaleType.ZH_TW]: '上漲止盈',
        [LocaleType.EN_US]: 'Take Profit',
        [LocaleType.VI_VN]: 'Chốt lời khi tăng giá'
      },
      className: 'error'
    }
  ]
})

// 资金保本
templateMap.set(115, {
  title: {
    [LocaleType.ZH_CN]: '{{symbol}} 上涨趋势减弱，注意止盈及保护本金',
    [LocaleType.ZH_TW]: '{{symbol}} 上漲趨勢減弱，注意止盈及保護本金',
    [LocaleType.EN_US]: '{{symbol}} Uptrend Weakening — Take Profits and Protect Capital',
    [LocaleType.VI_VN]: 'Đà tăng {{symbol}} suy yếu — Lưu ý chốt lời và bảo toàn vốn'
  },
  content: {
    [LocaleType.ZH_CN]: '{{symbol}} 主力资金持续性减弱，现报{{price}}，24小时涨跌幅{{percentChange24h}}，注意防范突发风险。',
    [LocaleType.ZH_TW]: '{{symbol}} 主力資金持續性減弱，現報{{price}}，24小時漲跌幅{{percentChange24h}}，注意防範突發風險。',
    [LocaleType.EN_US]: '{{symbol}} major capital inflows continue to weaken. Current price: {{price}}, 24H change: {{percentChange24h}}. Be alert to potential sudden risks.',
    [LocaleType.VI_VN]: 'Dòng vốn chính của {{symbol}} đang suy yếu. Giá hiện tại: {{price}}, biến động 24H: {{percentChange24h}}. Cần cảnh giác rủi ro đột ngột.'
  },
  tags: [
    {
      label: {
        [LocaleType.ZH_CN]: '保护本金',
        [LocaleType.ZH_TW]: '保護本金',
        [LocaleType.EN_US]: 'Capital Protection',
        [LocaleType.VI_VN]: 'Bảo toàn vốn'
      },
      className: 'warning'
    },
    'tradeType'
  ]
})

// 首次资金异动
templateMap.set(116, {
  title: {
    [LocaleType.ZH_CN]: '{{symbol}} {{tradeType}}资金出现{{fundsMovementType}}，请重点关注',
    [LocaleType.ZH_TW]: '{{symbol}} {{tradeType}}資金出現{{fundsMovementType}}，請重點關註',
    [LocaleType.EN_US]: '{{symbol}} {{tradeType}} Funds Shift ({{fundsMovementType}}): High Alert!',
    [LocaleType.VI_VN]: '{{symbol}} {{fundsMovementType}} {{tradeType}} biến động vốn bất thường, cần chú ý quan trọng'
  },
  content: {
    [LocaleType.ZH_CN]: '{{symbol}} 主力资金异常流入，现报{{price}}，请关注行情变化。',
    [LocaleType.ZH_TW]: '{{symbol}} 主力資金異常流入，現報{{price}}，請關注行情變化。',
    [LocaleType.EN_US]: 'Abnormal inflow of major capital detected for {{symbol}}. Current price: {{price}}. Please monitor market movements.',
    [LocaleType.VI_VN]: 'Dòng tiền chủ lực chảy vào {{symbol}} bất thường. Giá hiện tại: {{price}}. Vui lòng theo dõi biến động thị trường.'
  },
  tags: [
    'tradeType',
    'fundsMovementType',
    {
      label: {
        [LocaleType.ZH_CN]: '首次异动',
        [LocaleType.ZH_TW]: '首次異動',
        [LocaleType.EN_US]: 'Initial Signal',
        [LocaleType.VI_VN]: 'Biến động lần đầu'
      },
      className: 'mark'
    }
  ]
})

// 首次资金异动异常通知
templateMap.set(117, {
  title: {
    [LocaleType.ZH_CN]: '{{symbol}} 资金活跃，首次符合 Alpha 特征，请重点跟踪',
    [LocaleType.ZH_TW]: '{{symbol}} 資金活躍，首次符合 Alpha 特徵，請重點跟蹤',
    [LocaleType.EN_US]: '{{symbol}} shows active capital flow and meets Alpha characteristics for the first time. Please prioritize tracking.',
    [LocaleType.VI_VN]: '{{symbol}} có dòng tiền hoạt động sôi nổi và lần đầu đáp ứng đặc điểm Alpha. Vui lòng ưu tiên theo dõi.'
  },
  content: {
    [LocaleType.ZH_CN]: '主力资金活跃，可能是利多信号，但需注意风险',
    [LocaleType.ZH_TW]: '主力資金活躍，可能是利多信號，但需注意風險',
    [LocaleType.EN_US]: 'Active major capital flow may signal a positive trend, but risks should be noted.',
    [LocaleType.VI_VN]: 'Dòng tiền chủ lực hoạt động sôi nổi có thể là tín hiệu tích cực, nhưng cần lưu ý rủi ro.'
  },
  tags: [
    {
      label: {
        [LocaleType.ZH_CN]: 'Alpha 首次',
        [LocaleType.ZH_TW]: 'Alpha 首次',
        [LocaleType.EN_US]: 'First Alpha',
        [LocaleType.VI_VN]: 'Alpha lần đầu'
      },
      className: 'mark'
    },
    {
      label: {
        [LocaleType.ZH_CN]: '异常活跃',
        [LocaleType.ZH_TW]: '異常活躍',
        [LocaleType.EN_US]: 'Inflow',
        [LocaleType.VI_VN]: 'hoạt động bất thường'
      },
      className: 'success'
    },
    {
      label: {
        [LocaleType.ZH_CN]: '利多',
        [LocaleType.ZH_TW]: '利多',
        [LocaleType.EN_US]: 'Long',
        [LocaleType.VI_VN]: 'tín hiệu tích cực'
      },
      className: 'success'
    },
    'tradeType'
  ]
})

// 首次资金 FOMO 情绪
templateMap.set(118, {
  title: {
    [LocaleType.ZH_CN]: '{{symbol}} 交易活跃，首次符合 FOMO 特征，请重点跟踪',
    [LocaleType.ZH_TW]: '{{symbol}} 交易活躍，首次符合 FOMO 特徵，請重點跟蹤',
    [LocaleType.EN_US]: '{{symbol}} shows active trading and exhibits FOMO characteristics for the first time. Please prioritize tracking.',
    [LocaleType.VI_VN]: '{{symbol}} có hoạt động giao dịch sôi nổi và lần đầu thể hiện đặc điểm FOMO. Vui lòng ưu tiên theo dõi.'
  },
  content: {
    [LocaleType.ZH_CN]: '{{tradeType}}交易量激增，可能是利多信号，现报{{price}}，但需注意风险。',
    [LocaleType.ZH_TW]: '{{tradeType}}交易量激增，可能是利多信號，現報{{price}}，但需注意風險。',
    [LocaleType.EN_US]: 'A surge in {{tradeType}} trading volume may signal a positive trend, Current price: {{price}}, but risks should be noted.',
    [LocaleType.VI_VN]: 'Khối lượng giao dịch {{tradeType}} tăng mạnh có thể là tín hiệu tích cực, Giá hiện tại: {{price}}, nhưng cần lưu ý rủi ro.'
  },
  tags: [
    {
      label: {
        [LocaleType.ZH_CN]: '首次 FOMO',
        [LocaleType.ZH_TW]: '首次 FOMO',
        [LocaleType.EN_US]: 'First FOMO',
        [LocaleType.VI_VN]: 'FOMO lần đầu'
      },
      className: 'mark'
    },
    'tradeType'
  ]
})

export {
  templateMap
}
