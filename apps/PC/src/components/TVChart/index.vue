<script setup lang="ts">
import type { StorageValueType } from '@valulu/enums'
import { LocaleType, StorageKeyType } from '@valulu/enums'
import { useLocalStorage } from '@vueuse/core'
import { snapdom } from '@zumer/snapdom'
import { useAppStore } from '@/stores/app'
import Header from './Header/index.vue'
import { useWidget } from './useWidget/index'

const props = defineProps<{
  keyword: number
  tradeVsTokenId?: number | string
}>()

const appStore = useAppStore()

const chartContainer = useTemplateRef<HTMLElement>('chartContainer')
const resolution = useLocalStorage<StorageValueType[StorageKeyType.TV_RESOLUTION]>(StorageKeyType.TV_RESOLUTION, '1')

const { widget, initWidget, changeTheme } = useWidget()

watch(
  () => appStore.isDark,
  newVal => {
    changeTheme(newVal ? 'dark' : 'light')
  }
)

const languageCode = computed(() => {
  switch (appStore.locale) {
    case LocaleType.ZH_CN:
      return 'zh'
    case LocaleType.ZH_TW:
      return 'zh_TW'
    case LocaleType.EN_US:
      return 'en'
    case LocaleType.VI_VN:
      return 'vi'
    default:
      return 'en'
  }
})

watch(
  () => props.keyword,
  newVal => {
    widget.value?.activeChart().setSymbol(newVal.toString())
  }
)

async function downloadChartImage() {
  const el = chartContainer.value
  if (!el) return
  try {
    await snapdom.download(el, {
      embedFonts: true,
      filename: `ValueScan-chart-${Date.now()}`
    })
  } catch (err) {
    console.error(err)
  }
}

onMounted(() => {
  initWidget({
    symbol: props.keyword.toString(),
    interval: resolution.value as any,
    container: chartContainer.value!,
    locale: languageCode.value,
    theme: appStore.isDark ? 'dark' : 'light'
  })
})
</script>

<template>
  <div class="tv-chart-container" :class="{ 'is-app': appStore.isRunInApp }">
    <Header :widget="widget" :keyword="keyword" :trade-vs-token-id="tradeVsTokenId" container=".tv-chart-container" />
    <div ref="chartContainer" class="chart" />
    <!-- 提供给脚本触发下载截图的按钮 -->
    <button id="download-screenshot-btn" data-testid="download-screenshot-btn" @click="downloadChartImage" />
  </div>
</template>

<style scoped lang="less">
.tv-chart-container {
  width: 100%;
  height: 100%;
  background: var(--v-bg-000);
  .chart {
    border-top: solid 1px var(--v-border-200);
    height: calc(100% - 64px);
  }
  &.is-app {
    .chart {
      height: calc(100% - 44px);
    }
  }
  #download-screenshot-btn {
    width: 24px;
    height: 24px;
    opacity: 0;
    pointer-events: auto;
  }
}
</style>
