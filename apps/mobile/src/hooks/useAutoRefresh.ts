import type { StorageValueType } from '@valulu/enums'
import { useStorage } from '@uni-helper/uni-use'
import { StorageKeyType } from '@valulu/enums'

export function useAutoRefresh(persistKey: boolean | string) {
  const StorageKey = StorageKeyType.AUTO_REFRESH
  type Option = StorageValueType[typeof StorageKey]

  const option = useStorage<Option>(StorageKey, {})

  const route = useRoute()

  const key = computed(() => {
    if (typeof persistKey === 'string') return persistKey
    else return route.path
  })

  const autoRefresh = computed<boolean>({
    get: () => {
      return option.value[key.value]
    },
    set: value => {
      option.value[key.value] = value
    }
  })

  return {
    autoRefresh
  }
}
