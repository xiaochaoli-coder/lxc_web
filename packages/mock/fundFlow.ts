import type { CapitalFlow } from '@valulu/enums'
import Mock from 'mockjs'
import { mockIcon } from './index'

const Random = Mock.Random

export function mockHistory(type: CapitalFlow) {
  return {
    symbol: '',
    keyword: Random.id(),
    type,
    date: Random.date('yyyy-MM-dd A HH:mm:ss'), // "2025-11-28 20:00:00",
    icon: mockIcon,
    coinPrice: Random.natural(0, 1000),
    timeParticleData: {
      m5: Random.integer(-1000000, 1000000),
      m15: Random.integer(-1000000, 1000000),
      m30: Random.integer(-1000000, 1000000),
      H1: Random.integer(-1000000, 1000000),
      H2: Random.integer(-1000000, 1000000),
      H4: Random.integer(-1000000, 1000000),
      H8: Random.integer(-1000000, 1000000),
      H12: Random.integer(-1000000, 1000000),
      H24: Random.integer(-1000000, 1000000),
      D2: Random.integer(-1000000, 1000000),
      D3: Random.integer(-1000000, 1000000),
      D5: Random.integer(-1000000, 1000000),
      D7: Random.integer(-1000000, 1000000),
      D10: Random.integer(-1000000, 1000000),
      D15: Random.integer(-1000000, 1000000),
      D30: Random.integer(-1000000, 1000000),
      D40: Random.integer(-1000000, 1000000),
      D50: Random.integer(-1000000, 1000000),
      D60: Random.integer(-1000000, 1000000),
      D90: Random.integer(-1000000, 1000000)
    },
    vipLimit: false,
    favor: false
  }
}
