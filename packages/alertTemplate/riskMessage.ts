import type { Template } from './types'
import { LocaleType } from '@valulu/enums'

const templateMap = new Map<number, Template>()

// 出货预警
templateMap.set(1, {
  title: {
    [LocaleType.ZH_CN]: '',
    [LocaleType.ZH_TW]: '',
    [LocaleType.EN_US]: '',
    [LocaleType.VI_VN]: ''
  },
  content: {
    [LocaleType.ZH_CN]: '',
    [LocaleType.ZH_TW]: '',
    [LocaleType.EN_US]: '',
    [LocaleType.VI_VN]: ''
  },
  tags: []
})

// 出逃
templateMap.set(2, {
  title: {
    [LocaleType.ZH_CN]: '{{symbol}} 风险增加，大部分止盈以保护利润',
    [LocaleType.ZH_TW]: '{{symbol}} 風險增加，大部分止盈以保護利潤',
    [LocaleType.EN_US]: '{{symbol}} risk increases, most of the stop profits to protect profits',
    [LocaleType.VI_VN]: '{{symbol}} rủi ro gia tăng, chốt lời phần lớn để bảo vệ lợi nhuận'
  },
  content: {
    [LocaleType.ZH_CN]: '{{symbol}} 疑似主力大量减持，现报{{price}}，24小时涨跌幅{{percentChange24h}}，注意市场风险。',
    [LocaleType.ZH_TW]: '{{symbol}} 疑似主力大量減持，現報{{price}}，24小時漲跌幅{{percentChange24h}}，留意市場風險。',
    [LocaleType.EN_US]: '{{symbol}} suspected main force reduced holdings, now reported {{price}}, 24H Change: {{percentChange24h}}, pay attention to market risks.',
    [LocaleType.VI_VN]: '{{symbol}} nghi ngờ giảm nắm giữ lượng lớn từ các nhà đầu tư tổ chức, hiện giao dịch ở {{price}}, Thay đổi 24H {{percentChange24h}}, cần lưu ý rủi ro thị trường.'
  },
  tags: [
    {
      label: {
        [LocaleType.ZH_CN]: '主力出逃',
        [LocaleType.ZH_TW]: '主力出逃',
        [LocaleType.EN_US]: 'Holding Plummet',
        [LocaleType.VI_VN]: 'Dòng tiền lớn rút lui'
      },
      className: 'error'
    },
    'score'
  ]
})

// 增持
templateMap.set(3, {
  title: {
    [LocaleType.ZH_CN]: '{{symbol}} 疑似主力增持，注意市场变化',
    [LocaleType.ZH_TW]: '{{symbol}} 疑似主力增持，留意市場變化',
    [LocaleType.EN_US]: '{{symbol}} is suspected to be the whales to increase holdings, pay attention to market risks',
    [LocaleType.VI_VN]: '{{symbol}} Nghi ngờ dòng tiền lớn gia tăng nắm giữ, chú ý biến động thị trường'
  },
  content: {
    [LocaleType.ZH_CN]: '{{symbol}} 疑似主力持仓增加，现报{{price}}，24小时涨跌幅{{percentChange24h}}，市场情绪乐观，但需注意高抛风险。',
    [LocaleType.ZH_TW]: '{{symbol}} 疑似主力持倉增加，現報{{price}}，24小時漲跌幅{{percentChange24h}}，市場情緒樂觀，但需留意高拋風險。',
    [LocaleType.EN_US]: '{{symbol}}\'s net capital inflow in CEX has increased, the price is {{price}}, 24H Change: {{percentChange24h}}, market sentiment is optimistic, but pay attention to the risk of high selling.',
    [LocaleType.VI_VN]: '{{symbol}} nghi ngờ tỷ trọng nắm giữ của dòng tiền lớn gia tăng, hiện giao dịch ở {{price}}, Thay đổi 24H {{percentChange24h}}, tâm lý thị trường lạc quan, nhưng cần lưu ý rủi ro bán ở vùng giá cao.'
  },
  tags: [
    {
      label: {
        [LocaleType.ZH_CN]: '主力增持',
        [LocaleType.ZH_TW]: '主力增持',
        [LocaleType.EN_US]: 'Holding Increase',
        [LocaleType.VI_VN]: 'Dòng tiền lớn tăng nắm giữ'
      },
      className: 'mark'
    },
    'score'
  ]
})

// 减持
templateMap.set(4, {
  title: {
    [LocaleType.ZH_CN]: '{{symbol}} 疑似主力减持，注意市场风险',
    [LocaleType.ZH_TW]: '{{symbol}} 疑似主力減持，留意市場風險',
    [LocaleType.EN_US]: '{{symbol}} is suspected to be the whales to reduce holdings, pay attention to market risks',
    [LocaleType.VI_VN]: '{{symbol}} nghi ngờ dòng tiền lớn giảm nắm giữ, cần lưu ý rủi ro thị trường'
  },
  content: {
    [LocaleType.ZH_CN]: '{{symbol}} 疑似主力持仓减少，现报{{price}}，24小时涨跌幅{{percentChange24h}}，注意市场风险。',
    [LocaleType.ZH_TW]: '{{symbol}} 疑似主力持倉減少，現報{{price}}，24小時漲跌幅{{percentChange24h}}，留意市場風險。',
    [LocaleType.EN_US]: '{{symbol}} suspected main force holdings decreased, now reported {{price}}, 24H Change: {{percentChange24h}}, pay attention to market risks.',
    [LocaleType.VI_VN]: '{{symbol}} nghi ngờ tỷ trọng nắm giữ của dòng tiền lớn giảm, hiện giao dịch ở {{price}}, Thay đổi 24H {{percentChange24h}}, cần lưu ý rủi ro thị trường.'
  },
  tags: [
    {
      label: {
        [LocaleType.ZH_CN]: '主力减持',
        [LocaleType.ZH_TW]: '主力減持',
        [LocaleType.EN_US]: 'Holding Decrease',
        [LocaleType.VI_VN]: 'Dòng tiền lớn giảm nắm giữ'
      },
      className: 'error'
    },
    'score'
  ]
})

// 主力入场
templateMap.set(5, {
  title: {
    [LocaleType.ZH_CN]: 'AI捕获疑似有潜力的代币，开始实时追踪 {{symbol}}',
    [LocaleType.ZH_TW]: 'AI捕捉疑似有潛力的代幣，開始即時追蹤 {{symbol}}',
    [LocaleType.EN_US]: 'AI captures suspected potential tokens and starts tracking {{symbol}} in real-time',
    [LocaleType.VI_VN]: 'AI phát hiện token có tiềm năng, bắt đầu theo dõi thời gian thực {{symbol}}'
  },
  content: {
    [LocaleType.ZH_CN]: '{{symbol}} 现报{{price}}，24小时涨跌幅{{percentChange24h}}，当前AI评分{{scoring}}，请注意市场风险。',
    [LocaleType.ZH_TW]: '{{symbol}} 現報{{price}}，24小時漲跌幅{{percentChange24h}}，當前AI評分{{scoring}}，請注意市場風險。',
    [LocaleType.EN_US]: '{{symbol}} is currently priced at {{price}}, 24H Change: {{percentChange24h}}, current AI score {{scoring}}, please pay attention to market risks.',
    [LocaleType.VI_VN]: '{{symbol}} hiện giao dịch ở {{price}}, Thay đổi 24H {{percentChange24h}}, điểm số AI hiện tại {{scoring}}, xin lưu ý rủi ro thị trường.'
  },
  tags: [
    'potential',
    'score'
  ]
})

// 止损退榜1
templateMap.set(6, {
  title: {
    [LocaleType.ZH_CN]: '{{symbol}} 本轮机会看涨监控追踪结束，注意防范突发风险',
    [LocaleType.ZH_TW]: '{{symbol}} 本輪機會看漲監控追蹤結束，注意防範突發風險',
    [LocaleType.EN_US]: 'Monitoring and tracking of bullish opportunity for this round on {{symbol}} has concluded. Beware of sudden risks',
    [LocaleType.VI_VN]: 'Theo dõi và giám sát cơ hội tăng giá cho đợt này của {{symbol}} đã kết thúc. Chú ý phòng ngừa rủi ro đột xuất'
  },
  content: {
    [LocaleType.ZH_CN]: '{{symbol}} 实时追踪结束，现报{{price}}，24小时涨跌幅{{percentChange24h}}，注意防范突发风险和关注下一次行情机会监控。',
    [LocaleType.ZH_TW]: '{{symbol}} 實時追蹤結束，現報{{price}}，24小時漲跌幅{{percentChange24h}}，注意防範突發風險和關注下一次行情機會監控。',
    [LocaleType.EN_US]: 'Real-time tracking for {{symbol}} has ended. Current price: {{price}}, 24Hr change: {{percentChange24h}}. Beware of sudden risks and stay tuned for the next market opportunity monitoring.',
    [LocaleType.VI_VN]: 'Theo dõi thời gian thực cho {{symbol}} đã kết thúc. Giá hiện tại: {{price}}, biến động 24H: {{percentChange24h}}. Chú ý phòng ngừa rủi ro đột xuất và hãy theo dõi cho đợt giám sát cơ hội thị trường tiếp theo.'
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
    'score'
  ]
})

// 加入风险榜
templateMap.set(7, {
  title: {
    [LocaleType.ZH_CN]: '{{symbol}} 风险增加，注意市场风险',
    [LocaleType.ZH_TW]: '{{symbol}} 風險增加，註意市場風險',
    [LocaleType.EN_US]: '{{symbol}} Risk Increased',
    [LocaleType.VI_VN]: '{{symbol}} rủi ro gia tăng, cần lưu ý rủi ro thị trường'
  },
  content: {
    [LocaleType.ZH_CN]: '{{symbol}} 疑似主力大量减持，价格有下跌风险，现报{{price}}，24小时涨跌幅{{percentChange24h}}，大部分止盈以保护利润。',
    [LocaleType.ZH_TW]: '{{symbol}} 疑似主力大量減持，價格有下跌風險，現報{{price}}，24小時漲跌幅{{percentChange24h}}，大部分止盈以保護利潤。',
    [LocaleType.EN_US]: 'Large-scale {{symbol}} outflow detected. Price may face downward pressure. Current price: {{price}}, Change: {{percentChange24h}}. Majority of positions partially closed.',
    [LocaleType.VI_VN]: '{{symbol}} nghi ngờ dòng tiền lớn giảm nắm giữ với khối lượng đáng kể, giá có nguy cơ giảm, hiện giao dịch ở {{price}}, Thay đổi 24H {{percentChange24h}}, nên chốt lời phần lớn để bảo vệ lợi nhuận.'
  },
  tags: [
    {
      label: {
        [LocaleType.ZH_CN]: '下跌风险',
        [LocaleType.ZH_TW]: '下跌风险',
        [LocaleType.EN_US]: 'Short',
        [LocaleType.VI_VN]: 'nguy cơ giảm giá'
      },
      className: 'error'
    }
  ]
})

// 退出风险
templateMap.set(8, {
  title: {
    [LocaleType.ZH_CN]: '{{symbol}} 本轮风险看跌监控追踪结束，注意市场行情变化',
    [LocaleType.ZH_TW]: '{{symbol}} 本輪風險看跌監控追蹤結束，注意市場行情變化',
    [LocaleType.EN_US]: 'Monitoring and tracking of bearish risk for this round on {{symbol}} has concluded. Please note market changes',
    [LocaleType.VI_VN]: 'Theo dõi và giám sát rủi ro giảm giá cho đợt này của {{symbol}} đã kết thúc. Vui lòng lưu ý biến động thị trường'
  },
  content: {
    [LocaleType.ZH_CN]: '{{symbol}} 实时追踪结束，现报{{price}}，24小时涨跌幅{{percentChange24h}}，关注下一次风险看跌监控。',
    [LocaleType.ZH_TW]: '{{symbol}} 實時追蹤結束，現報{{price}}，24小時漲跌幅{{percentChange24h}}，關注下一次風險看跌監控。',
    [LocaleType.EN_US]: 'Real-time tracking for {{symbol}} has ended. Current price: {{price}}, 24H change: {{percentChange24h}}. Stay tuned for the next bearish risk monitoring',
    [LocaleType.VI_VN]: 'Theo dõi thời gian thực cho {{symbol}} đã kết thúc. Giá hiện tại: {{price}}, biến động 24H: {{percentChange24h}}. Hãy theo dõi cho đợt giám sát rủi ro giảm giá tiếp theo.'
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
    }
  ]
})

// 涨幅止盈
templateMap.set(16, {
  title: {
    [LocaleType.ZH_CN]: '{{symbol}} 追踪后的涨幅超过{{gains}}，移动止盈以保护利润',
    [LocaleType.ZH_TW]: '{{symbol}} 追蹤後的漲幅超過{{gains}}，移動止盈以保護利潤',
    [LocaleType.EN_US]: '{{symbol}} tracking increase of more than {{gains}}, move the stop profit to protect profits',
    [LocaleType.VI_VN]: '{{symbol}} mức tăng sau khi theo dõi vượt {{gains}}, áp dụng chốt lời di động để bảo vệ lợi nhuận'
  },
  content: {
    [LocaleType.ZH_CN]: 'AI追踪后涨幅{{gains}}，现报{{price}}，注意移动止盈以保护利润。',
    [LocaleType.ZH_TW]: 'AI追蹤後漲幅{{gains}}，現報{{price}}，留意移動止盈以保護利潤。',
    [LocaleType.EN_US]: 'AI tracking increase of {{gains}}, the current price is {{price}}, pay attention to move the stop profit to protect profits.',
    [LocaleType.VI_VN]: 'Sau khi theo dõi bằng AI tăng {{gains}}, hiện giao dịch ở {{price}}, chú ý chốt lời di động để bảo vệ lợi nhuận.'
  },
  tags: [
    {
      label: {
        [LocaleType.ZH_CN]: '上涨止盈',
        [LocaleType.ZH_TW]: '上漲止盈',
        [LocaleType.EN_US]: 'Take Profit',
        [LocaleType.VI_VN]: 'Chốt lời khi tăng giá'
      },
      className: 'success'
    },
    'score'
  ]
})

// 跌幅止盈
templateMap.set(17, {
  title: {
    [LocaleType.ZH_CN]: '{{symbol}} 追踪达到最大涨幅后，跌幅超过{{decline}}，移动止盈以保护利润',
    [LocaleType.ZH_TW]: '{{symbol}} 追蹤達到最大漲幅後，跌幅超過{{decline}}，移動止盈以保護利潤',
    [LocaleType.EN_US]: '{{symbol}} fell more than {{decline}} after tracking, move the stop profit to protect profits',
    [LocaleType.VI_VN]: '{{symbol}} sau khi theo dõi đạt mức tăng tối đa, mức giảm vượt {{decline}}, áp dụng chốt lời di động để bảo vệ lợi nhuận'
  },
  content: {
    [LocaleType.ZH_CN]: 'AI 追踪后上涨，达到最大涨幅后下跌，跌幅超过{{decline}}，现报{{price}}，注意移动止盈以保护利润。',
    [LocaleType.ZH_TW]: 'AI 追蹤後上漲，達到最大漲幅後下跌，跌幅超過{{decline}}，現報{{price}}，留意移動止盈以保護利潤。',
    [LocaleType.EN_US]: 'AI rose after tracking, and the decline after the rise was {{decline}}, and the current price is {{price}}. Pay attention to moving the stop profit to protect profits.',
    [LocaleType.VI_VN]: 'Sau khi theo dõi bằng AI tăng giá, đạt mức tăng tối đa rồi giảm, mức giảm vượt {{decline}}, hiện giao dịch ở {{price}}, chú ý chốt lời di động để bảo vệ lợi nhuận.'
  },
  tags: [
    {
      label: {
        [LocaleType.ZH_CN]: '下跌止盈',
        [LocaleType.ZH_TW]: '下跌止盈',
        [LocaleType.EN_US]: 'Take Profit',
        [LocaleType.VI_VN]: 'Chốt lời khi giảm giá'
      },
      className: 'error'
    },
    'score'
  ]
})

// 止损退榜2
templateMap.set(18, {
  title: {
    [LocaleType.ZH_CN]: '{{symbol}} 本轮机会看涨监控追踪结束，注意防范突发风险',
    [LocaleType.ZH_TW]: '{{symbol}} 本輪機會看漲監控追蹤結束，注意防範突發風險',
    [LocaleType.EN_US]: 'Monitoring and tracking of bullish opportunity for this round on {{symbol}} has concluded. Beware of sudden risks',
    [LocaleType.VI_VN]: 'Theo dõi và giám sát cơ hội tăng giá cho đợt này của {{symbol}} đã kết thúc. Chú ý phòng ngừa rủi ro đột xuất'
  },
  content: {
    [LocaleType.ZH_CN]: '{{symbol}} 实时追踪结束，现报{{price}}，AI追踪期间最大涨幅{{gains}}，注意防范突发风险和关注下一次行情机会监控。',
    [LocaleType.ZH_TW]: '{{symbol}} 實時追蹤結束，現報{{price}}，AI追蹤期間最大漲幅{{gains}}，注意防範突發風險和關注下一次行情機會監控。',
    [LocaleType.EN_US]: 'Real-time tracking for {{symbol}} has ended. Current price: {{price}}. Maximum gain during AI tracking period: {{gains}}. Beware of sudden risks and stay tuned for the next market opportunity monitoring.',
    [LocaleType.VI_VN]: 'Theo dõi thời gian thực cho {{symbol}} đã kết thúc. Giá hiện tại: {{price}}. Mức tăng tối đa trong giai đoạn AI theo dõi: {{gains}}. Chú ý phòng ngừa rủi ro đột xuất và hãy theo dõi cho đợt giám sát cơ hội thị trường tiếp theo.'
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
    }
  ]
})

// 下跌止盈
templateMap.set(19, {
  title: {
    [LocaleType.ZH_CN]: '{{symbol}} 追踪后的跌幅超过{{riskDecline}}，注意市场风险',
    [LocaleType.ZH_TW]: '{{symbol}} 追蹤後的跌幅超過{{riskDecline}}，註意市場風險',
    [LocaleType.EN_US]: '{{symbol}} Dropped Over {{riskDecline}} Since Tracking Started',
    [LocaleType.VI_VN]: '{{symbol}} mức giảm sau khi theo dõi vượt {{riskDecline}}, cần lưu ý rủi ro thị trường'
  },
  content: {
    [LocaleType.ZH_CN]: 'AI追踪后下跌，且跌幅超过{{riskDecline}}，现报{{price}}，移动止盈以保护利润。',
    [LocaleType.ZH_TW]: 'AI追蹤後下跌，且跌幅超過{{riskDecline}}，現報{{price}}，移動止盈以保護利潤。',
    [LocaleType.EN_US]: '{{symbol}} price declined over {{riskDecline}} after tracking began. Current price: {{price}}. Trailing take-profit triggered.',
    [LocaleType.VI_VN]: 'Sau khi theo dõi bằng AI giảm giá, và mức giảm vượt {{riskDecline}}, hiện giao dịch ở {{price}}, áp dụng chốt lời di động để bảo vệ lợi nhuận.'
  },
  tags: [
    {
      label: {
        [LocaleType.ZH_CN]: '下跌止盈',
        [LocaleType.ZH_TW]: '下跌止盈',
        [LocaleType.EN_US]: 'Take Profit',
        [LocaleType.VI_VN]: 'Chốt lời khi giảm giá'
      },
      className: 'error'
    }
  ]
})

// 反弹止盈 移动止盈
templateMap.set(22, {
  title: {
    [LocaleType.ZH_CN]: '{{symbol}} 追踪下跌后反弹，且反弹涨幅超过{{rebound}}，注意市场风险',
    [LocaleType.ZH_TW]: '{{symbol}} 追蹤下跌後反彈，且反彈漲幅超過{{rebound}}，註意市場風險',
    [LocaleType.EN_US]: '{{symbol}} Rebounded Over {{rebound}} After Decline',
    [LocaleType.VI_VN]: '{{symbol}} sau khi giảm theo dõi đã phục hồi, và mức phục hồi vượt {{rebound}}, cần lưu ý rủi ro thị trường'
  },
  content: {
    [LocaleType.ZH_CN]: '{{symbol}} 下跌幅度超过{{riskDecline}}，且触底后反弹超过{{rebound}}，移动止盈以保护利润。',
    [LocaleType.ZH_TW]: '{{symbol}} 下跌幅度超過{{riskDecline}}，且觸底後反彈超過{{rebound}}，移動止盈以保護利潤。',
    [LocaleType.EN_US]: '{{symbol}} declined over {{riskDecline}}, then rebounded more than {{rebound}} from the low. Trailing take-profit triggered.',
    [LocaleType.VI_VN]: '{{symbol}} biên độ giảm vượt {{riskDecline}}, và sau khi chạm đáy phục hồi vượt {{rebound}}, áp dụng chốt lời di động để bảo vệ lợi nhuận.'
  },
  tags: [
    {
      label: {
        [LocaleType.ZH_CN]: '下跌后反弹',
        [LocaleType.ZH_TW]: '下跌後反彈',
        [LocaleType.EN_US]: 'Rebound After Drop',
        [LocaleType.VI_VN]: 'Phục hồi sau giảm'
      },
      className: 'error'
    },
    'score'
  ]
})

// 反弹止盈 大部分止盈
templateMap.set(23, {
  title: {
    [LocaleType.ZH_CN]: '{{symbol}} 追踪下跌后反弹，且反弹涨幅超过{{rebound}}，注意市场风险',
    [LocaleType.ZH_TW]: '{{symbol}} 追蹤下跌後反彈，且反彈漲幅超過{{rebound}}，註意市場風險',
    [LocaleType.EN_US]: '{{symbol}} Rebounded Over {{rebound}} After Decline',
    [LocaleType.VI_VN]: '{{symbol}} sau khi giảm theo dõi đã phục hồi, và mức phục hồi vượt {{rebound}}, cần lưu ý rủi ro thị trường'
  },
  content: {
    [LocaleType.ZH_CN]: '{{symbol}} 下跌幅度超过{{riskDecline}}，且触底后反弹超过{{rebound}}，大部分止盈以保护利润。',
    [LocaleType.ZH_TW]: '{{symbol}} 下跌幅度超過{{riskDecline}}，且觸底後反彈超過{{rebound}}，大部分止盈以保護利潤。',
    [LocaleType.EN_US]: '{{symbol}} declined over {{riskDecline}}, then rebounded more than {{rebound}} from the low. Majority take-profit triggered.',
    [LocaleType.VI_VN]: '{{symbol}} biên độ giảm vượt {{riskDecline}}, và sau khi chạm đáy phục hồi vượt {{rebound}}, nên chốt lời phần lớn để bảo vệ lợi nhuận.'
  },
  tags: [
    {
      label: {
        [LocaleType.ZH_CN]: '下跌后反弹',
        [LocaleType.ZH_TW]: '下跌後反彈',
        [LocaleType.EN_US]: 'Rebound After Drop',
        [LocaleType.VI_VN]: 'Phục hồi sau giảm'
      },
      className: 'error'
    }
  ]
})

// 直接上风险上榜
templateMap.set(24, {
  title: {
    [LocaleType.ZH_CN]: 'AI捕获疑似价格高点的代币，开始实时追踪 {{symbol}}',
    [LocaleType.ZH_TW]: 'AI捕獲疑似價格高點的代幣，開始實時追蹤 {{symbol}}',
    [LocaleType.EN_US]: 'Token Detected Near Potential Price Peak and starts tracking {{symbol}} in real-time',
    [LocaleType.VI_VN]: 'AI phát hiện token nghi ngờ đạt đỉnh giá, bắt đầu theo dõi thời gian thực {{symbol}}'
  },
  content: {
    [LocaleType.ZH_CN]: '{{symbol}} 现报{{price}}，24小时涨跌幅{{percentChange24h}}，请注意市场风险。',
    [LocaleType.ZH_TW]: '{{symbol}} 現報{{price}}，24小時漲跌幅{{percentChange24h}}，請註意市場風險。',
    [LocaleType.EN_US]: '{{symbol}} current price: {{price}}, 24H Change: {{percentChange24h}}. Real-time tracking initiated.',
    [LocaleType.VI_VN]: '{{symbol}} hiện giao dịch ở {{price}}, Thay đổi 24H {{percentChange24h}}, xin lưu ý rủi ro thị trường.'
  },
  tags: [
    {
      label: {
        [LocaleType.ZH_CN]: '下跌风险',
        [LocaleType.ZH_TW]: '下跌风险',
        [LocaleType.EN_US]: 'Short',
        [LocaleType.VI_VN]: 'Rủi ro giảm giá'
      },
      className: 'error'
    }
  ]
})

// 资金异动 24H内
templateMap.set(25, {
  title: {
    [LocaleType.ZH_CN]: '{{symbol}} {{tradeType}}资金出现短线行情异动，请重点关注',
    [LocaleType.ZH_TW]: '{{symbol}} {{tradeType}}資金出現短線行情異動，請重點關注',
    [LocaleType.EN_US]: '{{symbol}} {{tradeType}} Funds Shift (Short-Term Signals): High Alert!',
    [LocaleType.VI_VN]: '{{symbol}} Tín hiệu ngắn hạn {{tradeType}} biến động vốn bất thường, cần chú ý quan trọng'
  },
  content: {
    [LocaleType.ZH_CN]: '{{symbol}} 短线内出现大量主力资金异常流入，现报{{price}}，24小时涨跌幅{{percentChange24h}}，请注意市场行情变化。',
    [LocaleType.ZH_TW]: '{{symbol}} 短線內出現大量主力資金異常流入，現報{{price}}，24小時漲跌幅{{percentChange24h}}，請注意市場行情變化。',
    [LocaleType.EN_US]: 'A significant abnormal inflow of major capital has been detected in the short term for {{symbol}}. Current price: {{price}}, 24-hour change: {{percentChange24h}}. Please monitor market movements.',
    [LocaleType.VI_VN]: 'Một lượng lớn dòng tiền chủ lực bất thường đã xuất hiện trong ngắn hạn của {{symbol}}. Giá hiện tại: {{price}}, biến động 24h: {{percentChange24h}}. Vui lòng theo dõi biến động thị trường.'
  },
  tags: [
    {
      label: {
        [LocaleType.ZH_CN]: '短线行情异动',
        [LocaleType.ZH_TW]: '短線行情異動',
        [LocaleType.EN_US]: 'Short-Term Signals',
        [LocaleType.VI_VN]: 'Tín hiệu ngắn hạn'
      },
      className: 'tertiary'
    },
    'tradeType'
  ]
})

// 资金异动 24H外
templateMap.set(27, {
  title: {
    [LocaleType.ZH_CN]: '{{symbol}} {{tradeType}}资金出现趋势行情异动，请重点关注',
    [LocaleType.ZH_TW]: '{{symbol}} {{tradeType}}資金出現趨勢行情異動，請重點關注',
    [LocaleType.EN_US]: '{{symbol}} {{tradeType}} Funds Shift (Trend Signals): High Alert!',
    [LocaleType.VI_VN]: '{{symbol}} Tín hiệu xu hướng {{tradeType}} biến động vốn bất thường, cần chú ý quan trọng'
  },
  content: {
    [LocaleType.ZH_CN]: '{{symbol}} 趋势内出现大量主力资金异常流入，现报{{price}}，24小时涨跌幅{{percentChange24h}}，请注意市场行情变化。',
    [LocaleType.ZH_TW]: '{{symbol}} 趨勢內出現大量主力資金異常流入，現報{{price}}，24小時漲跌幅{{percentChange24h}}，請注意市場行情變化。',
    [LocaleType.EN_US]: 'A significant abnormal inflow of major capital has been detected within the trend for {{symbol}}. Current price: {{price}}, 24-hour change: {{percentChange24h}}. Please monitor market movements.',
    [LocaleType.VI_VN]: 'Một lượng lớn dòng tiền chủ lực bất thường đã xuất hiện trong xu hướng của {{symbol}}. Giá hiện tại: {{price}}, biến động 24h: {{percentChange24h}}. Vui lòng theo dõi biến động thị trường.'
  },
  tags: [
    {
      label: {
        [LocaleType.ZH_CN]: '趋势行情异动',
        [LocaleType.ZH_TW]: '趨勢行情異動',
        [LocaleType.EN_US]: 'Trend Signals',
        [LocaleType.VI_VN]: 'Tín hiệu xu hướng'
      },
      className: 'sky'
    },
    'tradeType'
  ]
})

// 主力增持加速
templateMap.set(28, {
  title: {
    [LocaleType.ZH_CN]: '{{symbol}} 疑似主力增持加速，可能有上涨行情，注意市场变化',
    [LocaleType.ZH_TW]: '{{symbol}} 疑似主力增持加速，可能有上漲行情，注意市場變化',
    [LocaleType.EN_US]: '{{symbol}} Whale Accumulation Accelerating – Upside Potential',
    [LocaleType.VI_VN]: '{{symbol}} nghi ngờ dòng tiền lớn tăng tốc nắm giữ, có thể xuất hiện xu hướng tăng, cần lưu ý biến động thị trường'
  },
  content: {
    [LocaleType.ZH_CN]: '{{symbol}} 疑似主力大量买入中，现报{{price}}，24小时涨跌幅{{percentChange24h}}，市场情绪乐观，但需注意高抛风险。',
    [LocaleType.ZH_TW]: '{{symbol}} 疑似主力大量買入中，現報{{price}}，24小時漲跌幅{{percentChange24h}}，市場情緒樂觀，但需注意高拋風險。',
    [LocaleType.EN_US]: '{{symbol}} appears to be under heavy accumulation by whales. Current price: {{price}}, 24H Change: {{percentChange24h}}. Market sentiment is optimistic, but be cautious of potential profit-taking risks.',
    [LocaleType.VI_VN]: '{{symbol}} nghi ngờ dòng tiền lớn đang mua vào với khối lượng đáng kể, hiện giao dịch ở {{price}}, Thay đổi 24H {{percentChange24h}}, tâm lý thị trường lạc quan, nhưng cần lưu ý rủi ro bán ở vùng giá cao'
  },
  tags: [
    {
      label: {
        [LocaleType.ZH_CN]: '主力增持加速',
        [LocaleType.ZH_TW]: '主力增持加速',
        [LocaleType.EN_US]: 'Accelerating',
        [LocaleType.VI_VN]: 'Dòng tiền lớn tăng tốc nắm giữ'
      },
      className: 'mark'
    },
    'score'
  ]
})

// 主力持仓减少加速
templateMap.set(29, {
  title: {
    [LocaleType.ZH_CN]: '{{symbol}} 疑似主力持仓减少加速，价格可能下跌，注意市场风险',
    [LocaleType.ZH_TW]: '{{symbol}} 疑似主力持倉減少加速，價格可能下跌，注意市場風險',
    [LocaleType.EN_US]: '{{symbol}} Whale Distribution Accelerating – Downside Risk',
    [LocaleType.VI_VN]: '{{symbol}} nghi ngờ tỷ trọng nắm giữ của dòng tiền lớn giảm tốc, giá có thể giảm, cần lưu ý rủi ro thị trường'
  },
  content: {
    [LocaleType.ZH_CN]: '{{symbol}} 疑似主力大量抛售，现报{{price}}，24小时涨跌幅{{percentChange24h}}，注意市场风险。',
    [LocaleType.ZH_TW]: '{{symbol}} 疑似主力大量拋售，現報{{price}}，24小時漲跌幅{{percentChange24h}}，注意市場風險。',
    [LocaleType.EN_US]: '{{symbol}} appears to be under heavy selling pressure from whales. Current price: {{price}}, 24H Change: {{percentChange24h}}. Market risk is rising – proceed with caution.',
    [LocaleType.VI_VN]: 'Nghi ngờ dòng tiền lớn đang bán ra khối lượng lớn, hiện giao dịch ở {{price}}, Thay đổi 24H {{percentChange24h}}, cần lưu ý rủi ro thị trường.'
  },
  tags: [
    {
      label: {
        [LocaleType.ZH_CN]: '持仓减少加速',
        [LocaleType.ZH_TW]: '持倉減少加速',
        [LocaleType.EN_US]: 'Accelerating',
        [LocaleType.VI_VN]: 'Tỷ trọng nắm giữ giảm tốc'
      },
      className: 'mark'
    },
    'score'
  ]
})

// 保本提示
templateMap.set(30, {
  title: {
    [LocaleType.ZH_CN]: '{{symbol}} 追踪后的涨幅超过{{gains}}，注意保护本金',
    [LocaleType.ZH_TW]: '{{symbol}} 追蹤後的漲幅超過{{gains}}，注意保護本金',
    [LocaleType.EN_US]: '{{symbol}} tracking increase of more than {{gains}}, Protect Your Capital',
    [LocaleType.VI_VN]: '{{symbol}} mức tăng sau khi theo dõi vượt {{gains}}, cần chú ý bảo vệ vốn gốc'
  },
  content: {
    [LocaleType.ZH_CN]: 'AI追踪后涨幅{{gains}}，现报{{price}}，注意保护本金。',
    [LocaleType.ZH_TW]: 'AI追蹤後漲幅{{gains}}，現報{{price}}，注意保護本金。',
    [LocaleType.EN_US]: 'AI tracking increase of {{gains}}, the current price is {{price}}. Consider taking measures to protect your capital.',
    [LocaleType.VI_VN]: 'Sau khi theo dõi bằng AI tăng {{gains}}, hiện giao dịch ở {{price}}, cần chú ý bảo vệ vốn gốc'
  },
  tags: [
    {
      label: {
        [LocaleType.ZH_CN]: '保护本金',
        [LocaleType.ZH_TW]: '保護本金',
        [LocaleType.EN_US]: 'Protect Your Capital',
        [LocaleType.VI_VN]: 'Bảo vệ vốn gốc'
      },
      className: 'error'
    },
    'score'
  ]
})

// 保本提示
templateMap.set(31, {
  title: {
    [LocaleType.ZH_CN]: '{{symbol}} 追踪后的跌幅超过{{riskDecline}}，注意保护本金',
    [LocaleType.ZH_TW]: '{{symbol}} 追蹤後的跌幅超過{{riskDecline}}，注意保護本金',
    [LocaleType.EN_US]: '{{symbol}} Dropped Over {{riskDecline}} Since Tracking Started, Protect Your Capital',
    [LocaleType.VI_VN]: '{{symbol}} mức giảm sau khi theo dõi vượt {{riskDecline}}, cần chú ý bảo vệ vốn gốc'
  },
  content: {
    [LocaleType.ZH_CN]: 'AI追踪后下跌，且幅度超过{{riskDecline}}，现报{{price}}，注意保护本金。',
    [LocaleType.ZH_TW]: 'AI追蹤後下跌，且幅度超過{{riskDecline}}，現報{{price}}，注意保護本金。',
    [LocaleType.EN_US]: '{{symbol}} price declined over {{riskDecline}} after tracking began. Current price: {{price}}. Consider taking measures to protect your capital.',
    [LocaleType.VI_VN]: 'Sau khi theo dõi bằng AI giảm giá, và biên độ vượt {{riskDecline}}, hiện giao dịch ở {{price}}, cần chú ý bảo vệ vốn gốc'
  },
  tags: [
    {
      label: {
        [LocaleType.ZH_CN]: '保护本金',
        [LocaleType.ZH_TW]: '保護本金',
        [LocaleType.EN_US]: 'Protect Your Capital',
        [LocaleType.VI_VN]: 'Bảo vệ vốn gốc'
      },
      className: 'error'
    },
    'score'
  ]
})

export {
  templateMap
}
