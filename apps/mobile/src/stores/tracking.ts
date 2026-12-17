import { api_getDayChooseConfig } from '@valulu/api/analysis'
import { useRequest } from 'alova/client'
import { defineStore } from 'pinia'
import { useUserStore } from '@/stores/user'

export const useTrackingStore = defineStore('tracking', () => {
  const { loading, data, send } = useRequest(api_getDayChooseConfig, {
    immediate: false,
    initialData: () => []
  })

  const userStore = useUserStore()
  watch(() => userStore.isLogin, value => {
    if (value) {
      send().then()
    } else {
      data.value = []
    }
  }, { immediate: true })

  function isTracking(vsTokenId: string) {
    return Boolean(data.value.find((v: any) => v.vsTokenId === vsTokenId && v.dayTracking))
  }

  return {
    isTracking,
    loading,
    data,
    refresh: send
  }
})
