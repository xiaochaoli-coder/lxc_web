import Mock from 'mockjs'

const Random = Mock.Random

export function mockFund(type: 'stop' | 'contract') {
  return {
    [`${type}TradeIn`]: Random.integer(-1000000, 1000000),
    [`${type}TradeOut`]: Random.integer(-1000000, 1000000),
    [`${type}TradeInflow`]: Random.integer(-1000000, 1000000),
    [`${type}TradeAmount`]: Random.integer(-1000000, 1000000),
    [`${type}TradeInflowChange`]: Random.float(-1, 1),
    [`${type}TradeAmountChange`]: Random.float(-1, 1)
  }
}
