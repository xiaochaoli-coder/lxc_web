import type { ComputedRef } from 'vue'
import { computed } from 'vue'
import { $b, $t } from '@/utils'
import { useRankFilterConfig } from './rankFilterConfig'

export interface PreviewField {
  name: string
  value: string
  date: string
}

/**
 * 提取数字及其后面的内容
 * 例如: "percentChange24h" -> "(24h)"
 */
function extractNumberAndFollowing(input: string | undefined): string {
  if (!input) return ''

  const numberMatch = input.match(/\d+/)
  if (numberMatch) {
    const numberIndex = numberMatch.index!
    return `(${input.slice(numberIndex)})`
  }

  return `(${input})`
}

/**
 * 交换字母和数字的位置
 * 例如: "h24" -> "(24h)"
 */
function swapLetterAndNumber(input: string | undefined): string {
  if (!input) return ''

  if (/^[a-z]\d+$/i.test(input)) {
    return `(${input.slice(1) + input[0]})`
  }

  return `(${input})`
}

/**
 * 格式化范围指标
 * 例如: (100, 200, '%') -> "100% 至 200%"
 */
function formatRangeIndicator(start: any, end: any, unit: string = ''): string {
  const hasStart = start !== undefined && start !== null && start !== '' && !Number.isNaN(Number(start))
  const hasEnd = end !== undefined && end !== null && end !== '' && !Number.isNaN(Number(end))

  if (!hasStart && !hasEnd) {
    return ''
  }

  const startText = hasStart ? $b(start).toFormat() : ''
  const endText = hasEnd ? $b(end).toFormat() : ''

  if (startText !== '' && endText !== '') {
    return `${startText}${unit} ${$t('common.to')} ${endText}${unit}`
  } else if (startText !== '') {
    return `${$t('common.greaterThan')} ${startText}${unit}`
  } else if (endText !== '') {
    return `${$t('common.lessThan')} ${endText}${unit}`
  }

  return ''
}

/**
 * 从选项列表中查找匹配的标签
 */
function getLabelByRank(options: Array<Record<string, any>>, filter: Record<string, any>, keys: [string, string]): string {
  const target = options.find(opt => keys.every(key => opt[key] === filter[key]))
  return target?.label ?? ''
}

/**
 * 自由过滤模式的预览数据
 */
interface FreeFieldConfig {
  name: string
  keys: [string, string]
  unit?: string
  dateKey?: string
  dateFormat?: (input: string | undefined) => string
}

export function useFreePreviewData(filter: Record<string, any>): ComputedRef<PreviewField[]> {
  const fieldConfigs: FreeFieldConfig[] = [
    { name: $t('common.marketCap'), keys: ['marketCapBegin', 'marketCapEnd'] },
    { name: $t('common.tokenPrice'), keys: ['priceBegin', 'priceEnd'] },
    {
      name: $t('common.riseAndFall'),
      keys: ['percentChangeBegin', 'percentChangeEnd'],
      unit: '%',
      dateKey: 'percentChange',
      dateFormat: extractNumberAndFollowing
    },
    { name: $t('common.holdingCost'), keys: ['costBegin', 'costEnd'] },
    { name: $t('common.costChange'), keys: ['costChangeBegin', 'costChangeEnd'], unit: '%' },
    { name: $t('common.deviation'), keys: ['deviationBegin', 'deviationEnd'], unit: '%' },
    {
      name: $t('common.netInflow'),
      keys: ['inflowBegin', 'inflowEnd'],
      dateKey: 'inflow',
      dateFormat: swapLetterAndNumber
    },
    {
      name: $t('common.volume'),
      keys: ['volumeBegin', 'volumeEnd'],
      dateKey: 'volume',
      dateFormat: swapLetterAndNumber
    },
    { name: $t('common.circulationRate'), keys: ['circulationRateBegin', 'circulationRateEnd'], unit: '%' }
  ]

  return computed(() => {
    return fieldConfigs
      .map(config => {
        const value = formatRangeIndicator(filter[config.keys[0]], filter[config.keys[1]], config.unit)
        const date = config.dateKey ? (config.dateFormat ? config.dateFormat(filter[config.dateKey]) : filter[config.dateKey]) : ''

        return {
          name: config.name,
          value,
          date
        }
      })
      .filter(field => field.value !== '')
  })
}

/**
 * 排名过滤模式的预览数据
 */
export function useRankPreviewData(filter: Record<string, any>): ComputedRef<PreviewField[]> {
  const { marketRankings, fluctuationRankings, deviationRankings, inflowRankings, volumeRankings } = useRankFilterConfig()

  const fieldConfigs = [
    {
      name: $t('common.marketCap'),
      getValue: () => getLabelByRank(marketRankings.value, filter, ['marketCapCount', 'marketCapAcs'])
    },
    {
      name: $t('common.riseAndFall'),
      getValue: () => getLabelByRank(fluctuationRankings.value, filter, ['percentChangeCount', 'percentChangeAcs']),
      getDate: () => extractNumberAndFollowing(filter.percentChange)
    },
    {
      name: $t('common.deviation'),
      getValue: () => getLabelByRank(deviationRankings.value, filter, ['deviationBegin', 'deviationEnd'])
    },
    {
      name: $t('common.netInflow'),
      getValue: () => getLabelByRank(inflowRankings.value, filter, ['inflowCount', 'inflowAcs']),
      getDate: () => swapLetterAndNumber(filter.inflow)
    },
    {
      name: $t('common.volume'),
      getValue: () => getLabelByRank(volumeRankings.value, filter, ['volumeCount', 'volumeAcs']),
      getDate: () => swapLetterAndNumber(filter.volume)
    }
  ]

  return computed(() => {
    return fieldConfigs
      .map(config => ({
        name: config.name,
        value: config.getValue(),
        date: config.getDate?.() || ''
      }))
      .filter(field => field.value !== '')
  })
}
