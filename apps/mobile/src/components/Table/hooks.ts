import type { EventBusKey } from '@vueuse/core'
import type { Sort } from '@/components/Table/types'

const injectionKey = Symbol('table') as InjectionKey<symbol>
const sortChangeEventBusKey: EventBusKey<{
  dataIndex: symbol | string
  sort: Sort
  symbol: symbol
}> = Symbol('sort-change')

const setSortEventBusKey: EventBusKey<{
  dataIndex: symbol | string
  sort: Sort
  symbol: symbol
}> = Symbol('set-sort')

export function useTableSetup() {
  return {
    injectionKey,
    sortChangeEventBusKey,
    setSortEventBusKey
  }
}
