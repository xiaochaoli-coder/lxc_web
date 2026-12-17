import type { Column } from '@/components/Table'
import { CapitalFlow } from '@valulu/enums'
import { $t, formatTime } from '@/utils'
import { renderNumberChange } from '@/utils/tableColumnRender.tsx'

export function useCategories(data: Ref<Array<any>>, sorter: Ref<{ column: string, asc: boolean }>, filter: (v: any) => boolean = () => true) {
  const options = computed(() => [
    {
      label: $t('common.spot'),
      value: CapitalFlow.SPOT_AGGREGATION
    },
    {
      label: $t('common.futures'),
      value: CapitalFlow.FUTURES_AGGREGATION
    }
  ])

  function getValueByPath(obj: { [key: string]: any }, path: any) {
    return path.split('.').reduce((v: { [key: string]: any }, key: string) => {
      return v && v[key] !== void 0 ? v[key] : ''
    }, obj)
  }

  const localData = computed(() => {
    if (!Array.isArray(data.value)) return []
    return JSON.parse(JSON.stringify([...data.value].filter(filter).sort((a, b) => {
      const { column, asc } = sorter.value
      const valueA = Number.parseFloat(getValueByPath(a, column))
      const valueB = Number.parseFloat(getValueByPath(b, column))

      if (asc) {
        return valueA - valueB
      } else {
        return valueB - valueA
      }
    })))
  })

  type GetDataIndex = (time: string) => string

  function getTimeColumnCreator(getDataIndex?: GetDataIndex) {
    return function createTimeColumn(time: string): Column {
      return {
        title: formatTime(time),
        dataIndex: getDataIndex ? getDataIndex(time) : time,
        align: 'right',
        sort: true,
        render: renderNumberChange
      }
    }
  }

  return {
    options,
    localData,
    getTimeColumnCreator
  }
}
