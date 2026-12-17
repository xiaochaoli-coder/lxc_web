import type { App } from 'vue'
import { store } from '@/plugins/pinia'
import { useAnalyticsStore } from '@/stores/analytics'
import { analytics } from '@/utils/analytics'

export default function (_app: App) {
  const analyticsStore = useAnalyticsStore(store)
  analyticsStore.init()
  analytics.userSetOnce({
    first_visit_time: Date.now()
  })
}
