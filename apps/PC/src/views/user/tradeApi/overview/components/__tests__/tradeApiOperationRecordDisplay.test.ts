import { describe, expect, it } from 'vitest'
import {
  resolveTradeApiOperationDirection,
  resolveTradeApiOperationSourceLabel,
  resolveTradeApiOperationStrategyLabel
} from '../tradeApiOperationRecordDisplay'

const labels = {
  buy: '买入',
  sell: '卖出',
  openLong: '开多',
  openShort: '开空',
  closeLong: '平多',
  closeShort: '平空',
  normal: '普通',
  tpsl: '止盈止损',
  trigger: '计划委托',
  trailing: '追踪委托',
  platform: '平台',
  api: 'API',
  web: 'Web',
  app: 'App',
  system: '系统',
  flashClose: '闪电平仓',
  reverse: '反手',
  unknown: '未知'
}

describe('tradeApiOperationRecordDisplay', () => {
  it('renders spot side by side only', () => {
    expect(resolveTradeApiOperationDirection({ type: 1, side: 1, tradeSide: null }, labels)).toEqual({
      label: '买入',
      tone: 'buy'
    })
    expect(resolveTradeApiOperationDirection({ type: 1, side: 2, tradeSide: 'close' }, labels)).toEqual({
      label: '卖出',
      tone: 'sell'
    })
  })

  it('renders futures direction by tradeSide and side', () => {
    expect(resolveTradeApiOperationDirection({ type: 2, side: 1, tradeSide: 'open' }, labels).label).toBe('开多')
    expect(resolveTradeApiOperationDirection({ type: 2, side: 2, tradeSide: 'open' }, labels).label).toBe('开空')
    expect(resolveTradeApiOperationDirection({ type: 2, side: 1, tradeSide: 'close' }, labels).label).toBe('平空')
    expect(resolveTradeApiOperationDirection({ type: 2, side: 2, tradeSide: 'close' }, labels).label).toBe('平多')
  })

  it('falls back to buy or sell when futures tradeSide is missing', () => {
    expect(resolveTradeApiOperationDirection({ type: 2, side: 1, tradeSide: null }, labels).label).toBe('买入')
    expect(resolveTradeApiOperationDirection({ type: 2, side: 2, tradeSide: null }, labels).label).toBe('卖出')
  })

  it('renders strategy labels without inferring take-profit or stop-loss subtype', () => {
    expect(resolveTradeApiOperationStrategyLabel(null, labels)).toBe('普通')
    expect(resolveTradeApiOperationStrategyLabel('TPSL', labels)).toBe('止盈止损')
    expect(resolveTradeApiOperationStrategyLabel('TRIGGER', labels)).toBe('计划委托')
    expect(resolveTradeApiOperationStrategyLabel('TRAILING', labels)).toBe('追踪委托')
    expect(resolveTradeApiOperationStrategyLabel('NEW_STRATEGY', labels)).toBe('未知')
  })

  it('renders order source labels with safe fallback', () => {
    expect(resolveTradeApiOperationSourceLabel('PLATFORM', labels)).toBe('平台')
    expect(resolveTradeApiOperationSourceLabel('API', labels)).toBe('API')
    expect(resolveTradeApiOperationSourceLabel('WEB', labels)).toBe('Web')
    expect(resolveTradeApiOperationSourceLabel('APP', labels)).toBe('App')
    expect(resolveTradeApiOperationSourceLabel('SYS', labels)).toBe('系统')
    expect(resolveTradeApiOperationSourceLabel('TPSL', labels)).toBe('止盈止损')
    expect(resolveTradeApiOperationSourceLabel('FLASH_CLOSE', labels)).toBe('闪电平仓')
    expect(resolveTradeApiOperationSourceLabel('REVERSE', labels)).toBe('反手')
    expect(resolveTradeApiOperationSourceLabel('UNKNOWN', labels)).toBe('--')
    expect(resolveTradeApiOperationSourceLabel(null, labels)).toBe('--')
    expect(resolveTradeApiOperationSourceLabel('SOMEWHERE', labels)).toBe('--')
  })
})
