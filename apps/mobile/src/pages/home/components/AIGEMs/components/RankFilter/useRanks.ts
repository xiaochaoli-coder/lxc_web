import { $t } from '@/utils'

export function useRanks() {
  // 市值
  const marketRankings = reactive([
    { text: `${$t('AIGEMs.top')}50`, value: 't:50' },
    { text: `${$t('AIGEMs.top')}100`, value: 't:100' },
    { text: `${$t('AIGEMs.top')}200`, value: 't:200' }
  ])

  // 涨跌幅
  const fluctuationRankings = reactive([
    { text: `${$t('AIGEMs.top')}50`, value: 't:50' },
    { text: `${$t('AIGEMs.top')}100`, value: 't:100' },
    { text: `${$t('AIGEMs.last')}100`, value: 'b:100' },
    { text: `${$t('AIGEMs.last')}50`, value: 'b:50' }
  ])

  // 偏离度
  const deviationRankings = reactive([
    { text: '<-50%', value: 'lt:-50' },
    { text: '-50%-0%', value: 'r:-50_0' },
    { text: '0%-50%', value: 'r:0_50' },
    { text: '50%-100%', value: 'r:50_100' }
  ])

  // 净流入
  const inflowRankings = reactive([
    { text: `${$t('AIGEMs.top')}50`, value: 't:50' },
    { text: `${$t('AIGEMs.top')}100`, value: 't:100' },
    { text: `${$t('AIGEMs.last')}100`, value: 'b:100' },
    { text: `${$t('AIGEMs.last')}50`, value: 'b:50' }
  ])

  // 交易量
  const volumeRankings = reactive([
    { text: `${$t('AIGEMs.top')}50`, value: 't:50' },
    { text: `${$t('AIGEMs.top')}100`, value: 't:100' },
    { text: `${$t('AIGEMs.last')}100`, value: 'b:100' },
    { text: `${$t('AIGEMs.last')}50`, value: 'b:50' }
  ])

  function parseRankingValue(value: string) {
    if (!value) return null

    const payload: { direction?: boolean, value?: number, startVal?: number, endVal?: number, [key: string]: any } = {}

    const directionMatch = value.match(/^(t|b):(-?\d+)$/)
    if (directionMatch) {
      const [, direction, num] = directionMatch
      payload.direction = direction === 't'
      payload.value = Number(num)
      return payload
    }

    const rangeMatch = value.match(/^r:(-?\d+)_(-?\d+)$/)
    if (rangeMatch) {
      const [, startVal, endVal] = rangeMatch
      payload.startVal = Number(startVal)
      payload.endVal = Number(endVal)
      return payload
    }

    const comparisonMatch = value.match(/^(lt|gt):(-?\d+)$/)
    if (comparisonMatch) {
      const [, comparison, num] = comparisonMatch
      const parsedValue = Number(num)
      if (comparison === 'lt') {
        payload.startVal = undefined
        payload.endVal = parsedValue
      } else if (comparison === 'gt') {
        payload.startVal = parsedValue
        payload.endVal = undefined
      }
      return payload
    }

    return null
  }

  function formatRankingValue(value: number | { startVal?: number, endVal?: number }, direction?: boolean) {
    if (!value) return undefined

    if (direction !== undefined && typeof value === 'number') {
      return direction ? `t:${value}` : `b:${value}`
    }

    if (typeof value === 'object') {
      if (value.startVal !== undefined && value.endVal !== undefined) {
        return `r:${value.startVal}_${value.endVal}`
      }

      if (value.startVal !== undefined) {
        return `gt:${value.startVal}`
      }

      if (value.endVal !== undefined) {
        return `lt:${value.endVal}`
      }
    }

    return undefined
  }

  function getLabelByformatRank(ranks: Array<{ text: string, value: string }>, value: number | { startVal?: number, endVal?: number }, direction?: boolean) {
    const ranking = formatRankingValue(value, direction)
    const text = ranks.find(item => item.value === ranking)?.text
    return text
  }

  function getLabelByValue(ranks: Array<{ text: string, value: string }>, value: string) {
    const text = ranks.find(item => item.value === value)?.text || ''
    return text
  }

  return {
    marketRankings,
    fluctuationRankings,
    deviationRankings,
    inflowRankings,
    volumeRankings,
    parseRankingValue,
    formatRankingValue,
    getLabelByformatRank,
    getLabelByValue
  }
}
