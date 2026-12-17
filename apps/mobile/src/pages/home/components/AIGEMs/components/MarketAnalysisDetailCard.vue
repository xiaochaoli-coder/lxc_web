<script setup lang="ts">
import type { Icon } from '@/components/SvgIcon'
import type { AiMarketDataPayload } from '@/types/aiMarketWs'
import type { TokenMarketSignalPresentation } from '@/utils/tokenMarketSignalPresentation'
import dayjs from 'dayjs'
import CoinImage from '@/components/CoinImage'
import SvgIcon from '@/components/SvgIcon'
import { useAppStore } from '@/stores/app'
import { $b, $t } from '@/utils'
import { textForAiMarketFinalResult } from '@/utils/aiMarketFinalResult'
import { renderMarkdownToHtml } from '@/utils/markdown'
import { parseAnalysisTimeMs } from '@/utils/tokenMarketAnalysisHistory'

interface Props {
  symbol: 'BTC' | 'ETH'
  data: AiMarketDataPayload
  defaultExpanded?: boolean
  previousSameSymbolSignal?: string | null
  signalLabel: (signal: string) => TokenMarketSignalPresentation
}

const props = withDefaults(defineProps<Props>(), {
  defaultExpanded: false,
  previousSameSymbolSignal: undefined
})

interface RichTextNode {
  name?: string
  attrs?: Record<string, string | undefined>
}

interface RichTextItemClickEvent {
  detail?: {
    node?: RichTextNode
  }
}

type NodeRectResult = UniNamespace.NodeInfo | UniNamespace.NodeInfo[] | null | undefined

const appStore = useAppStore()
const instance = getCurrentInstance()

const visible = ref(props.defaultExpanded)
const collapseContentHeight = ref(0)
const collapseContentId = `market-analysis-detail-content-${instance?.uid ?? Date.now()}`

const finalResultMarkdown = computed(() => textForAiMarketFinalResult(props.data.finalResult, appStore.locale))

const finalResultHtml = computed(() => renderMarkdownToHtml(finalResultMarkdown.value))

const collapseStyle = computed(() => ({
  height: visible.value ? `${collapseContentHeight.value}px` : '0px'
}))

function normalizeSignal(signal: string | undefined): 'BUY' | 'SELL' | 'HOLD' {
  const upper = String(signal ?? '').toUpperCase()
  if (upper === 'BUY')
    return 'BUY'
  if (upper === 'SELL')
    return 'SELL'
  return 'HOLD'
}

function isContinuedSignal(current: string | undefined, previous: string | undefined | null): boolean {
  if (previous === undefined || previous === null)
    return false
  return normalizeSignal(current) === normalizeSignal(previous)
}

const tag = computed<{
  className: string
  icon: Icon
  text: string
  iconColor: string
}>(() => {
  void appStore.locale

  const continuation = isContinuedSignal(props.data.signal, props.previousSameSymbolSignal)

  switch (normalizeSignal(props.data.signal)) {
    case 'BUY':
      return {
        className: 'buy',
        icon: 'GraphArrowIncrease',
        text: continuation
          ? $t('marketAnalysisDialog.tokenMarketSignalBuyContinue')
          : $t('marketAnalysisDialog.tokenMarketSignalBuy'),
        iconColor: appStore.semanticColor.state.success['500']
      }
    case 'SELL':
      return {
        className: 'sell',
        icon: 'GraphArrowDecrease',
        text: continuation
          ? $t('marketAnalysisDialog.tokenMarketSignalSellContinue')
          : $t('marketAnalysisDialog.tokenMarketSignalSell'),
        iconColor: appStore.semanticColor.state.error['500']
      }
    default:
      return {
        className: 'hold',
        icon: 'Oscillation',
        text: continuation
          ? $t('marketAnalysisDialog.tokenMarketSignalHoldContinue')
          : $t('marketAnalysisDialog.tokenMarketSignalHold'),
        iconColor: appStore.semanticColor.state.warning['500']
      }
  }
})

const timelineSignal = computed(() => props.signalLabel(props.data.signal))

function streamCardClockLabel(analysisTime: string): string {
  const ms = parseAnalysisTimeMs(analysisTime)
  if (!Number.isFinite(ms))
    return '--'
  return dayjs(ms).format('HH:mm')
}

function toggleVisible() {
  visible.value = !visible.value
}

function resolveRectHeight(rect: NodeRectResult) {
  const node = Array.isArray(rect) ? rect[0] : rect
  return node?.height ?? 0
}

async function queryCollapseContentHeight() {
  await nextTick()

  return new Promise<number>(resolve => {
    if (!instance) {
      resolve(0)
      return
    }

    uni
      .createSelectorQuery()
      .in(instance)
      .select(`#${collapseContentId}`)
      .boundingClientRect(rect => {
        resolve(resolveRectHeight(rect))
      })
      .exec()
  })
}

async function refreshCollapseHeight() {
  collapseContentHeight.value = await queryCollapseContentHeight()
}

function handleMarkdownItemClick(event: RichTextItemClickEvent) {
  const node = event.detail?.node
  if (node?.name !== 'img')
    return
  const src = node.attrs?.src?.trim()
  if (!src)
    return
  uni.previewImage({
    urls: [src],
    current: src
  })
}

watch(visible, () => {
  void refreshCollapseHeight()
})

watch(finalResultHtml, () => {
  void refreshCollapseHeight()
})

watch(
  () => props.defaultExpanded,
  value => {
    visible.value = value
  }
)

onMounted(() => {
  void refreshCollapseHeight()
})
</script>

<template>
  <view class="market-analysis-detail-card">
    <view class="card-head">
      <view class="card-head-main">
        <view class="symbol-line">
          <CoinImage :src="props.data.icon" size="48" />
          <text class="symbol-text">
            {{ props.symbol }}
          </text>
          <text class="time-text">
            {{ streamCardClockLabel(props.data.analysisTime) }}
          </text>
        </view>
        <view :class="tag.className" class="signal-tag">
          <text class="signal-tag-text">
            {{ tag.text }}
          </text>
        </view>
      </view>
    </view>

    <view class="price-row">
      <text class="price-text">
        ${{ $b(props.data.price).toPrice() }}
      </text>
    </view>

    <view class="content-collapse" :style="collapseStyle">
      <view :id="collapseContentId" class="content-inner">
        <rich-text
          v-if="finalResultMarkdown"
          class="analysis-markdown"
          :nodes="finalResultHtml"
          @itemclick="handleMarkdownItemClick"
        />
        <text v-else class="empty-content">
          {{ $t('marketAnalysisDialog.emptyContent') }}
        </text>
      </view>
    </view>

    <view class="expand-toggle" @click="toggleVisible">
      <SvgIcon
        class="expand-icon"
        :class="visible && 'visible'"
        icon="TaillessLineArrowDown1"
        size="32rpx"
        :color="appStore.semanticColor.icon['500']"
      />
    </view>
  </view>
</template>

<style scoped lang="less">
@import '@valulu/style/mixins.uni.less';

.market-analysis-detail-card {
  padding: 24rpx;
  background: var(--v-bg-50);
  border: 1px solid var(--v-border-100);
}

.card-head {
  width: 100%;
}

.card-head-main {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 8rpx;
}

.symbol-line {
  min-width: 0;
  display: flex;
  align-items: center;
  gap: 16rpx;
  flex-shrink: 0;
}

.symbol-text {
  .text-body-3b();
  color: var(--v-text-950);
}

.time-text {
  .text-caption-1b();
  color: var(--v-text-500);
  flex-shrink: 0;
}

.expand-toggle {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 100%;
  padding-top: 8rpx;
}

.expand-icon {
  flex-shrink: 0;
  transition: transform 0.2s ease;

  &.visible {
    transform: rotate(180deg);
  }
}

.price-row {
  display: flex;
  align-items: center;
  margin-top: 8rpx;
}

.price-text {
  .text-body-1();
  font-weight: 600;
  color: var(--v-text-950);
}

.timeline-signal {
  min-width: 0;
  display: flex;
  align-items: center;
  gap: 4rpx;
}

.timeline-signal-text {
  .text-caption-2b();
}

.signal-tag {
  flex-shrink: 0;
  display: inline-flex;
  align-items: center;
  padding: 8rpx 16rpx;

  &.buy {
    background: var(--v-state-success-100);
    color: var(--v-state-success-500);
  }

  &.sell {
    background: var(--v-state-error-100);
    color: var(--v-state-error-500);
  }

  &.hold {
    background: var(--v-state-warning-100);
    color: var(--v-state-warning-500);
  }
}

.signal-tag-text {
  .text-caption-2();
}

.content-collapse {
  overflow: hidden;
  transition: height 0.24s cubic-bezier(0.25, 1, 0.5, 1);
}

.content-inner {
  padding-top: 16rpx;
}

.empty-content {
  .text-caption-1();
  color: var(--v-text-500);
}

.analysis-markdown {
  .text-caption-1();
  color: var(--v-text-600);
  word-break: break-word;
  overflow-wrap: anywhere;

  :deep(h1),
  :deep(h2),
  :deep(h3),
  :deep(h4),
  :deep(h5),
  :deep(h6) {
    .text-caption-1b();
    margin: 12rpx 0 8rpx;
    color: var(--v-text-800);
  }

  :deep(h1:first-child),
  :deep(h2:first-child),
  :deep(h3:first-child),
  :deep(h4:first-child),
  :deep(h5:first-child),
  :deep(h6:first-child) {
    margin-top: 0;
  }

  :deep(p) {
    .text-caption-1();
    margin: 0 0 12rpx;
    color: var(--v-text-600);
  }

  :deep(p:last-child) {
    margin-bottom: 0;
  }

  :deep(ul),
  :deep(ol) {
    .text-caption-1();
    margin: 0 0 12rpx;
    padding-left: 32rpx;
    color: var(--v-text-600);
  }

  :deep(li) {
    margin: 4rpx 0;
  }

  :deep(strong),
  :deep(b) {
    font-weight: 600;
    color: var(--v-text-800);
  }

  :deep(a) {
    color: var(--v-text-brand-1);
    text-decoration: none;
  }

  :deep(blockquote) {
    margin: 8rpx 0;
    padding: 8rpx 12rpx;
    border-left: 4rpx solid var(--v-border-brand-1);
    background: var(--v-bg-000);
    color: var(--v-text-600);
  }

  :deep(code) {
    .text-caption-2();
    padding: 2rpx 8rpx;
    border-radius: 4rpx;
    background: var(--v-bg-000);
    color: var(--v-text-800);
  }

  :deep(pre) {
    max-width: 100%;
    margin: 8rpx 0;
    padding: 12rpx;
    overflow-x: auto;
    border-radius: 8rpx;
    background: var(--v-bg-000);
  }

  :deep(pre code) {
    padding: 0;
    background: transparent;
    line-height: 32rpx;
  }

  :deep(img) {
    max-width: 100%;
    vertical-align: top;
  }
}
</style>
