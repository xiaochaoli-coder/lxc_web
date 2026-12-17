import Mock from 'mockjs'
import { mockIcon } from './index'

const Random = Mock.Random

export function mockTokenFlow() {
  return {
    keyword: Random.id(),
    favor: false,
    symbol: '',
    inAmount: Random.integer(0, 1000000),
    inValue: Random.integer(0, 1000000),
    inCount: Random.integer(0, 100),
    outAmount: Random.integer(0, 1000000),
    outValue: Random.integer(0, 1000000),
    outCount: Random.integer(0, 100),
    inFlowValue: Random.integer(-1000000, 1000000),
    icon: mockIcon,
    mockTrade: true,
    preInFlowValue: Random.integer(0, 1000000),
    preInAmount: Random.integer(0, 1000000),
    preInValue: Random.integer(0, 1000000),
    preInCount: Random.integer(0, 1000000),
    preOutAmount: Random.integer(0, 1000000),
    preOutValue: Random.integer(0, 1000000),
    preOutCount: Random.integer(0, 1000000),
    vipLimit: false,
    inFlowValueChange: Random.float(-1, 1)
  }
}
