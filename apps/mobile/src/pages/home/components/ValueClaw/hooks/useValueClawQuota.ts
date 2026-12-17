import { api_valueClawQuota } from '@valulu/api/valueClaw'
import { useRequest } from 'alova/client'
import { useUserStore } from '@/stores/user'

export function useValueClawQuota() {
  const userStore = useUserStore()

  const { loading, data: quota, send } = useRequest(api_valueClawQuota, {
    immediate: false
  })
  const quotaLoadedOnce = ref(false)
  const quotaInitialLoading = computed(() => loading.value && !quotaLoadedOnce.value)

  watch(
    () => userStore.userInfo?.id,
    userId => {
      if (!userId) {
        quota.value = null
        quotaLoadedOnce.value = false
      }
    }
  )

  function refreshQuota() {
    if (!userStore.userInfo?.id)
      return
    void send().finally(() => {
      quotaLoadedOnce.value = true
    })
  }

  return {
    quota,
    quotaLoading: quotaInitialLoading,
    refreshQuota
  }
}
