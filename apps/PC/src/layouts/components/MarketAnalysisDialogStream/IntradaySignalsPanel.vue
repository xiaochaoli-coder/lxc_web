<script lang="ts" setup>
import type { TokenMarketH24Summary } from '@valulu/api/ai'
import type { ComponentPublicInstance } from 'vue'
import type { TimeBucket } from './streamTypes'
import type { AiMarketDataPayload } from '@/types/aiMarketWs'
import type { TokenMarketSignalPresentation } from '@/utils/tokenMarketSignalPresentation'
import { UserRole } from '@valulu/enums'
import dayjs from 'dayjs'
import SvgIcon from '@/components/SvgIcon'
import Tag from '@/components/Tag'
import { Timeline, TimelineItem } from '@/components/Timeline'
import { useAppStore } from '@/stores/app'
import { useUserStore } from '@/stores/user'
import { $t } from '@/utils'
import { parseAnalysisTimeMs } from '@/utils/tokenMarketAnalysisHistory'
import DetailCard from './DetailCard.vue'
import H24SummaryOverview from './H24SummaryOverview.vue'
import SignalBacktrackPanel from './SignalBacktrackPanel.vue'

type StreamSymbolFilter = 'all' | 'BTC' | 'ETH'

interface StreamEntry {
  key: string
  anchorMs: number
  symbol: 'BTC' | 'ETH'
  row: AiMarketDataPayload
  isFirstInBucket: boolean
}

interface Props {
  bucketList: TimeBucket[]
  timelineBuckets: TimeBucket[]
  h24BySymbol: Partial<Record<'BTC' | 'ETH', TokenMarketH24Summary>>
  h24BtcIcon?: string
  h24EthIcon?: string
  connectionStatus: string
  showDisconnectedBanner: boolean
  showInitialLoading: boolean
  showDisconnectedEmpty: boolean
  historyLoading: boolean
  collapseDupSignalTooltipZIndex: number
  signalLabel: (signal: string) => TokenMarketSignalPresentation
  signalTheme: (signal: string) => string
  formatPrice: (value: number | string) => string
  formatSignedRate: (value: number | string) => string
}

const props = defineProps<Props>()

const emit = defineEmits<{
  toLogin: []
  toVIP: []
}>()

const userStore = useUserStore()
const appStore = useAppStore()

const streamSymbolFilter = ref<StreamSymbolFilter>('all')
const expandedByKey = ref<Record<string, boolean>>({})
const collapseWhenDupSignalEnabled = ref(true)

const filterOptions: Array<{ value: StreamSymbolFilter, labelKey: string }> = [
  { value: 'all', labelKey: 'marketAnalysisDialog.streamFilterAll' },
  { value: 'BTC', labelKey: 'marketAnalysisDialog.streamFilterBtc' },
  { value: 'ETH', labelKey: 'marketAnalysisDialog.streamFilterEth' }
]

const timelineFocusedAnchorMs = ref<number | null>(null)
const anchorRefs = shallowRef<Map<number, HTMLElement>>(new Map())
const anchorBindingsTick = ref(0)

const realtimeScrollRef = useTemplateRef<HTMLDivElement>('realtimeScroll')

let pickTimelineFocusRafPending = false
let anchorsIo: IntersectionObserver | null = null

const filteredStreamEntries = computed<StreamEntry[]>(() => {
  const entries: StreamEntry[] = []

  for (const bucket of props.bucketList) {
    let firstInBucket = true
    for (const symbol of ['BTC', 'ETH'] as const) {
      if (streamSymbolFilter.value !== 'all' && streamSymbolFilter.value !== symbol)
        continue
      const row = symbol === 'BTC' ? bucket.btc : bucket.eth
      if (!row)
        continue
      entries.push({
        key: `${bucket.anchorMs}-${symbol}-${row.analysisTime}`,
        anchorMs: bucket.anchorMs,
        symbol,
        row,
        isFirstInBucket: firstInBucket
      })
      firstInBucket = false
    }
  }

  return entries
})

function rowAnalysisTimeMs(row: AiMarketDataPayload): number | null {
  const ms = parseAnalysisTimeMs(row.analysisTime)
  return Number.isFinite(ms) ? ms : null
}

function rowTimeLabel(analysisTime: string): string {
  const ms = parseAnalysisTimeMs(analysisTime)
  if (!Number.isFinite(ms))
    return '--:--'
  const time = dayjs(ms)
  if (time.isSame(dayjs(), 'day'))
    return time.format('HH:mm')
  if (time.isSame(dayjs(), 'year'))
    return time.format('MM/DD HH:mm')
  return time.format('YYYY/MM/DD')
}

function bindTimelineAnchor(anchorMs: number, el: Element | ComponentPublicInstance | null) {
  if (!Number.isFinite(anchorMs))
    return

  let html: HTMLElement | null = null
  if (el instanceof HTMLElement) {
    html = el
  } else if (el != null && typeof el === 'object' && '$el' in el) {
    const raw = (el as { $el?: unknown }).$el
    if (raw instanceof HTMLElement)
      html = raw
  }

  const prevHtml = anchorRefs.value.get(anchorMs) ?? null

  if (!html && !anchorRefs.value.has(anchorMs))
    return

  if (html !== null && html === prevHtml)
    return

  const next = new Map(anchorRefs.value)
  if (!html)
    next.delete(anchorMs)
  else
    next.set(anchorMs, html)
  anchorRefs.value = next
  anchorBindingsTick.value++
}

function streamBucketSectionDomId(anchorMs: number) {
  return `market-analysis-stream-bucket-${anchorMs}`
}

function getScrollRoot(): HTMLElement | null {
  return realtimeScrollRef.value ?? null
}

function anchorOverlapsScrollRootVertically(el: HTMLElement, rootRect: DOMRectReadOnly): boolean {
  const rect = el.getBoundingClientRect()
  return rect.bottom > rootRect.top && rect.top < rootRect.bottom
}

function pickTimelineFocusViaAnchors(root: HTMLElement | null) {
  const pills = props.timelineBuckets
  if (!pills.length) {
    timelineFocusedAnchorMs.value = null
    return
  }

  const scrollRoot = root ?? getScrollRoot()
  if (!scrollRoot)
    return

  const rootRect = scrollRoot.getBoundingClientRect()
  let chosen = pills[0].anchorMs
  let bestGlobalTop = Number.POSITIVE_INFINITY
  let visibleCount = 0

  for (const bucket of pills) {
    const el = anchorRefs.value.get(bucket.anchorMs)
    if (!el)
      continue
    if (!anchorOverlapsScrollRootVertically(el, rootRect))
      continue
    visibleCount++
    const topGlobal = el.getBoundingClientRect().top
    if (topGlobal < bestGlobalTop) {
      bestGlobalTop = topGlobal
      chosen = bucket.anchorMs
    }
  }

  if (!visibleCount) {
    if (timelineFocusedAnchorMs.value != null && pills.some(b => b.anchorMs === timelineFocusedAnchorMs.value))
      return
    chosen = pills[0].anchorMs
  }

  if (timelineFocusedAnchorMs.value !== chosen)
    timelineFocusedAnchorMs.value = chosen
}

function disconnectAnchorsIo() {
  anchorsIo?.disconnect()
  anchorsIo = null
}

function connectAnchorsIo() {
  disconnectAnchorsIo()
  const root = getScrollRoot()
  if (!root)
    return
  const io = new IntersectionObserver(
    () => schedulePickTimelineFocus(),
    {
      root,
      threshold: [0, 0.01, 1]
    }
  )
  anchorsIo = io
  anchorRefs.value.forEach(el => io.observe(el))
}

function schedulePickTimelineFocus() {
  if (pickTimelineFocusRafPending)
    return
  pickTimelineFocusRafPending = true
  requestAnimationFrame(() => {
    pickTimelineFocusRafPending = false
    pickTimelineFocusViaAnchors(getScrollRoot())
  })
}

function onDetailStreamScroll() {
  schedulePickTimelineFocus()
}

function scrollToTimelineBucket(anchorMs: number) {
  nextTick(() => {
    const el = document.getElementById(streamBucketSectionDomId(anchorMs))
    el?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  })
}

function getActiveStreamScrollTop(): number {
  return realtimeScrollRef.value?.scrollTop ?? 0
}

function scrollStreamRootsToTop(behavior: ScrollBehavior = 'smooth') {
  const root = realtimeScrollRef.value
  if (root?.scrollTop)
    root.scrollTo({ top: 0, behavior })
}

function findPreviousSameSymbolRow(row: AiMarketDataPayload): AiMarketDataPayload | null {
  if (row.symbol !== 'BTC' && row.symbol !== 'ETH')
    return null

  const rowMs = rowAnalysisTimeMs(row)
  if (rowMs == null)
    return null

  let best: AiMarketDataPayload | null = null
  let bestMs = -Infinity

  for (const bucket of props.bucketList) {
    const cell = row.symbol === 'BTC' ? bucket.btc : bucket.eth
    if (!cell)
      continue
    const ms = rowAnalysisTimeMs(cell)
    if (ms == null || ms >= rowMs)
      continue
    if (ms > bestMs) {
      bestMs = ms
      best = cell
    }
  }

  return best
}

function resolveStreamDetailExpanded(row: AiMarketDataPayload): boolean {
  if (!collapseWhenDupSignalEnabled.value)
    return true

  const prev = findPreviousSameSymbolRow(row)
  if (!prev)
    return true

  return prev.signal !== row.signal
}

function resolveExpanded(entry: StreamEntry): boolean {
  if (entry.key in expandedByKey.value)
    return expandedByKey.value[entry.key]
  return resolveStreamDetailExpanded(entry.row)
}

function setExpanded(key: string, value: boolean) {
  expandedByKey.value = { ...expandedByKey.value, [key]: value }
}

function toggleExpanded(entry: StreamEntry) {
  setExpanded(entry.key, !resolveExpanded(entry))
}

onBeforeUnmount(() => disconnectAnchorsIo())

watch(
  [
    () => props.bucketList.map(b => `${b.anchorMs}`).join('|'),
    anchorBindingsTick
  ],
  async () => {
    await nextTick()
    connectAnchorsIo()
    schedulePickTimelineFocus()
  },
  { flush: 'post' }
)

watch(
  [
    () => props.showInitialLoading,
    () => props.bucketList.length
  ],
  ([loading]) => {
    if (loading)
      return
    nextTick(() => schedulePickTimelineFocus())
  },
  { flush: 'post' }
)

defineExpose({
  getActiveStreamScrollTop,
  scrollStreamRootsToTop,
  schedulePickTimelineFocus
})
</script>

<template>
  <div class="intraday-signals-panel flex-1 flex flex-col min-h-0 w-full">
    <div
      v-if="props.showInitialLoading"
      class="stream-initial-loading flex-1 min-h-0 flex flex-col items-center justify-center gap-12px"
    >
      <t-loading :loading="true" size="small" />
      <span class="text-caption-1 color-text-500">
        {{
          props.historyLoading ? $t('marketAnalysisDialog.loadingHistory') : $t('marketAnalysisDialog.connecting')
        }}
      </span>
    </div>
    <div
      v-else-if="props.showDisconnectedEmpty"
      class="stream-disconnected-empty flex-1 min-h-0 flex flex-col items-center justify-center gap-12px"
    >
      <span class="text-caption-1 color-text-500">
        {{ $t('marketAnalysisDialog.disconnected') }}
      </span>
    </div>
    <div
      v-else
      class="content-wrap flex-1 min-h-0 flex flex-col gap-16px p-16px"
    >
      <div
        v-if="props.showDisconnectedBanner"
        class="text-caption-1 color-text-500 text-center flex-shrink-0"
      >
        {{ $t('marketAnalysisDialog.disconnected') }}
      </div>
      <div
        v-if="userStore.userRole === UserRole.ANONYMOUS"
        class="upgrade-tip text-caption-2 color-text-950 flex-shrink-0"
      >
        <span>{{ $t('AIGEMs.expandUpgradeVIPTip0') }}</span>
        <t-link hover="color" theme="primary" @click="emit('toLogin')">
          {{ $t('common.goToLogin') }}
        </t-link>
      </div>
      <div
        v-else-if="userStore.userRole === UserRole.REGULAR"
        class="upgrade-tip text-caption-2 color-text-950 flex-shrink-0"
      >
        <span>{{ $t('AIGEMs.expandUpgradeVIPTip1') }}</span>
        <t-link hover="color" theme="primary" @click="emit('toVIP')">
          {{ $t('vip.upgradeToPro') }}
        </t-link>
      </div>

      <!-- 近期信号 -->
      <div class="mas-section-header flex-shrink-0">
        <div class="mas-section-title">
          <span class="mas-section-title__main">{{ $t('marketAnalysisDialog.recentSignalsTitle') }}</span>
          <span class="mas-section-title__dot">·</span>
          <span class="mas-section-title__sub">{{ $t('marketAnalysisDialog.realtimeSignalsInterval') }}</span>
        </div>
      </div>
      <div v-if="props.timelineBuckets.length" class="timeline flex-shrink-0">
        <div
          v-for="bucket in props.timelineBuckets"
          :key="bucket.anchorMs"
          :class="bucket.anchorMs === timelineFocusedAnchorMs && 'active'"
          class="timeline_item"
          @click="scrollToTimelineBucket(bucket.anchorMs)"
        >
          <div class="text-caption-1b color-text-500">
            {{ bucket.label }}
          </div>
          <div class="mt-8px flex flex-items-center flex-justify-between gap-8px">
            <span class="text-caption-1b color-text-950">BTC</span>
            <div v-if="bucket.btc" class="flex flex-items-center gap-4px">
              <SvgIcon
                :icon="props.signalLabel(bucket.btc.signal).icon"
                size="16"
                :color="props.signalLabel(bucket.btc.signal).iconColor"
              />
              <span class="text-caption-2b" :class="props.signalLabel(bucket.btc.signal).textClass">
                {{ props.signalLabel(bucket.btc.signal).text }}
              </span>
            </div>
            <span v-else class="text-caption-2 color-text-500">--</span>
          </div>
          <div class="mt-8px flex flex-items-center flex-justify-between gap-8px">
            <span class="text-caption-1b color-text-950">ETH</span>
            <div v-if="bucket.eth" class="flex flex-items-center gap-4px">
              <SvgIcon
                :icon="props.signalLabel(bucket.eth.signal).icon"
                size="16"
                :color="props.signalLabel(bucket.eth.signal).iconColor"
              />
              <span class="text-caption-2b" :class="props.signalLabel(bucket.eth.signal).textClass">
                {{ props.signalLabel(bucket.eth.signal).text }}
              </span>
            </div>
            <span v-else class="text-caption-2 color-text-500">--</span>
          </div>
        </div>
      </div>

      <!-- 日内信号分布 -->
      <H24SummaryOverview
        class="flex-shrink-0"
        :btc-summary="props.h24BySymbol.BTC"
        :eth-summary="props.h24BySymbol.ETH"
        :btc-icon="props.h24BtcIcon"
        :eth-icon="props.h24EthIcon"
      />
      <div
        ref="realtimeScrollRef"
        class="intraday-signals-panel__realtime-scroll flex-1 min-h-0 overflow-y-auto flex flex-col gap-12px"
        @scroll="onDetailStreamScroll"
      >
        <!-- 胜率统计 -->
        <SignalBacktrackPanel
          :active="true"
          :btc-icon="props.h24BtcIcon"
          :eth-icon="props.h24EthIcon"
        />

        <!-- 实时解读 -->
        <div class="mas-section-header flex-shrink-0">
          <div class="mas-section-title">
            <span class="mas-section-title__main">{{ $t('marketAnalysisDialog.streamInterpretTitle') }}</span>
          </div>
          <div class="mas-filter-bar">
            <!-- 去重开关 -->
            <div class="flex flex-items-center shrink-0 mr-16px">
              <t-tooltip
                :content="$t('marketAnalysisDialog.collapseDupSignalTip')"
                placement="bottom-right"
                :show-arrow="true"
                :z-index="collapseDupSignalTooltipZIndex"
              >
                <span class="flex flex-items-center gap-8px cursor-default">
                  <span class="text-caption-2 color-text-600 whitespace-nowrap">{{ $t('marketAnalysisDialog.collapseDupSignal') }}</span>
                  <t-switch v-model="collapseWhenDupSignalEnabled" size="small" @mousedown.stop />
                </span>
              </t-tooltip>
            </div>
            <button
              v-for="option in filterOptions"
              :key="option.value"
              type="button"
              class="mas-filter-bar__btn"
              :class="streamSymbolFilter === option.value && 'mas-filter-bar__btn--active'"
              @click="streamSymbolFilter = option.value"
            >
              {{ $t(option.labelKey) }}
            </button>
          </div>
        </div>

        <Timeline
          v-if="filteredStreamEntries.length"
          class="market-analysis-stream__interpret-timeline"
        >
          <TimelineItem
            v-for="entry in filteredStreamEntries"
            :key="entry.key"
            :time="entry.row.analysisTime"
            class="market-analysis-stream__timeline-item"
          >
            <template #time>
              <Tag>
                <span class="text-body-3b color-text-600">{{ rowTimeLabel(entry.row.analysisTime) }}</span>
              </Tag>
            </template>
            <template #actions>
              <button
                type="button"
                class="market-analysis-stream__expand-btn flex h-28px w-28px flex-shrink-0 cursor-pointer items-center justify-center border-0 bg-transparent p-0"
                :aria-expanded="resolveExpanded(entry)"
                @click.stop="toggleExpanded(entry)"
              >
                <SvgIcon
                  class="market-analysis-stream__chevron"
                  :class="resolveExpanded(entry) && 'market-analysis-stream__chevron--up'"
                  icon="TaillessLineArrowDown1"
                  size="16"
                  :color="appStore.semanticColor.icon['500']"
                />
              </button>
            </template>
            <div
              v-if="entry.isFirstInBucket"
              :id="streamBucketSectionDomId(entry.anchorMs)"
              :ref="el => bindTimelineAnchor(entry.anchorMs, el)"
              aria-hidden="true"
              class="pointer-events-none h-px max-h-px min-h-px w-full shrink-0 overflow-hidden op-0"
            />
            <DetailCard
              :data="entry.row"
              :default-expanded="resolveStreamDetailExpanded(entry.row)"
              :expanded="resolveExpanded(entry)"
              :format-price="props.formatPrice"
              :format-signed-rate="props.formatSignedRate"
              :previous-same-symbol-signal="findPreviousSameSymbolRow(entry.row)?.signal ?? null"
              :signal-label="props.signalLabel"
              :signal-theme="props.signalTheme"
              :symbol="entry.symbol"
              timeline-mode
              @update:expanded="(v) => setExpanded(entry.key, v)"
            />
          </TimelineItem>
        </Timeline>

        <div
          v-if="!props.timelineBuckets.length && props.connectionStatus === 'OPEN'"
          class="text-caption-1 color-text-500 p-y-8px text-center"
        >
          {{ $t('marketAnalysisDialog.waitingFirstPush') }}
        </div>
        <div
          v-else-if="!filteredStreamEntries.length && props.bucketList.length"
          class="text-caption-1 color-text-500 p-y-8px text-center"
        >
          {{ $t('marketAnalysisDialog.emptyContent') }}
        </div>
      </div>
    </div>
  </div>
</template>

<style lang="less" scoped>
@import '@/styles/mixin';
@import './_section.less';

.content-wrap {
  overflow: hidden;
}

.intraday-signals-panel__realtime-scroll {
  .scrollbar();
}

.upgrade-tip {
  padding: 8px;
  background: var(--v-bg-brand-1-light);
  text-align: center;
}

.timeline {
  display: flex;
  gap: 8px;
  padding: 0 0 4px;
  overflow-x: auto;
  .scrollbar();

  &_item {
    flex-shrink: 0;
    min-width: 108px;
    padding: 8px 12px;
    background: var(--v-bg-50);
    cursor: pointer;

    &.active {
      background: var(--v-bg-brand-1-light);
    }
  }
}

.market-analysis-stream__interpret-timeline {
  display: flex;
  flex-direction: column;
}

.market-analysis-stream__timeline-item {
  margin-bottom: 8px;
}

.market-analysis-stream__chevron {
  transition: transform 0.3s;

  &--up {
    transform: rotate(180deg);
  }
}
</style>
