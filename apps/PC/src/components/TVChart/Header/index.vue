<script setup lang="tsx">
import type {
  IChartingLibraryWidget,
  ResolutionString
} from '../../../../public/charting_library/charting_library'
import { floatingToolServiceKey } from '@/layouts/components/StickyTool/floatingToolService'
import { useAppStore } from '@/stores/app'
import { checkLogin } from '@/utils'
import { postMessageSwicthFullScreen } from '@/views/appTvChart/bridge/post'
import { SeriesType } from '../../../../public/charting_library'
import ChartType from './ChartType.vue'
import IconBtn from './IconBtn.vue'
import PricePoint from './PricePoint.vue'
import Resolutions from './Resolutions.vue'

interface Props {
  widget?: IChartingLibraryWidget
  container: string
  keyword: number
  tradeVsTokenId?: number | string
}

const props = defineProps<Props>()
const appStore = useAppStore()
const getFloatingToolService = inject(floatingToolServiceKey, () => null)

const containerStyles = ref<Partial<CSSStyleDeclaration>>({})

function handleChangeResolution(val: string) {
  props.widget?.activeChart().setResolution(val as ResolutionString)
}

// 图表类型
const chartType = ref<SeriesType>(SeriesType.Candles)

function handleChangeChart(val: SeriesType) {
  props.widget?.activeChart().setChartType(val)
}

function handleInsertIndicator() {
  props.widget?.activeChart().executeActionById('insertIndicator')
}

async function handleSnapshot() {
  try {
    const screenshotCanvas = await props.widget?.takeClientScreenshot()
    if (screenshotCanvas) {
      const linkElement = document.createElement('a')
      linkElement.download = 'screenshot'
      linkElement.href = screenshotCanvas.toDataURL() // Alternatively, use `toBlob` which is a better API
      linkElement.dataset.downloadurl = [
        'image/png',
        linkElement.download,
        linkElement.href
      ].join(':')
      document.body.appendChild(linkElement)
      linkElement.click()
      document.body.removeChild(linkElement)
    }
  } catch (error) {
    console.error('Error taking screenshot:', error)
  }
}

function checkLeftToolbarVisibility() {
  const chartContainer = document.querySelector(props.container) as HTMLElement
  const iframe = chartContainer.getElementsByTagName('iframe')[0]
  const leftToolbar = iframe.contentDocument?.getElementById('drawing-toolbar')
  return !leftToolbar?.className.includes('isHidden')
}

const isFullscreen = ref(false)
function handleFullscreen() {
  if (appStore.isRunInApp) {
    isFullscreen.value = !isFullscreen.value
    postMessageSwicthFullScreen(isFullscreen.value)
    // 非全屏状态下如果左侧工具栏如果显示，则隐藏左侧工具栏
    if (checkLeftToolbarVisibility() && !isFullscreen.value) {
      props.widget?.activeChart().executeActionById('drawingToolbarAction')
    }
    // 全屏状态下如果左侧工具栏如果没有显示，则显示左侧工具栏
    if (isFullscreen.value && !checkLeftToolbarVisibility()) {
      props.widget?.activeChart().executeActionById('drawingToolbarAction')
    }
    return
  }
  const container = document.querySelector(props.container) as HTMLElement
  if (!container) return
  if (isFullscreen.value) {
    Object.assign(container.style, containerStyles.value)
  } else {
    containerStyles.value = {
      width: container.style.width,
      height: container.style.height,
      position: container.style.position,
      top: container.style.top,
      left: container.style.left,
      zIndex: container.style.zIndex
    }

    container.style.width = '100vw'
    container.style.height = 'calc(100vh - 68px)'
    container.style.position = 'fixed'
    container.style.top = '68px'
    container.style.left = '0'
    container.style.zIndex = '999'
  }
  isFullscreen.value = !isFullscreen.value
}

function handleTrade() {
  if (!props.tradeVsTokenId)
    return

  if (!checkLogin())
    return

  getFloatingToolService()?.openTrade({ vsTokenId: props.tradeVsTokenId })
}
</script>

<template>
  <div class="flex justify-between items-center" :class="appStore.isRunInApp ? 'p-6px' : ' p-16px'">
    <div class="flex items-center" :class="appStore.isRunInApp ? 'gap-10px' : 'gap-32px'">
      <Resolutions @change="handleChangeResolution" />

      <div class="flex items-center" :class="appStore.isRunInApp ? 'gap-2px' : 'gap-8px'">
        <ChartType
          v-if="!appStore.isRunInApp"
          v-model="chartType"
          @update:model-value="handleChangeChart"
        />
        <IconBtn
          icon="LayerStyle"
          :tooltip="$t('tv.technicalIndicator')"
          @click="handleInsertIndicator"
        />
        <PricePoint :keyword="keyword" />
        <IconBtn
          v-if="!appStore.isRunInApp"
          id="snapshot-btn"
          icon="Snapshot"
          :tooltip="$t('tv.snapshot')"
          @click="handleSnapshot"
        />
      </div>
    </div>

    <div class="flex items-center gap-8px">
      <IconBtn
        v-if="tradeVsTokenId && !appStore.isRunInApp"
        icon="CoinSwapMoneyCurrencyExchange"
        :tooltip="$t('tv.trade')"
        @click="handleTrade"
      />
      <IconBtn
        :icon="isFullscreen ? 'ZoomOut1' : 'ZoomIn1'"
        :tooltip="appStore.isRunInApp ? '' : isFullscreen ? $t('tv.minimize') : $t('tv.maximize')"
        @click="handleFullscreen"
      />
    </div>
  </div>
</template>

<style scoped lang="less"></style>
