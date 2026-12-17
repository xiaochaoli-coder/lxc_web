import type { Column } from '@/components/Table'
import type { Time } from '@/components/TimeSelect'
import type { ToggleButtonOption } from '@/components/ToggleButton'
import { api_fundTradeHistoryTotal } from '@valulu/api/trade'
import { CapitalFlow, UserRole } from '@valulu/enums'
import { mockHistory } from '@valulu/mock'
import { useStorage } from '@vueuse/core'
import { useWatcher } from 'alova/client'
import dayjs from 'dayjs'
import { ChartType } from '@/components/HistoryChart/types'
import { useAppStore } from '@/stores/app.ts'
import { useUserStore } from '@/stores/user.ts'
import { formatTime } from '@/utils'
import { trackAlovaHook } from '@/utils/analytics/alovaTrack'
import { renderNumber } from '@/utils/tableColumnRender'

type Type = CapitalFlow.SPOT_AGGREGATION | CapitalFlow.FUTURES_AGGREGATION

interface Option<T> {
  label: string
  value: T
}

export enum ShowType {
  TABLE,
  CHART
}

const REGULAR_PASS = ['m5', 'm15', 'm30']

/**
 * 获取资金流或交易量图表数据
 * @param {boolean} flow - true 资金流，false 交易量
 */
export function useHistory(flow: boolean) {
  const typeOptions = computed<Option<Type>[]>(() => {
    return [
      {
        label: $t('common.spot'),
        value: CapitalFlow.SPOT_AGGREGATION
      },
      {
        label: $t('common.futures'),
        value: CapitalFlow.FUTURES_AGGREGATION
      }
    ]
  })

  const type = ref<Type>(CapitalFlow.SPOT_AGGREGATION)

  const tagList = useStorage<Array<Time>>(flow ? 'fund-flow-history-tags' : 'volume-history-tags', ['m5', 'm15', 'm30', 'H1', 'H2', 'H4', 'H12', 'H24', 'D3', 'D7', 'D15', 'D30'])

  const userStore = useUserStore()

  const mockNumber = computed(() => {
    switch (userStore.userRole) {
      case UserRole.VIP_PRO:
      case UserRole.VIP:
        return 0
      case UserRole.ANONYMOUS:
      case UserRole.REGULAR:
        return tagList.value.filter(v => !REGULAR_PASS.includes(v)).length
      default:
        return tagList.value.length
    }
  })

  const timeParticle = ref(tagList.value[0])

  const time = ref<Time>('H12')
  const timeOptions = computed<Option<Time>[]>(() => (['m5', 'm15', 'm30', 'H1', 'H2', 'H4', 'H8', 'H12', 'H24'] as const).map(value => ({
    label: formatTime(value),
    value
  })))

  const vsTokenIdLoading = ref(true)
  const vsTokenId = ref<string | undefined>(void 0)

  function onEmptyToken() {
    vsTokenIdLoading.value = false
  }

  watch(vsTokenId, () => {
    vsTokenIdLoading.value = false
  }, { once: true })

  const currentCoin = ref()

  const { data, loading: apiLoading } = useWatcher(
    () => {
      // 兼容后端字段不统一
      const timeParticle = time.value.toLocaleLowerCase().replace(/(\D+)(\d+)/g, (match, p1, p2) => `${p2}${p1}`)

      return api_fundTradeHistoryTotal({
        timeParticle,
        limitSize: 100,
        flow,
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
  ).onSuccess(trackAlovaHook)

  const loading = computed(() => apiLoading.value || vsTokenIdLoading.value)

  const maxValues = computed(() => {
    const res: any = {}

    data.value?.forEach((item: any) => {
      Object.keys(item.timeParticleData).forEach(key => {
        if (!res[key]) {
          res[key] = {
            pos: 0,
            neg: 0
          }
        }

        if (item.timeParticleData[key] > 0) {
          res[key].pos = Math.max(res[key].pos, item.timeParticleData[key] || 0)
        } else {
          res[key].neg = Math.max(res[key].neg, Math.abs(item.timeParticleData[key] || 0))
        }
      })
    })

    return res
  })

  const getClassName = (value: number, type: 'pos' | 'neg') => {
    if (value === 0) return ''

    const redColors = ['bg-state-error-300', 'bg-state-error-400', 'bg-state-error-500', 'bg-state-error-600']
    const greenColors = ['bg-state-success-300', 'bg-state-success-400', 'bg-state-success-500', 'bg-state-success-600']

    const colors = type === 'pos' ? greenColors : redColors

    const index = Math.min(colors.length - 1, Math.floor(value * colors.length))

    return colors[index]
  }

  const tableData = ref<Array<any>>([])

  function getMockData(key: string) {
    if ([UserRole.VIP, UserRole.VIP_PRO].includes(userStore.userRole)) return 0
    if (REGULAR_PASS.includes(key)) return 0
    return (mockHistory(type.value).timeParticleData as unknown as any)[key]
  }

  watchEffect(() => {
    if (!data.value.length) return tableData.value = []
    const sortedData = [...data.value].sort((a, b) => dayjs(b.date).valueOf() - dayjs(a.date).valueOf())
    tableData.value = sortedData.map((item, index) => ({
      date: dayjs(item.date).format('MM-DD HH:mm'),
      ...tagList.value.reduce((acc, cur) => {
        return {
          ...acc,
          [cur]: item.timeParticleData[cur] || getMockData(cur)
        }
      }, {})
    }))
  })

  const columns = computed<Column[]>(() => {
    return [
      {
        title: $t('common.time'),
        dataIndex: 'date',
        align: 'center',
        fixed: 'left'
      },
      ...tagList.value.map(time => {
        return {
          title: formatTime(time),
          dataIndex: time,
          align: 'center',
          minWidth: 100,
          render: (data, column, value, index) => {
            const key = value >= 0 ? 'pos' : 'neg'
            const maxValue = maxValues.value[time] ? maxValues.value[time][key] : 0
            const className = `position-absolute h-full left-1px top-0 flex justify-center items-center text-caption-1 color-text-static-0 ${getClassName(Math.abs(value) / maxValue, key)}`
            return (
              <div class={className} style="word-break: keep-all; width: calc(100% - 1px);">
                <span>{renderNumber(data, column, value, index)}</span>
              </div>
            )
          }
        } as Column
      })
    ]
  })

  const appStore = useAppStore()

  const showTypeOptions = computed<Array<ToggleButtonOption>>(() => [
    {
      icon: 'Dashboard4',
      value: ShowType.TABLE, // 列表
      color: appStore.semanticColor.icon['950']
    },
    {
      icon: 'GraphIncrease',
      value: ShowType.CHART, // 图表
      color: appStore.semanticColor.icon['950']
    }
  ])

  const showType = ref<ShowType>(ShowType.TABLE)

  const chartTypeOptions = computed<Array<ToggleButtonOption>>(() => [
    {
      icon: 'Baseline1',
      value: ChartType.LINE, // 折线图
      color: appStore.semanticColor.icon['950']
    },
    {
      icon: 'Baseline2',
      value: ChartType.BAR, // 柱状图
      color: appStore.semanticColor.icon['950']
    }
  ])

  const chartType = ref<ChartType>(ChartType.BAR)

  return {
    typeOptions,
    type,
    time,
    timeOptions,
    data,
    tableData,
    loading,
    columns,
    vsTokenId,
    currentCoin,
    showTypeOptions,
    showType,
    timeParticle,
    tagList,
    chartTypeOptions,
    chartType,
    mockNumber,
    onEmptyToken
  }
}
