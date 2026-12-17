import { api_aiMessagePage } from '@valulu/api/account'
import { defineStore } from 'pinia'
import { getCurrentPage } from 'uni-mini-router/lib/router'
import { useUserStore } from '@/stores/user'

const TIME_KEY = 'createTime'

export const useNotificationStore = defineStore('notification', () => {
  const userStore = useUserStore()

  let timer: NodeJS.Timeout
  let latestTime: number = 0
  const dirty = ref(false)
  let newData: Array<any> = []

  watch(() => userStore.isLogin, value => {
    if (!value) {
      stop()
      return
    }
    start().then()
  }, { immediate: true })

  const innerAudioContext = uni.createInnerAudioContext()
  innerAudioContext.src = '/static/audio/bell.mp3'

  function audio() {
    try {
      if (!userStore.userInfo?.userAccountConfig?.warnVoiceSwitch) return
      innerAudioContext.volume = (userStore.userInfo.userAccountConfig.warnVoiceSize || 0) / 100
      innerAudioContext.play()
    } catch (err) {
      console.error(err)
    }
  }

  async function getNewData(beginTime: number, page = 1): Promise<Array<any>> {
    try {
      const pageSize = 10
      const res = await api_aiMessagePage({
        page,
        pageSize,
        beginTime
      })
      if (res.list.length === pageSize) {
        return [...res.list, ...(await getNewData(beginTime, page + 1))]
      } else {
        return res.list
      }
    } catch (err) {
      console.error(err)
      return []
    }
  }

  async function start() {
    try {
      const res = await api_aiMessagePage({
        page: 1,
        pageSize: 1
      })
      if (!res.list.length) return
      latestTime = res.list[0][TIME_KEY]
      timer = setInterval(async () => {
        newData = await getNewData(latestTime + 1)
        if (!newData.length) return
        latestTime = newData[0][TIME_KEY]
        dirty.value = true
        audio()
      }, 60 * 1000)
    } catch (err) {
      console.error(err)
    }
  }

  function getCacheNewData() {
    return newData
  }

  function stop() {
    clearInterval(timer)
  }

  function read() {
    dirty.value = false
    newData = []
  }

  function showNotification() {
    try {
      const page = getCurrentPage()
      const route = page?.route
      return userStore.isLogin && route !== 'pages/intro/index'
    } catch {
      return userStore.isLogin
    }
  }

  return {
    dirty,
    stop,
    read,
    getCacheNewData,
    showNotification
  }
})
