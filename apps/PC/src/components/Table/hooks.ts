import type { EventBusKey } from '@vueuse/core'

const injectionKey = Symbol('table') as InjectionKey<symbol>

const closeExpandEventBusKey: EventBusKey<{
  key: string | number
  symbol: symbol
}> = Symbol('close-expand')

const filtersChangeEventBusKey: EventBusKey<{
  dataIndex: symbol | string
  symbol: symbol
}> = Symbol('filters-change')

export function useTableSetup() {
  return {
    injectionKey,
    closeExpandEventBusKey,
    filtersChangeEventBusKey
  }
}
