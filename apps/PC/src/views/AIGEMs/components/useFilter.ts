import type { FilterT } from '@valulu/api/trade'
import { api_getTradePageTime } from '@valulu/api/trade'
import { AIGEMsType, CapitalFlow } from '@valulu/enums'
import { $t, formatTime } from '@/utils'
import {
  marketSliders,
  netInflow_d,
  netInflow_m,
  netInflow_q,
  priceSliders,
  ratio100Sliders,
  ratioSlider,
  ratioSliders,
  volume_d,
  volume_m
} from './freeFilterConfig'
import { useRankFilterConfig } from './rankFilterConfig'

export function useFilter(filterType: AIGEMsType) {
  const filterMode = computed(() => {
    return filterType === AIGEMsType.CUSTOM_FILTER ? 'free' : 'rank'
  })

  const timeLoading = ref(false)
  const times = ref<any[]>([])
  const timeList = computed(() =>
    times.value.map(v => ({
      value: v,
      label: formatTime(v as any)
    }))
  )

  async function fetchTradePageTime() {
    timeLoading.value = true
    try {
      const res = await api_getTradePageTime(CapitalFlow.SPOT_AGGREGATION)
      times.value = res
    } catch (error) {
      console.error('获取时间列表失败', error)
    } finally {
      timeLoading.value = false
    }
  }

  // === 自由筛选过滤器配置处理 ===
  const percentChangeTimeList = computed(() => [
    { label: formatTime('H1'), value: 'percentChange1h' },
    { label: formatTime('H24'), value: 'percentChange24h' },
    { label: formatTime('D7'), value: 'percentChange7d' },
    { label: formatTime('D30'), value: 'percentChange30d' },
    { label: formatTime('D60'), value: 'percentChange60d' },
    { label: formatTime('D90'), value: 'percentChange90d' }
  ])

  function percentChangeSliders() {
    return percentChangeTimeList.value.map(item => ({ ...item, marks: ratioSlider }))
  }

  function netInflowSlider() {
    function getTimeType(timeStr: string) {
      const match = timeStr.match(/^(\d+)([YMDHms])$/)
      if (!match) return netInflow_d

      const [, value, unit] = match
      const numValue = Number.parseInt(value)

      type TimeUnit = 'Y' | 'M' | 'D' | 'H' | 'm' | 's'
      const timeTypeMap: Record<TimeUnit, any[]> = {
        Y: netInflow_q,
        M: netInflow_q,
        D: numValue > 30 ? netInflow_q : netInflow_m,
        H: numValue <= 24 ? netInflow_d : netInflow_d,
        m: netInflow_d,
        s: netInflow_d
      }

      return timeTypeMap[unit as TimeUnit]
    }

    return timeList.value.map(item => ({
      ...item,
      marks: getTimeType(item.label)
    }))
  }

  function volumeSlider() {
    function getTimeType(timeStr: string) {
      const match = timeStr.match(/^(\d+)([YMDHms])$/)
      if (!match) return volume_d

      const [, value, unit] = match
      const numValue = Number.parseInt(value)

      type TimeUnit = 'Y' | 'M' | 'D' | 'H' | 'm' | 's'
      const timeTypeMap: Record<TimeUnit, any[]> = {
        Y: volume_m,
        M: volume_m,
        D: numValue > 30 ? volume_m : volume_m,
        H: numValue <= 24 ? volume_d : volume_d,
        m: volume_d,
        s: volume_d
      }

      return timeTypeMap[unit as TimeUnit]
    }

    return timeList.value.map(item => ({
      ...item,
      marks: getTimeType(item.label)
    }))
  }

  // === 自由筛选过滤器配置 ===
  const freeFilterConfig = computed(() => [
    {
      title: `${$t('common.marketCap')}($)`,
      selectKey: '',
      startKey: 'marketCapBegin',
      endKey: 'marketCapEnd',
      selectedRanges: () => marketSliders
    },
    {
      title: `${$t('common.tokenPrice')}($)`,
      selectKey: '',
      startKey: 'priceBegin',
      endKey: 'priceEnd',
      min: 0,
      selectedRanges: () => priceSliders
    },
    {
      title: `${$t('common.riseAndFall')}(%)`,
      selectKey: 'percentChange',
      startKey: 'percentChangeBegin',
      endKey: 'percentChangeEnd',
      selectedRanges: percentChangeSliders
    },
    {
      title: `${$t('common.holdingCost')}($)`,
      selectKey: '',
      startKey: 'costBegin',
      endKey: 'costEnd',
      min: 0,
      selectedRanges: () => priceSliders
    },
    {
      title: `${$t('common.costChange')}(%)`,
      selectKey: '',
      startKey: 'costChangeBegin',
      endKey: 'costChangeEnd',
      selectedRanges: () => ratioSliders
    },
    {
      title: `${$t('common.deviation')}(%)`,
      selectKey: '',
      startKey: 'deviationBegin',
      endKey: 'deviationEnd',
      selectedRanges: () => ratioSliders
    },
    {
      title: `${$t('common.netInflow')}($)`,
      selectKey: 'inflow',
      startKey: 'inflowBegin',
      endKey: 'inflowEnd',
      selectedRanges: netInflowSlider
    },
    {
      title: $t('common.volume'),
      selectKey: 'volume',
      startKey: 'volumeBegin',
      endKey: 'volumeEnd',
      min: 0,
      selectedRanges: volumeSlider
    },
    {
      title: `${$t('common.circulationRate')}(%)`,
      selectKey: '',
      startKey: 'circulationRateBegin',
      endKey: 'circulationRateEnd',
      min: 0,
      max: 100,
      selectedRanges: () => ratio100Sliders
    }
  ])

  // === 排名筛选过滤器配置 ===
  const { marketRankings, fluctuationRankings, deviationRankings, inflowRankings, volumeRankings } = useRankFilterConfig()
  const rankFilterConfig = computed(() => [
    {
      title: `${$t('common.marketCap')}($)`,
      selectKey: '',
      radioKey: 'marketCapCount',
      selectOptions: [],
      radioOptions: marketRankings.value,
      fieldKeys: ['marketCapCount', 'marketCapAcs']
    },
    {
      title: $t('common.riseAndFall'),
      selectKey: 'percentChange',
      selectOptions: percentChangeTimeList.value,
      radioOptions: fluctuationRankings.value,
      fieldKeys: ['percentChangeCount', 'percentChangeAcs']
    },
    {
      title: $t('common.deviation'),
      selectKey: '',
      selectOptions: [],
      radioOptions: deviationRankings.value,
      fieldKeys: ['deviationBegin', 'deviationEnd']
    },
    {
      title: `${$t('common.netInflow')}($)`,
      selectKey: 'inflow',
      selectOptions: timeList.value,
      radioOptions: inflowRankings.value,
      fieldKeys: ['inflowCount', 'inflowAcs']
    },
    {
      title: `${$t('common.volume')}($)`,
      selectKey: 'volume',
      selectOptions: timeList.value,
      radioOptions: volumeRankings.value,
      fieldKeys: ['volumeCount', 'volumeAcs']
    }
  ])

  const filtrator = computed(() => {
    return filterMode.value === 'free' ? freeFilterConfig.value : rankFilterConfig.value
  })

  function getDefaultFilterParams(): FilterT {
    return {
      // 币价
      priceBegin: undefined,
      priceEnd: undefined,
      // 币价涨跌幅
      percentChange: '', // 时间
      percentChangeBegin: undefined,
      percentChangeEnd: undefined,
      percentChangeCount: undefined,
      percentChangeAcs: undefined,
      // 市值
      marketCapBegin: undefined,
      marketCapEnd: undefined,
      marketCapCount: undefined, // 市值个数 前后50中的50
      marketCapAcs: undefined, // 前后 前后50的前后
      // 净流入
      inflow: '', // 时间
      inflowBegin: undefined,
      inflowEnd: undefined,
      inflowCount: undefined,
      inflowAcs: undefined,
      // 成本
      costBegin: undefined,
      costEnd: undefined,
      // 交易量
      volume: '',
      volumeBegin: undefined,
      volumeEnd: undefined,
      volumeCount: undefined,
      volumeAcs: undefined,
      // 偏离度
      deviationBegin: undefined,
      deviationEnd: undefined,
      // 持仓成本变化（天）
      costChangeBegin: undefined,
      costChangeEnd: undefined,
      // 流通率
      circulationRateBegin: undefined,
      circulationRateEnd: undefined
    }
  }

  function initParams() {
    return {
      type: filterType,
      id: '',
      name: '',
      remark: '',
      filter: getDefaultFilterParams()
    }
  }

  onMounted(() => {
    fetchTradePageTime()
  })

  return {
    timeList,
    timeLoading,
    fetchTradePageTime,
    filtrator,
    filterMode,
    getDefaultFilterParams,
    initParams
  }
}
