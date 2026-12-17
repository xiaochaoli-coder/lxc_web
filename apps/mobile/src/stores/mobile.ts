import { api_pageSystemAnnouncements } from '@valulu/api/system'
import { StorageKeyType } from '@valulu/enums'
import { useIntervalFn } from '@vueuse/core'
import { useRequest } from 'alova/client'
import { defineStore } from 'pinia'
import { VUniStorage } from '@/utils/storage'

export const useMobileStore = defineStore('mobile', () => {
  interface Notice {
    id: string
    title: string
    content: string
    publishTime: number
    status: 1 | 0
    images: string
  }

  const data = ref<Notice | null>(null)
  const { send } = useRequest(() => api_pageSystemAnnouncements({
    page: 1,
    pageSize: 1,
    order: [{ column: 'publishTime', asc: false }]
  }), { immediate: false }).onSuccess(res => {
    const notice = (res.data?.list || []).shift() as Notice | undefined
    if (!notice || !notice.status) return
    if (VUniStorage.get(StorageKeyType.READ_NOTIFICATION_ID) === notice.id) return
    data.value = notice
  })

  const { pause, resume, isActive } = useIntervalFn(send, 10 * 60 * 1000)

  const route = useRoute()

  watch(() => route.path, value => {
    if (value === '/pages/intro/index') {
      pause()
    } else {
      resume()
      send().then()
    }
  }, { immediate: true })

  const visible = ref(false)

  watch(data, value => {
    if (!value) return
    visible.value = true
  })

  function close() {
    visible.value = false
    VUniStorage.set(StorageKeyType.READ_NOTIFICATION_ID, data.value!.id!)
  }

  return {
    data,
    visible,
    close
  }
})
