<script setup lang="ts">
import { LocaleType } from '@valulu/enums'
import dayjs from 'dayjs'
import relativeTime from 'dayjs/plugin/relativeTime'
import { useAppStore } from '@/stores/app.ts'
import 'dayjs/locale/zh-cn'
import 'dayjs/locale/zh-tw'
import 'dayjs/locale/en'
import 'dayjs/locale/vi'

interface Props {
  time?: dayjs.ConfigType
}

const props = defineProps<Props>()

dayjs.extend(relativeTime)

const appStore = useAppStore()

const key = ref(Date.now())

watch(() => appStore.locale, () => {
  key.value = Date.now()
  switch (appStore.locale) {
    case LocaleType.ZH_CN:
      return dayjs.locale('zh-cn')
    case LocaleType.ZH_TW:
      return dayjs.locale('zh-tw')
    case LocaleType.EN_US:
      return dayjs.locale('en')
    case LocaleType.VI_VN:
      return dayjs.locale('vi')
    default:
      return dayjs.locale('en')
  }
}, { immediate: true })

const ONE_SECOND = 1000
const ONE_MINUTE = 60 * ONE_SECOND
const ONE_HOUR = 60 * ONE_MINUTE
const ONE_DAY = 24 * ONE_HOUR

let showTimer: NodeJS.Timeout | null = null

function stop() {
  if (showTimer) {
    clearInterval(showTimer)
    showTimer = null
  }
}

function start() {
  stop()
  if (!props.time) return

  const now = dayjs()
  const targetTime = dayjs(props.time)
  const diffInSeconds = now.diff(targetTime, 'second')

  let updateInterval: number // 每 X 毫秒更新一次
  let updateTimes: number // 更新 Y 次后需要重新计算更新频率

  if (diffInSeconds < 60) {
    // 一分钟以内，每秒更新一次
    updateInterval = ONE_SECOND
    updateTimes = diffInSeconds - 1
  } else if (diffInSeconds < 60 * 60) {
    // 一小时以内，每分钟更新一次
    updateInterval = ONE_MINUTE
    updateTimes = diffInSeconds / 60 - 1
  } else if (diffInSeconds < 24 * 60 * 60) {
    // 一天以内，每小时更新一次
    updateInterval = ONE_HOUR
    updateTimes = diffInSeconds / 60 / 60 - 1
  } else {
    // 一天以外，一天更新一次
    updateInterval = ONE_DAY
    updateTimes = Infinity
  }

  showTimer = setInterval(() => {
    key.value = Date.now()
    if (--updateTimes) return
    start()
  }, updateInterval)
}

function handleVisibilityChange() {
  if (document.hidden) {
    stop()
  } else {
    start()
  }
}

watch(() => props.time, start, { immediate: true })

onMounted(() => {
  document.addEventListener('visibilitychange', handleVisibilityChange)
})

onUnmounted(() => {
  stop()
  document.removeEventListener('visibilitychange', handleVisibilityChange)
})
</script>

<template>
  <div :key="key" class="time-ago">
    {{ props.time ? dayjs(props.time).fromNow() : '--' }}
  </div>
</template>

<style scoped lang="less">

</style>
