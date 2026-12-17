import type { ExchangeCoinInfo } from '@valulu/api/track'
import type { TradeHistoryVariantKey } from '../config'
import type { Column } from '@/components/Table'
import type { Time } from '@/components/TimeSelectPopup'
import { api_fundTradeHistoryTotal } from '@valulu/api/trade'
import { CapitalFlow, UserRole } from '@valulu/enums'
import { mockHistory } from '@valulu/mock'
import { useWatcher } from 'alova/client'
import dayjs from 'dayjs'
import { useUserStore } from '@/stores/user'
import { formatTime } from '@/utils'
import { trackAlovaHook } from '@/utils/analytics'
import { renderNumberChange } from '@/utils/tableColumnRender'
import { TRADE_HISTORY_VARIANTS } from '../config'
import { ChartType, ShowType } from '../types'

type TradeType = CapitalFlow.SPOT_AGGREGATION | CapitalFlow.FUTURES_AGGREGATION

interface TimeOption {
  label: string
  value: Time
}

const REGULAR_PASS = ['m5', 'm15', 'm30']

export function useTradeHistory(variant: TradeHistoryVariantKey) {
  const options = TRADE_HISTORY_VARIANTS[variant]
  const userStore = useUserStore()

  const type = ref<TradeType>(CapitalFlow.SPOT_AGGREGATION)
  // const tagList = useStorage<Array<Time>>(options.tagListStorageKey, [...options.defaultTagList])
  const tagList = ref<Array<Time>>([...options.defaultTagList])
  const timeParticle = ref<Time>(tagList.value[0] ?? 'm5')
  const time = ref<Time>('H12')
  const showType = ref<ShowType>(ShowType.TABLE)
  const chartType = ref<ChartType>(ChartType.BAR)

  const vsTokenId = ref<string>()
  const vsTokenIdLoading = ref(true)
  const currentCoin = ref<ExchangeCoinInfo>()

  const timeOptions = computed<Array<TimeOption>>(() =>
    (['m5', 'm15', 'm30', 'H1', 'H2', 'H4', 'H8', 'H12', 'H24'] as const).map(value => ({
      label: formatTime(value),
      value
    }))
  )

  const timeParticleOptions = computed(() =>
    tagList.value.map(value => ({
      label: formatTime(value),
      value
    }))
  )

  const mockNumber = computed(() => {
    switch (userStore.userRole) {
      case UserRole.VIP_PRO:
      case UserRole.VIP:
        return 0
      case UserRole.ANONYMOUS:
      case UserRole.REGULAR:
        return tagList.value.filter(item => !REGULAR_PASS.includes(item)).length
      default:
        return tagList.value.length
    }
  })

  watch(tagList, list => {
    if (!list.length) return
    if (!list.includes(timeParticle.value))
      timeParticle.value = list[0]
  }, { deep: true })

  watch(vsTokenId, () => {
    vsTokenIdLoading.value = false
  }, { once: true })

  function onTokenChange(coin: ExchangeCoinInfo | null) {
    currentCoin.value = coin ?? undefined
    vsTokenId.value = coin?.vsTokenId
  }

  function onEmptyToken() {
    vsTokenIdLoading.value = false
  }

  const { data, loading: apiLoading } = useWatcher(
    () => {
      const timeParticleParam = time.value
        .toLocaleLowerCase()
        .replace(/(\D+)(\d+)/g, (match, unit, num) => `${num}${unit}`)

      return api_fundTradeHistoryTotal({
        timeParticle: timeParticleParam,
        limitSize: 100,
        flow: options.flow,
        keyword: vsTokenId.value,
        type: type.value
      })
    },
    [vsTokenId, time, type],
    {
      immediate: true,
      initialData: () => [],
      middleware: (context, next) => {
        if (!vsTokenId.value) return
        data.value = []
        next()
      }
    }
  ).onSuccess(res => {
    trackAlovaHook(res, options.trackPath)
  })

  const loading = computed(() => apiLoading.value || vsTokenIdLoading.value)

  function getMockData(key: string) {
    if ([UserRole.VIP, UserRole.VIP_PRO].includes(userStore.userRole)) return 0
    if (REGULAR_PASS.includes(key)) return 0
    return (mockHistory(type.value).timeParticleData as unknown as Record<string, number>)[key]
  }

  const tableData = computed(() => {
    if (!data.value.length) return []

    const sortedData = [...data.value].sort((left, right) => dayjs(right.date).valueOf() - dayjs(left.date).valueOf())

    return sortedData.map(item => ({
      date: dayjs(item.date).format('MM-DD HH:mm'),
      ...tagList.value.reduce<Record<string, number>>((acc, cur) => {
        acc[cur] = item.timeParticleData[cur] || getMockData(cur)
        return acc
      }, {})
    }))
  })

  const columns = computed<Array<Column>>(() => [
    {
      title: $t('common.time'),
      dataIndex: 'date',
      fixed: 'left',
      sort: true,
      minWidth: 220,
      slot: 'date'
    },
    ...tagList.value.map(timeKey => ({
      title: formatTime(timeKey),
      dataIndex: timeKey,
      align: 'right' as const,
      minWidth: 200,
      render: renderNumberChange
    }))
  ])

  function onTagListChange(list: Array<Time>) {
    tagList.value = list
  }

  return {
    flow: options.flow,
    type,
    time,
    timeOptions,
    timeParticle,
    timeParticleOptions,
    tagList,
    showType,
    chartType,
    vsTokenId,
    currentCoin,
    data,
    tableData,
    columns,
    loading,
    mockNumber,
    onTokenChange,
    onEmptyToken,
    onTagListChange
  }
}
