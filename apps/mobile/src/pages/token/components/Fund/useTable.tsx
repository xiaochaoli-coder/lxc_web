import type { Column } from '@/components/Table'
import { UserRole } from '@valulu/enums'
import { mockHistory } from '@valulu/mock'
import dayjs from 'dayjs'
import { UniText, UniView } from '@/components/TsxHelper'
import { useUserStore } from '@/stores/user'
import { $b, formatTime } from '@/utils'

export function useTable(data: any, dataIndexs: string[]) {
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

  const columns = computed<Column[]>(() => {
    return [
      {
        title: $t('common.time'),
        dataIndex: 'date',
        align: 'center',
        fixed: 'left',
        render: (data, column, value, index) => <UniView class="px-15rpx">{value}</UniView>
      },
      ...dataIndexs.map(
        item =>
          ({
            title: formatTime(item),
            dataIndex: item,
            align: 'center',
            minWidth: 200,
            render: (data, column, value, index) => {
              const key = value >= 0 ? 'pos' : 'neg'
              const maxValue = maxValues.value[item] ? maxValues.value[item][key] : 0
              const className = `py-23rpx px-15rpx color-text-static-0 text-center ${getClassName(Math.abs(value) / maxValue, key)}`
              return (
                <UniView class={className} style="word-break: keep-all;">
                  <UniText>{value ? $b(value).toFormatKMB() : '--'}</UniText>
                </UniView>
              )
            }
          }) as Column
      )
    ]
  })

  const userStore = useUserStore()
  const REGULAR_PASS = ['m5', 'm15', 'm30']

  function getMockData(key: string) {
    if ([UserRole.VIP, UserRole.VIP_PRO].includes(userStore.userRole)) return 0
    if (REGULAR_PASS.includes(key)) return 0
    return (mockHistory(1).timeParticleData as unknown as any)[key]
  }

  const tableData = computed(() => {
    if (!data?.value?.length) return []
    const sortedData = [...data.value].sort((a, b) => dayjs(b.date).valueOf() - dayjs(a.date).valueOf())

    return sortedData.map(item => ({
      date: dayjs(item.date).format('MM-DD HH:mm'),
      ...dataIndexs.reduce(
        (acc, cur) => ({
          ...acc,
          [cur]: item.timeParticleData[cur] || getMockData(cur)
        }),
        {}
      )
    }))
  })

  return {
    columns,
    data: tableData
  }
}
