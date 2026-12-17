import type { StorageValueType } from '@valulu/enums'
import type { Time } from '@/components/TimeSelect'
import { api_fundTradeHistoryTotal } from '@valulu/api/trade'
import { CapitalFlow, StorageKeyType, UserRole } from '@valulu/enums'
import { useLocalStorage } from '@vueuse/core'
import { useWatcher } from 'alova/client'
import { useUserStore } from '@/stores/user'
import { formatTime } from '@/utils'

import * as InjectionKeys from '../../injectionKeys'

type Type = CapitalFlow.SPOT_AGGREGATION | CapitalFlow.FUTURES_AGGREGATION

interface Option<T> {
  label: string
  value: T
}

interface TimeOption {
  time: Time
  value: string
}

/**
 * 获取资金流或交易量图表数据
 * @param {boolean} flow - true 资金流，false 交易量
 */
export function useHistoryChart(flow: boolean) {
  const coinInfo = inject(InjectionKeys.coinInfo)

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

  const type = ref<Type>(CapitalFlow.FUTURES_AGGREGATION)

  const userStore = useUserStore()
  const time = useLocalStorage<StorageValueType[StorageKeyType.FUND_HISTORY_TIME]>(StorageKeyType.FUND_HISTORY_TIME, 'H12')
  if ([UserRole.ANONYMOUS, UserRole.REGULAR].includes(userStore.userRole) && !['m5', 'm15', 'm30'].includes(time.value)) {
    time.value = 'm5'
  }
  const timeOptions: Time[] = [
    'm5',
    'm15',
    'm30',
    'H1',
    'H2',
    'H4',
    'H8',
    'H12',
    'H24',
    'D2',
    'D3',
    'D5',
    'D7',
    'D10',
    'D15',
    'D30',
    'D40',
    'D50',
    'D60',
    'D90'
  ]

  const dataTime = useLocalStorage<StorageValueType[StorageKeyType.FUND_HISTORY_DATA_TIME]>(StorageKeyType.FUND_HISTORY_DATA_TIME, 'H12')
  const dataTimeOptions: Option<string>[] = [
    { label: formatTime('m5'), value: 'm5' },
    { label: formatTime('m15'), value: 'm15' },
    { label: formatTime('m30'), value: 'm30' },
    { label: formatTime('H1'), value: 'H1' },
    { label: formatTime('H2'), value: 'H2' },
    { label: formatTime('H4'), value: 'H4' },
    { label: formatTime('H8'), value: 'H8' },
    { label: formatTime('H12'), value: 'H12' },
    { label: formatTime('H24'), value: 'D1' }
  ]

  const { data, loading } = useWatcher(
    () => {
      // 兼容后端字段不统一
      const timeParticle = dataTime.value.toLocaleLowerCase().replace(/(\D+)(\d+)/g, (match: any, p1: string, p2: string) => `${p2}${p1}`)

      return api_fundTradeHistoryTotal({
        timeParticle,
        limitSize: 100,
        flow,
        keyword: coinInfo?.value?.keyword,
        type: type.value
      })
    },
    [() => coinInfo?.value, dataTime, type],
    {
      immediate: true,
      middleware: (context, next) => {
        if (!coinInfo?.value?.keyword) return
        next()
      }
    }
  )

  watch(time, val => {
    if (dataTimeOptions.find(item => item.value === val)) {
      dataTime.value = val
    } else if (val.startsWith('D')) {
      dataTime.value = 'D1'
    }
  })

  return {
    typeOptions,
    type,
    time,
    timeOptions,
    dataTime,
    dataTimeOptions,
    data,
    loading
  }
}
