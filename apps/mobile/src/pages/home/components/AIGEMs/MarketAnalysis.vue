<script setup lang="ts">
import type { TokenMarketAnalysisHistoryPageBody, TokenMarketH24Summary } from '@valulu/api/ai'
import type { AiMarketDataPayload } from '@/types/aiMarketWs'
import { api_postTokenMarketAnalysisHistoryPage } from '@valulu/api/ai'
import { UserRole } from '@valulu/enums'
import dayjs from 'dayjs'
import { SkeletonParagraph } from '@/components/Skeleton'
import SvgIcon from '@/components/SvgIcon'
import { useAiMarketWebSocket } from '@/hooks/useAiMarketWebSocket'
import { useAppStore } from '@/stores/app'
import { useUserStore } from '@/stores/user'
import { $t } from '@/utils'
import { normalizeTokenMarketAnalysisRecord, parseAnalysisTimeMs } from '@/utils/tokenMarketAnalysisHistory'
import { getTokenMarketSignalPresentation } from '@/utils/tokenMarketSignalPresentation'
import H24SummaryOverview from './components/H24SummaryOverview.vue'
import MarketAnalysisDetailCard from './components/MarketAnalysisDetailCard.vue'
import {
  computeH24SummaryFromRows,
  extractH24BySymbolFromPageLists,
  isValidH24Summary
} from './tokenMarketH24Summary'

const appStore = useAppStore()
const userStore = useUserStore()
const router = useRouter()

const {
  connectionStatus,
  open: openWs,
  close: closeWs,
  subscribeAll,
  unsubscribeChannel,
  clearLatest,
  lastData
} = useAiMarketWebSocket()

const STREAM_HISTORY_PAGE_SIZE = 12
const STREAM_HISTORY_VS_TOKEN_IDS = [1, 1027] as const
const BUCKET_WINDOW_MS = 5 * 60 * 1000
const TIMELINE_MAX = 24

interface TimeBucket {
  startMs: number
  label: string
  anchorMs: number
  btc?: AiMarketDataPayload
  eth?: AiMarketDataPayload
}

const historyLoading = ref(false)
const collapseWhenDupSignalEnabled = ref(true)
const timelineFocusedAnchorMs = ref<number | null>(null)
const detailScrollIntoView = ref('')
const bucketByStartMs = shallowRef<Map<number, TimeBucket>>(new Map())
const h24BySymbol = shallowRef<Partial<Record<'BTC' | 'ETH', TokenMarketH24Summary>>>({})
const marketAnalysisStarted = ref(false)

function collectSymbolRows(symbol: 'BTC' | 'ETH'): AiMarketDataPayload[] {
  const rows: AiMarketDataPayload[] = []
  for (const bucket of bucketByStartMs.value.values()) {
    const row = symbol === 'BTC' ? bucket.btc : bucket.eth
    if (row)
      rows.push(row)
  }
  return rows
}

function applyH24FromRow(row: AiMarketDataPayload) {
  const symbol = String(row.symbol ?? '').toUpperCase()
  if (symbol !== 'BTC' && symbol !== 'ETH')
    return
  if (!isValidH24Summary(row.h24Summary))
    return
  h24BySymbol.value = {
    ...h24BySymbol.value,
    [symbol]: row.h24Summary
  }
}

function refreshH24BySymbol() {
  const next: Partial<Record<'BTC' | 'ETH', TokenMarketH24Summary>> = {}

  for (const symbol of ['BTC', 'ETH'] as const) {
    const fromApi = h24BySymbol.value[symbol]
    if (isValidH24Summary(fromApi)) {
      next[symbol] = fromApi
      continue
    }
    const computed = computeH24SummaryFromRows(collectSymbolRows(symbol))
    if (computed)
      next[symbol] = computed
  }

  h24BySymbol.value = next
}

const bucketList = computed(() => {
  const list = [...bucketByStartMs.value.values()]
  list.sort((a, b) => b.anchorMs - a.anchorMs)
  return list
})

function findLatestRowIcon(symbol: 'BTC' | 'ETH'): string | undefined {
  for (const bucket of bucketList.value) {
    const row = symbol === 'BTC' ? bucket.btc : bucket.eth
    if (row?.icon)
      return row.icon
  }
  return undefined
}

const h24BtcIcon = computed(() => findLatestRowIcon('BTC'))
const h24EthIcon = computed(() => findLatestRowIcon('ETH'))

function rowAnalysisTimeMs(row: AiMarketDataPayload): number | null {
  const ms = parseAnalysisTimeMs(row.analysisTime)
  return Number.isFinite(ms) ? ms : null
}

function resolveBucketStartMs(row: AiMarketDataPayload): number | null {
  const ms = rowAnalysisTimeMs(row)
  if (ms === null)
    return null
  return Math.floor(ms / BUCKET_WINDOW_MS) * BUCKET_WINDOW_MS
}

function upsertIntoBucket(row: AiMarketDataPayload) {
  const rowMs = rowAnalysisTimeMs(row)
  if (rowMs === null)
    return

  const startMs = resolveBucketStartMs(row)
  if (startMs === null)
    return

  const next = new Map(bucketByStartMs.value)
  const candidates = [...next.values()]
    .filter(bucket => Math.abs(rowMs - bucket.anchorMs) < BUCKET_WINDOW_MS)
    .sort((a, b) => b.anchorMs - a.anchorMs)

  const isBtc = row.symbol === 'BTC'
  const isEth = row.symbol === 'ETH'
  const canFill = (bucket: TimeBucket) => (isBtc && !bucket.btc) || (isEth && !bucket.eth)

  let bucket = candidates.find(canFill)
  if (!bucket) {
    const key = rowMs
    bucket = {
      startMs,
      anchorMs: rowMs,
      label: dayjs(startMs).format('HH:mm')
    }
    next.set(key, bucket)
  }

  if (isBtc)
    bucket.btc = row
  else if (isEth)
    bucket.eth = row

  bucketByStartMs.value = next
  applyH24FromRow(row)
}

function resetBuckets() {
  bucketByStartMs.value = new Map()
  timelineFocusedAnchorMs.value = null
  detailScrollIntoView.value = ''
  h24BySymbol.value = {}
}

const timelineBuckets = computed(() => bucketList.value.slice(0, TIMELINE_MAX))

const showInitialLoading = computed(() => {
  if (bucketList.value.length)
    return false
  return historyLoading.value || connectionStatus.value === 'CONNECTING'
})

const showDisconnectedEmpty = computed(() => {
  if (connectionStatus.value !== 'CLOSED' || showInitialLoading.value)
    return false
  return !bucketList.value.length
})

const showDisconnectedBanner = computed(() => {
  if (connectionStatus.value !== 'CLOSED' || showInitialLoading.value)
    return false
  return bucketList.value.length > 0
})

function streamBucketSectionDomId(anchorMs: number) {
  return `market-analysis-bucket-${anchorMs}`
}

function scrollToTimelineBucket(anchorMs: number) {
  timelineFocusedAnchorMs.value = anchorMs
  detailScrollIntoView.value = streamBucketSectionDomId(anchorMs)
}

function findPreviousSameSymbolRow(row: AiMarketDataPayload): AiMarketDataPayload | null {
  if (row.symbol !== 'BTC' && row.symbol !== 'ETH')
    return null

  const rowMs = rowAnalysisTimeMs(row)
  if (rowMs == null)
    return null

  let best: AiMarketDataPayload | null = null
  let bestMs = -Infinity

  for (const bucket of bucketByStartMs.value.values()) {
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

function signalLabel(signal: string) {
  return getTokenMarketSignalPresentation(signal, {
    success: appStore.semanticColor.state.success['500'],
    error: appStore.semanticColor.state.error['500'],
    warning: appStore.semanticColor.state.warning['500']
  })
}

async function loadHistorySnapshot() {
  historyLoading.value = true
  try {
    const order = { column: 'analysis_time', asc: false } satisfies TokenMarketAnalysisHistoryPageBody['order']
    const pages = await Promise.all(
      STREAM_HISTORY_VS_TOKEN_IDS.map(vsTokenId =>
        api_postTokenMarketAnalysisHistoryPage({
          page: 1,
          pageSize: STREAM_HISTORY_PAGE_SIZE,
          vsTokenId,
          order
        })
      )
    )

    h24BySymbol.value = extractH24BySymbolFromPageLists(pages, ['BTC', 'ETH'])

    const rows: AiMarketDataPayload[] = []
    for (const page of pages) {
      const list = page?.list
      if (!Array.isArray(list))
        continue
      for (const item of list) {
        const row = normalizeTokenMarketAnalysisRecord(item)
        if (row)
          rows.push(row)
      }
    }

    rows.sort((a, b) => {
      const am = parseAnalysisTimeMs(a.analysisTime)
      const bm = parseAnalysisTimeMs(b.analysisTime)
      const sortA = Number.isFinite(am) ? am : Number.POSITIVE_INFINITY
      const sortB = Number.isFinite(bm) ? bm : Number.POSITIVE_INFINITY
      return sortA - sortB
    })
    for (const row of rows)
      upsertIntoBucket(row)
    refreshH24BySymbol()
  } catch {
    /* Alova 已对业务/网络错误统一提示 */
  } finally {
    historyLoading.value = false
  }
}

async function startMarketAnalysis() {
  if (!userStore.isLogin || marketAnalysisStarted.value)
    return
  marketAnalysisStarted.value = true
  clearLatest()
  resetBuckets()
  subscribeAll()
  const historyTask = loadHistorySnapshot()
  openWs()
  await historyTask
}

function stopMarketAnalysis() {
  marketAnalysisStarted.value = false
  historyLoading.value = false
  unsubscribeChannel()
  closeWs()
}

function handleGoLogin() {
  router.push({ path: '/pages/login/login' })
}

function handleToVIP() {
  router.push({ path: '/pages/vip/index' })
}

watch(lastData, value => {
  if (!value)
    return
  upsertIntoBucket(value)
  refreshH24BySymbol()
})

watch(
  () => timelineBuckets.value.map(bucket => bucket.anchorMs).join('|'),
  () => {
    const first = timelineBuckets.value[0]?.anchorMs ?? null
    if (first === null) {
      timelineFocusedAnchorMs.value = null
      return
    }
    if (timelineFocusedAnchorMs.value == null || !timelineBuckets.value.some(bucket => bucket.anchorMs === timelineFocusedAnchorMs.value))
      timelineFocusedAnchorMs.value = first
  },
  { immediate: true }
)

watch(
  () => userStore.isLogin,
  value => {
    if (!value) {
      stopMarketAnalysis()
      clearLatest()
      resetBuckets()
      return
    }
    void startMarketAnalysis()
  },
  { immediate: true }
)

onBeforeUnmount(stopMarketAnalysis)
</script>

<template>
  <view class="market-analysis">
    <view v-if="!userStore.isLogin" class="market-analysis-guest flex min-h-0 flex-1 flex-col">
      <view class="market-analysis-guest-inner flex flex-1 flex-col items-center justify-center px-32rpx landing-pad-tabbar">
        <image
          src="/static/images/common/no-permission.png"
          class="guest-image w-400rpx"
          mode="widthFix"
        />
        <wd-button
          class="guest-login-btn mt-32rpx text-body-3b color-text-700"
          @click="handleGoLogin"
        >
          {{ $t('common.goToLogin') }}
        </wd-button>
        <view class="guest-tip mt-16rpx px-16rpx text-center">
          <text class="text-caption-1 color-text-700">
            {{ $t('common.goToLoginTip') }}
          </text>
        </view>
      </view>
    </view>

    <template v-else>
      <view class="summary-panel">
        <text class="summary-subtitle">
          {{ $t('marketAnalysisDialog.headerSubtitle') }}
        </text>
        <view class="dedupe-toggle">
          <text class="dedupe-label">
            {{ $t('marketAnalysisDialog.collapseDupSignal') }}
          </text>
          <wd-switch v-model="collapseWhenDupSignalEnabled" size="small" />
        </view>
      </view>

      <view v-if="showInitialLoading" class="loading-panel">
        <view class="loading-card">
          <SkeletonParagraph font="text-caption-1" row="3" />
        </view>
        <text class="loading-text">
          {{ historyLoading ? $t('marketAnalysisDialog.loadingHistory') : $t('marketAnalysisDialog.connecting') }}
        </text>
      </view>

      <view v-else-if="showDisconnectedEmpty" class="empty-panel">
        <text class="empty-text">
          {{ $t('marketAnalysisDialog.disconnected') }}
        </text>
      </view>

      <template v-else>
        <view v-if="showDisconnectedBanner" class="status-banner">
          <text class="status-text">
            {{ $t('marketAnalysisDialog.disconnected') }}
          </text>
        </view>

        <view
          v-if="userStore.userRole === UserRole.ANONYMOUS"
          class="upgrade-tip text-caption-2 color-text-950"
        >
          <text>{{ $t('AIGEMs.expandUpgradeVIPTip0') }}</text>
          <text class="color-text-brand-1 cursor-pointer" @click="handleGoLogin">
            {{ $t('common.goToLogin') }}
          </text>
        </view>
        <view
          v-else-if="userStore.userRole === UserRole.REGULAR"
          class="upgrade-tip text-caption-2 color-text-950"
        >
          <text>{{ $t('AIGEMs.expandUpgradeVIPTip1') }}</text>
          <text class="color-text-brand-1 cursor-pointer" @click="handleToVIP">
            {{ $t('vip.upgradeToPro') }}
          </text>
        </view>

        <scroll-view v-if="timelineBuckets.length" class="timeline" :scroll-x="true">
          <view class="timeline-list">
            <view
              v-for="bucket in timelineBuckets"
              :key="bucket.anchorMs"
              :class="bucket.anchorMs === timelineFocusedAnchorMs && 'active'"
              class="timeline-item"
              @click="scrollToTimelineBucket(bucket.anchorMs)"
            >
              <text class="timeline-time">
                {{ bucket.label }}
              </text>
              <view class="timeline-row">
                <text class="timeline-symbol">
                  BTC
                </text>
                <view v-if="bucket.btc" class="timeline-signal">
                  <SvgIcon :icon="signalLabel(bucket.btc.signal).icon" size="28rpx" :color="signalLabel(bucket.btc.signal).iconColor" />
                  <text class="timeline-signal-text" :class="signalLabel(bucket.btc.signal).textClass">
                    {{ signalLabel(bucket.btc.signal).text }}
                  </text>
                </view>
                <text v-else class="timeline-placeholder">
                  --
                </text>
              </view>
              <view class="timeline-row">
                <text class="timeline-symbol">
                  ETH
                </text>
                <view v-if="bucket.eth" class="timeline-signal">
                  <SvgIcon :icon="signalLabel(bucket.eth.signal).icon" size="28rpx" :color="signalLabel(bucket.eth.signal).iconColor" />
                  <text class="timeline-signal-text" :class="signalLabel(bucket.eth.signal).textClass">
                    {{ signalLabel(bucket.eth.signal).text }}
                  </text>
                </view>
                <text v-else class="timeline-placeholder">
                  --
                </text>
              </view>
            </view>
          </view>
        </scroll-view>

        <scroll-view
          class="detail-scroll mt-32rpx"
          :scroll-y="true"
          :scroll-into-view="detailScrollIntoView"
          :scroll-with-animation="true"
        >
          <view class="text-body-3b color-text-950">
            {{ $t('marketAnalysisDialog.h24OverviewTitle') }}
          </view>
          <H24SummaryOverview
            class="mt-16rpx"
            :btc-summary="h24BySymbol.BTC"
            :eth-summary="h24BySymbol.ETH"
            :btc-icon="h24BtcIcon"
            :eth-icon="h24EthIcon"
          />
          <view class="text-body-3b color-text-950 mt-32rpx">
            {{ $t('marketAnalysisDialog.streamDetailTitle') }}
          </view>
          <view class="detail-list">
            <view
              v-for="bucket in bucketList"
              :id="streamBucketSectionDomId(bucket.anchorMs)"
              :key="bucket.anchorMs"
              class="detail-panel"
            >
              <MarketAnalysisDetailCard
                v-if="bucket.btc"
                :key="`btc-${bucket.anchorMs}-${bucket.btc.analysisTime}`"
                :data="bucket.btc"
                :default-expanded="resolveStreamDetailExpanded(bucket.btc)"
                :previous-same-symbol-signal="findPreviousSameSymbolRow(bucket.btc)?.signal ?? null"
                :signal-label="signalLabel"
                symbol="BTC"
              />
              <MarketAnalysisDetailCard
                v-if="bucket.eth"
                :key="`eth-${bucket.anchorMs}-${bucket.eth.analysisTime}`"
                :data="bucket.eth"
                :default-expanded="resolveStreamDetailExpanded(bucket.eth)"
                :previous-same-symbol-signal="findPreviousSameSymbolRow(bucket.eth)?.signal ?? null"
                :signal-label="signalLabel"
                symbol="ETH"
              />
            </view>

            <view v-if="!timelineBuckets.length && connectionStatus === 'OPEN'" class="waiting-panel">
              <text class="empty-text">
                {{ $t('marketAnalysisDialog.waitingFirstPush') }}
              </text>
            </view>
          </view>
        </scroll-view>
      </template>
    </template>
  </view>
</template>

<style scoped lang="less">
@import '@valulu/style/mixins.uni.less';

.market-analysis {
  //height: 100%;
  position: fixed;
  top: calc(128rpx + var(--status-bar-height));
  right: 0;
  bottom: 0;
  left: 0;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  padding: 0 32rpx 32rpx;
  background: var(--v-bg-000);
}

.market-analysis-guest-inner {
  box-sizing: border-box;
  min-height: 0;
}

.landing-pad-tabbar {
  padding-bottom: calc(24rpx + var(--tabbar-height, 120rpx));
}

.guest-image {
  display: block;
  flex-shrink: 0;
}

.summary-panel {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 24rpx;
  padding: 24rpx 0;
  border-bottom: 1px solid var(--v-border-100);
}

.summary-subtitle {
  .text-caption-2();
  color: var(--v-text-600);
}

.dedupe-toggle {
  flex-shrink: 0;
  display: flex;
  align-items: center;
  gap: 12rpx;
}

.dedupe-label {
  .text-caption-2();
  color: var(--v-text-600);
}

.loading-panel,
.empty-panel,
.waiting-panel {
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 24rpx;
}

.loading-card {
  width: 480rpx;
  padding: 24rpx;
  border: 1px solid var(--v-border-100);
}

.loading-text,
.empty-text,
.status-text,
.footer-text {
  .text-caption-1();
  color: var(--v-text-500);
  text-align: center;
}

.status-banner {
  padding: 16rpx 0;
  border-bottom: 1px solid var(--v-border-100);
}

.upgrade-tip {
  padding: 16rpx;
  background: var(--v-bg-brand-1-light);
  text-align: center;
}

.timeline {
  flex-shrink: 0;
  margin-top: 16rpx;
}

.timeline-list {
  width: max-content;
  display: inline-flex;
  gap: 8rpx;
}

.timeline-item {
  width: 240rpx;
  flex: 0 0 240rpx;
  padding: 16rpx;
  background: var(--v-bg-50);
  border: 1px solid var(--v-bg-000);

  //&.active {
  //  border-color: var(--v-border-brand-1);
  //  background: var(--v-bg-brand-1-light);
  //}
}

.timeline-time {
  .text-caption-1b();
  color: var(--v-text-500);
}

.timeline-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12rpx;
  margin-top: 12rpx;
}

.timeline-symbol {
  .text-caption-1b();
  color: var(--v-text-950);
}

.timeline-signal {
  min-width: 0;
  display: flex;
  align-items: center;
  gap: 4rpx;
  white-space: nowrap;
}

.timeline-signal-text,
.timeline-placeholder {
  .text-caption-2b();
  white-space: nowrap;
}

.timeline-placeholder {
  color: var(--v-text-300);
}

.detail-scroll {
  flex: 1;
  min-height: 0;
}

.detail-list {
  display: flex;
  flex-direction: column;
  gap: 16rpx;
  margin-top: 16rpx;
  padding-bottom: calc(24rpx + var(--tabbar-height));
}

.detail-panel {
  display: flex;
  flex-direction: column;
  gap: 16rpx;
}

.footer {
  flex-shrink: 0;
  padding-top: 16rpx;
  border-top: 1px solid var(--v-border-100);
}
</style>
