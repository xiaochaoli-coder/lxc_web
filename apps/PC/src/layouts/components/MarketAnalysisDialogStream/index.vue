<script lang="ts" setup>
import type {
  TokenMarketAnalysisFinalResultBody,
  TokenMarketAnalysisHistoryPageBody,
  TokenMarketAnalysisHistorySaveBody,
  TokenMarketH24Summary
} from '@valulu/api/ai'
import type { TimeBucket } from './streamTypes'
import type { AiMarketDataPayload } from '@/types/aiMarketWs'
import { api_postTokenMarketAnalysisHistoryPage, api_postTokenMarketAnalysisHistorySave } from '@valulu/api/ai'
import { useDocumentVisibility } from '@vueuse/core'
import dayjs from 'dayjs'
import { MessagePlugin } from 'tdesign-vue-next'
import SvgIcon from '@/components/SvgIcon'
import { FadeTransition } from '@/components/Transition'
import { useAiMarketWebSocket } from '@/hooks/useAiMarketWebSocket'
import {
  FLOATING_DIALOG_LAYER_KEYS,
  getFloatingDialogDefaultAnchor,
  notifyFloatingDialogClosed,
  resolveFloatingOpenPosition,
  useFloatingDialogLayer
} from '@/hooks/useFloatingDialogLayer'
import AIChatDialogResizeHandles from '@/layouts/components/AIChatDialog/AIChatDialogResizeHandles.vue'
import { useDialogLayout } from '@/layouts/components/AIChatDialog/useDialogLayout'
import { useAppStore } from '@/stores/app'
import { useUserStore } from '@/stores/user'
import { $t, checkLogin } from '@/utils'
import { normalizeTokenMarketAnalysisRecord, parseAnalysisTimeMs } from '@/utils/tokenMarketAnalysisHistory'
import { getTokenMarketSignalPresentation } from '@/utils/tokenMarketSignalPresentation'
import IntradaySignalsPanel from './IntradaySignalsPanel.vue'
import { normalizeMarketAnalysisStreamSignalFromApi } from './marketAnalysisStreamSignal'
import {
  computeH24SummaryFromRows,
  extractH24BySymbolFromPageLists,
  isValidH24Summary
} from './tokenMarketH24Summary'

type MarketAnalysisTab = 'intraday' | 'backtrack'

const emit = defineEmits<{ load: [] }>()

const appStore = useAppStore()
const userStore = useUserStore()
const router = useRouter()

const loggedIn = computed(() => !!userStore.userInfo?.id)

const {
  dialogStyle,
  pos,
  size,
  isDragging,
  isResizing,
  bindDialogRoot,
  onHeaderMousedown,
  onResizeMousedown
} = useDialogLayout()

const { activate: activateFloatingLayer, zIndex: floatingZIndex } = useFloatingDialogLayer(
  FLOATING_DIALOG_LAYER_KEYS.MARKET_ANALYSIS
)

const {
  connectionStatus,
  open: openWs,
  close: closeWs,
  subscribeAll,
  unsubscribeChannel,
  clearLatest,
  lastData
} = useAiMarketWebSocket()

const mergedDialogStyle = computed(() => ({
  ...dialogStyle.value,
  zIndex: floatingZIndex.value
}))

const collapseDupSignalTooltipZIndex = computed(() => floatingZIndex.value + 20)

const visible = ref(false)
const historyLoading = ref(false)
// const activeTab = ref<MarketAnalysisTab>('intraday')

// const tabOptions = computed(() => [
//   { value: 'intraday' as const, label: $t('marketAnalysisDialog.tabIntradaySignals') },
//   { value: 'backtrack' as const, label: $t('marketAnalysisDialog.tabSignalBacktrack') }
// ])

const STREAM_HISTORY_PAGE_SIZE = 12
const STREAM_HISTORY_VS_TOKEN_IDS = [1, 1027] as const

const NEW_MESSAGE_STICKY_TOP_PX = 80
const mockSaving = ref<'BTC' | 'ETH' | null>(null)

const BUCKET_WINDOW_MS = 5 * 60 * 1000
const TIMELINE_MAX = 24

const bucketByStartMs = shallowRef<Map<number, TimeBucket>>(new Map())
const h24BySymbol = shallowRef<Partial<Record<'BTC' | 'ETH', TokenMarketH24Summary>>>({})

const intradayPanelRef = useTemplateRef<InstanceType<typeof IntradaySignalsPanel>>('intradayPanel')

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

function withNormalizedStreamSignal(row: AiMarketDataPayload): AiMarketDataPayload {
  return {
    ...row,
    signal: normalizeMarketAnalysisStreamSignalFromApi(row.signal) as AiMarketDataPayload['signal']
  }
}

function upsertIntoBucket(row: AiMarketDataPayload) {
  const normalizedRow = withNormalizedStreamSignal(row)
  const rowMs = rowAnalysisTimeMs(normalizedRow)
  if (rowMs === null)
    return

  const startMs = resolveBucketStartMs(normalizedRow)
  if (startMs === null)
    return

  const next = new Map(bucketByStartMs.value)

  const candidates = [...next.values()]
    .filter(b => Math.abs(rowMs - b.anchorMs) < BUCKET_WINDOW_MS)
    .sort((a, b) => b.anchorMs - a.anchorMs)

  const isBtc = normalizedRow.symbol === 'BTC'
  const isEth = normalizedRow.symbol === 'ETH'
  const canFill = (b: TimeBucket) => (isBtc && !b.btc) || (isEth && !b.eth)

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
    bucket.btc = normalizedRow
  else if (isEth)
    bucket.eth = normalizedRow

  bucketByStartMs.value = next
  applyH24FromRow(normalizedRow)
}

function resetBuckets() {
  bucketByStartMs.value = new Map()
  h24BySymbol.value = {}
}

const timelineBuckets = computed(() => bucketList.value.slice(0, TIMELINE_MAX))

watch(visible, value => {
  if (value)
    activateFloatingLayer()
})

function formatPrice(value: number | string) {
  return $b(value).toPrice()
}

function formatSignedRate(value: number | string) {
  const rate = $b(value).times(100)
  const sign = rate.comparedTo(0) > 0 ? '+' : ''
  return `${sign}${rate.toFixed(2)}%`
}

function signalTheme(signal: string) {
  const normalized = normalizeMarketAnalysisStreamSignalFromApi(signal)
  if (normalized === 'LONG')
    return 'success'
  if (normalized === 'SHORT')
    return 'danger'
  return 'default'
}

function signalLabel(signal: string) {
  return getTokenMarketSignalPresentation(signal, {
    success: appStore.semanticColor.state.success['500'],
    error: appStore.semanticColor.state.error['500'],
    warning: appStore.semanticColor.state.warning['500']
  })
}

const showInitialLoading = computed(() => {
  if (bucketList.value.length)
    return false
  if (historyLoading.value)
    return true
  if (connectionStatus.value === 'CONNECTING')
    return true
  return false
})

const showDisconnectedEmpty = computed(() => {
  if (!visible.value || connectionStatus.value !== 'CLOSED')
    return false
  if (showInitialLoading.value)
    return false
  return !bucketList.value.length
})

const showDisconnectedBanner = computed(() => {
  if (!visible.value || connectionStatus.value !== 'CLOSED')
    return false
  if (showInitialLoading.value)
    return false
  return bucketList.value.length > 0
})

watch(lastData, async value => {
  if (!value)
    return
  const scrollTopBefore = intradayPanelRef.value?.getActiveStreamScrollTop() ?? 0
  upsertIntoBucket(value)
  refreshH24BySymbol()
  await nextTick()
  if (scrollTopBefore >= NEW_MESSAGE_STICKY_TOP_PX)
    return
  intradayPanelRef.value?.scrollStreamRootsToTop('auto')
  requestAnimationFrame(() => intradayPanelRef.value?.schedulePickTimelineFocus())
})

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

async function refreshHistoryFromServer() {
  if (historyLoading.value)
    return
  resetBuckets()
  await loadHistorySnapshot()
}

function ensureMarketAnalysisWsConnected() {
  if (connectionStatus.value !== 'CLOSED')
    closeWs()
  subscribeAll()
  openWs()
}

async function refreshOnTabVisible() {
  ensureMarketAnalysisWsConnected()
  await refreshHistoryFromServer()
}

function randomInt(min: number, max: number) {
  const minInt = Math.ceil(min)
  const maxInt = Math.floor(max)
  return Math.floor(Math.random() * (maxInt - minInt + 1)) + minInt
}

function randomFloat(min: number, max: number, fixed = 2) {
  const value = Math.random() * (max - min) + min
  return Number(value.toFixed(fixed))
}

function buildMockBody(symbol: 'BTC' | 'ETH'): TokenMarketAnalysisHistorySaveBody {
  const now = dayjs()
  const nowText = now.format('YYYY-MM-DD HH:mm:ss')
  const id = Number(`${Date.now()}${randomInt(100, 999)}`)
  const vsTokenId = symbol === 'BTC' ? '1' : '1027'
  const price = symbol === 'BTC' ? randomFloat(62000, 88000, 2) : randomFloat(1800, 5200, 2)
  const supports = [randomFloat(price * 0.985, price * 0.995, 3).toString(), randomFloat(price * 0.97, price * 0.985, 3).toString()]
  const resistances = [randomFloat(price * 1.005, price * 1.015, 3).toString(), randomFloat(price * 1.015, price * 1.03, 3).toString()]

  return {
    id,
    vsTokenId,
    symbol,
    price,
    kline_diff: randomFloat(-2.5, 2.5, 3),
    h12_contract_inflow: randomFloat(-300_000_000, 300_000_000, 2),
    h12_contract_inflow_change: randomFloat(-0.3, 0.3, 4),
    h12_spot_inflow: randomFloat(-80_000_000, 80_000_000, 2),
    h12_spot_inflow_change: randomFloat(-0.3, 0.3, 4),
    h8_contract_inflow: randomFloat(-220_000_000, 220_000_000, 2),
    h1_spot_inflow: randomFloat(-40_000_000, 40_000_000, 2),
    h1_spot_inflow_change: randomFloat(-0.5, 0.5, 4),
    h1_contract_inflow: randomFloat(-160_000_000, 160_000_000, 2),
    h1_contract_inflow_change: randomFloat(-0.5, 0.5, 4),
    signal: 'LONG',
    supports,
    resistances,
    final_result: {
      chinese: '1',
      english: '2',
      vietnamese: '3'
    } as unknown as TokenMarketAnalysisFinalResultBody,
    analysis_time: nowText,
    create_time: nowText
  }
}

async function createMock(symbol: 'BTC' | 'ETH') {
  if (mockSaving.value)
    return
  mockSaving.value = symbol
  try {
    await api_postTokenMarketAnalysisHistorySave(buildMockBody(symbol))
    MessagePlugin.success($t(symbol === 'BTC' ? 'marketAnalysisDialog.mockCreatedBtc' : 'marketAnalysisDialog.mockCreatedEth')).then()
    await loadHistorySnapshot()
  } catch {
    MessagePlugin.error($t(symbol === 'BTC' ? 'marketAnalysisDialog.mockCreateFailedBtc' : 'marketAnalysisDialog.mockCreateFailedEth')).then()
  } finally {
    mockSaving.value = null
  }
}

async function open() {
  if (!checkLogin())
    return
  visible.value = true
  clearLatest()
  subscribeAll()
  await nextTick()
  const nextPos = resolveFloatingOpenPosition(FLOATING_DIALOG_LAYER_KEYS.MARKET_ANALYSIS, {
    width: size.width,
    height: size.height,
    getCenter: () => getFloatingDialogDefaultAnchor(size.width, size.height)
  })
  pos.x = nextPos.x
  pos.y = nextPos.y

  const historyTask = refreshHistoryFromServer()
  openWs()
  await historyTask
}

function close() {
  unsubscribeChannel()
  closeWs()
  visible.value = false
  notifyFloatingDialogClosed(FLOATING_DIALOG_LAYER_KEYS.MARKET_ANALYSIS)
}

function handleToVIP() {
  router.push({ name: 'VIP' })
}

function handleToLogin() {
  router.push({ name: 'Login' })
}

watch(loggedIn, value => {
  if (!value && visible.value)
    close()
})

const documentVisibility = useDocumentVisibility()

watch(documentVisibility, (state, prev) => {
  if (state !== 'visible' || prev === 'visible')
    return
  if (!visible.value)
    return
  void refreshOnTabVisible()
})

function toggleVisible() {
  if (visible.value)
    close()
  else
    void open()
}

onMounted(() => {
  emit('load')
})

defineExpose({ open, close, toggleVisible })
</script>

<template>
  <FadeTransition>
    <div
      v-if="visible"
      :ref="bindDialogRoot"
      :class="{ 'is-dragging': isDragging, 'is-resizing': isResizing }"
      :style="mergedDialogStyle"
      class="market-analysis-stream-dialog"
      @mousedown.capture="activateFloatingLayer"
    >
      <AIChatDialogResizeHandles @resize-mousedown="onResizeMousedown" />

      <div
        class="dialog-header flex items-center justify-between flex-shrink-0 cursor-grab p-x-12px p-y-8px"
        @mousedown="onHeaderMousedown"
      >
        <div class="header-left flex items-center min-w-0 pointer-events-none">
          <div class="header-info flex flex-col gap-4px">
            <div class="text-body-3b color-text-brand-1">
              {{ $t('marketAnalysisDialog.headerTitle') }}
            </div>
            <div class="text-caption-2 color-text-600">
              {{ $t('marketAnalysisDialog.headerSubtitle') }}
            </div>
          </div>
        </div>
        <div class="header-actions flex flex-items-center gap-8px pointer-events-auto">
          <div class="action-btn" @click="close">
            <SvgIcon :color="appStore.semanticColor.icon['950']" icon="Delete1" size="24" />
          </div>
        </div>
      </div>

      <!-- <div class="dialog-tab-bar flex-shrink-0 p-12px">
        <div class="dialog-tab-bar__inner flex gap-4px">
          <button
            v-for="tab in tabOptions"
            :key="tab.value"
            type="button"
            class="dialog-tab-bar__btn flex-1"
            :class="activeTab === tab.value && 'dialog-tab-bar__btn--active'"
            @mousedown.stop
            @click="activeTab = tab.value"
          >
            {{ tab.label }}
          </button>
        </div>
      </div> -->

      <div :style="{ height: 'var(--body-height)' }" class="dialog-body flex flex-col overflow-hidden">
        <div class="dialog-body-inner relative flex flex-col flex-1 min-h-0 min-w-0 overflow-hidden">
          <div class="dialog-main-column flex-1 flex flex-col min-w-0">
            <IntradaySignalsPanel
              ref="intradayPanel"
              :bucket-list="bucketList"
              :timeline-buckets="timelineBuckets"
              :h24-by-symbol="h24BySymbol"
              :h24-btc-icon="h24BtcIcon"
              :h24-eth-icon="h24EthIcon"
              :connection-status="connectionStatus"
              :show-disconnected-banner="showDisconnectedBanner"
              :show-initial-loading="showInitialLoading"
              :show-disconnected-empty="showDisconnectedEmpty"
              :history-loading="historyLoading"
              :signal-label="signalLabel"
              :signal-theme="signalTheme"
              :format-price="formatPrice"
              :format-signed-rate="formatSignedRate"
              :collapse-dup-signal-tooltip-z-index="collapseDupSignalTooltipZIndex"
              @to-login="handleToLogin"
              @to-vip="handleToVIP"
            />
          </div>
          <div class="dialog-footer p-8px flex-shrink-0">
            <div class="text-caption-2 color-text-300 text-center">
              {{ $t('marketAnalysisDialog.disclaimer') }}
            </div>
          </div>
        </div>
      </div>
    </div>
  </FadeTransition>
</template>

<style lang="less" scoped>
@import '@valulu/style/mixins.less';
@import '@/styles/mixin';

.market-analysis-stream-dialog {
  position: fixed;
  background: var(--v-bg-dialog-000);
  border: 1px solid var(--v-border-200);
  box-shadow: var(--td-shadow-1);
  display: flex;
  flex-direction: column;
  overflow: visible;
  border-radius: 0;

  &.is-dragging {
    user-select: none;

    * {
      pointer-events: none;
    }
  }

  &.is-resizing {
    user-select: none;

    * {
      pointer-events: none;
    }
  }
}

.dialog-header {
  background: var(--v-bg-brand-1-light);
  border-bottom: 1px solid var(--v-border-brand-1-light);

  &:active {
    cursor: grabbing;
  }

  .action-btn {
    width: 24px;
    height: 24px;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    border: none;
    padding: 0;
    background: transparent;
    font: inherit;
    color: inherit;
  }
}

.dialog-tab-bar {
  border-bottom: 1px solid var(--v-border-200);

  &__inner {
    padding: 4px;
    background: var(--v-bg-50);
  }

  &__btn {
    padding: 8px 0;
    border: none;
    background: transparent;
    cursor: pointer;
    .text-caption-1b();
    color: var(--v-text-600);
    transition:
      background 0.2s,
      color 0.2s;

    &--active {
      background: var(--v-bg-brand-1);
      color: var(--v-text-000);
    }

    &:hover:not(&--active) {
      color: var(--v-text-700);
    }
  }
}

.dialog-body-inner {
  min-height: 0;
}

.dialog-main-column {
  min-height: 0;
  overflow-x: hidden;
  overflow-y: auto;
  .scrollbar();

  :deep(.intraday-signals-panel),
  :deep(.stream-initial-loading),
  :deep(.stream-disconnected-empty),
  :deep(.content-wrap) {
    flex: none;
    min-height: auto;
    overflow: visible;
  }

  :deep(.signal-backtrack-panel) {
    flex: none;
    min-height: auto;
    overflow: visible;
  }
}

.dialog-footer {
  flex-shrink: 0;
}
</style>
