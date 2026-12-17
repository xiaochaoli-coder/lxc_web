import { describe, expect, it } from 'vitest'
import { mergeChartTrend } from './chartTrend'

function point(timestamp: number, nav: string) {
  return { nav: Number(nav), rawNav: nav, timestamp }
}

describe('mergeChartTrend', () => {
  it('keeps the only available series', () => {
    const backtest = [point(1, '1')]
    const live = [point(2, '2')]

    expect(mergeChartTrend(backtest, [])).toEqual(backtest)
    expect(mergeChartTrend([], live)).toEqual(live)
  })

  it('removes overlapping backtest points and keeps live points', () => {
    expect(mergeChartTrend(
      [point(1, '1'), point(2, '2'), point(3, '3')],
      [point(2, '20'), point(3, '30')]
    )).toEqual([
      point(1, '1'),
      point(1, '20'),
      point(2, '20'),
      point(3, '30')
    ])
  })

  it('uses the first live NAV to fill the gap after backtest data', () => {
    expect(mergeChartTrend(
      [point(1, '1'), point(2, '2')],
      [point(4, '4'), point(5, '5')]
    )).toEqual([
      point(1, '1'),
      point(2, '2'),
      point(2, '4'),
      point(4, '4'),
      point(5, '5')
    ])
  })

  it('uses live data when it begins before all backtest data', () => {
    const live = [point(1, '10'), point(2, '20')]
    expect(mergeChartTrend([point(3, '3')], live)).toEqual(live)
  })
})
