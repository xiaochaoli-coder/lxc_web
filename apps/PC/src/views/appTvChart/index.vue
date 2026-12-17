<script lang="ts" setup>
import { LocaleType, StorageKeyType, ThemeType } from '@valulu/enums'
import TVChart from '@/components/TVChart/index.vue'
import { useAppStore } from '@/stores/app'
import { TimeRange, useTVStore } from '@/stores/tv'
import { useUserStore } from '@/stores/user'
import { VLocalStorage } from '@/utils/storage.ts'
import { ReceiveEventType } from './bridge/enum'
import { postTvChartReady, postTvChartRealTimePrice } from './bridge/post'

const userStore = useUserStore()
const appStore = useAppStore()
const tvStore = useTVStore()
const keyword = ref<number>(0)

window.addEventListener('message', (event: any) => {
  if (event.data.eventType === ReceiveEventType.TV_CHART_INIT_INFO) {
    console.log('PC appTvChart on init message', event.data)
    // 处理初始化注入信息
    const { permission, coinKeyword, locale, theme, drawings, setting, resolution, lineRange, trendRange, selectedLineRange, selectedTrendRange } = event.data
    const { token, refreshToken, ticket } = permission
    userStore.localLogin({ account_token: token, refresh_token: refreshToken })
    VLocalStorage.set(StorageKeyType.TICKET, ticket)
    if (drawings?.drawings) {
      VLocalStorage.set(StorageKeyType.TV_DRAWINGS, drawings?.drawings ?? '')
    }
    if (setting?.setting) {
      VLocalStorage.set(StorageKeyType.LOCAL_CHART_KEY, setting?.setting ?? '')
    }
    if (resolution?.resolution) {
      VLocalStorage.set(StorageKeyType.TV_RESOLUTION, resolution?.resolution ?? '')
    }
    if (lineRange && typeof lineRange?.lineRange === 'number') {
      tvStore.lineRange = lineRange?.lineRange
    }
    if (trendRange && typeof trendRange?.trendRange === 'number') {
      tvStore.trendRange = trendRange?.trendRange
    }
    if (selectedLineRange && typeof selectedLineRange?.selectedLineRange === 'number') {
      tvStore.selectedLineRange = selectedLineRange?.selectedLineRange
    } else {
      tvStore.selectedLineRange = tvStore.lineRange === TimeRange.NONE ? TimeRange.D3 : tvStore.lineRange
    }
    if (selectedTrendRange && typeof selectedTrendRange?.selectedTrendRange === 'number') {
      tvStore.selectedTrendRange = selectedTrendRange?.selectedTrendRange
    } else {
      tvStore.selectedTrendRange = tvStore.trendRange === TimeRange.NONE ? TimeRange.D90 : tvStore.trendRange
    }
    keyword.value = Number(coinKeyword?.keyword ?? '')
    tvStore.setAppTvKeyword(coinKeyword?.keyword ?? '')
    appStore.setLocale(locale?.locale ?? LocaleType.EN_US)
    appStore.toggleDark(theme.theme === ThemeType.DARK)
    appStore.setRunInApp(true)
  }
  if (event.data.eventType === ReceiveEventType.COIN_KEYWORD) {
    // 处理注入coin keyword的逻辑
    keyword.value = event.data.coinKeyword.keyword
  }
  // app登录失效，需要同步登出
  if (event.data.eventType === ReceiveEventType.LOGIN_STATUS) {
    // 处理登录状态变化的逻辑
    if (!event.data.isLogin) {
      userStore.clearLoginInfo()
    }
  }
})
onMounted(() => {
  // 告诉app k线图已准备好，可以注入必要信息渲染k线图
  postTvChartReady()
})
const price = ref({
  price: '--',
  color: ''
})
watch(
  () => tvStore.symbolPrice,
  (newVal, oldVal) => {
    if (keyword.value && newVal?.keyword === keyword.value && oldVal?.keyword === keyword.value) {
      price.value = {
        price: `$${$b(newVal.price).toPrice()}`,
        color:
          newVal.price > oldVal.price
            ? 'color-state-success-500'
            : 'color-state-error-500'
      }
    } else {
      price.value = {
        price: '--',
        color: ''
      }
    }
    postTvChartRealTimePrice(price.value)
  }
)
</script>

<template>
  <div class="app-tv-chart">
    <TVChart v-if="keyword" :keyword="keyword" />
  </div>
</template>

<style scoped lang="less">
.app-tv-chart {
  width: 100%;
  height: 100vh;
}
</style>
