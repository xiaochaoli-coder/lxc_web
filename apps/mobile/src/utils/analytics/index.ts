import { store } from '@/plugins/pinia'
import { useAnalyticsStore } from '@/stores/analytics'

function getStore() {
  return useAnalyticsStore(store)
}

export const analytics = {
  track(name: string, params?: Record<string, unknown>) {
    getStore().track(name, params)
  },
  userSet(properties: Record<string, unknown>) {
    getStore().userSet(properties)
  },
  userSetOnce(properties: Record<string, unknown>) {
    getStore().userSetOnce(properties)
  },
  flush() {
    return getStore().flush()
  }
}

export * from './constants'
export * from './session'
export * from './tracking'
export * from './validate'
