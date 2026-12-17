<script lang="tsx" setup>
import type { FunctionalComponent } from 'vue'
import { api_coin } from '@valulu/api/account'
import { LocaleType, MessageType } from '@valulu/enums'
import { useStorage } from '@vueuse/core'
import { useWatcher } from 'alova/client'
import dayjs from 'dayjs'
import { useAppStore } from '@/stores/app.ts'
import { useUserStore } from '@/stores/user.ts'
import { $t } from '@/utils'
import { SubDialog } from '@/utils/layoutDialogQueue.ts'
import TemplateParser from '@/utils/templateParser.tsx'

interface Props {
  weight: number
}

const props = withDefaults(defineProps<Props>(), {})

const emit = defineEmits<{
  pass: []
}>()

const visible = ref(false)
const checked = ref(false)

const subDialog = new SubDialog({
  weight: props.weight,
  type: 'pending',
  onOpen: () => {
    visible.value = true
  }
})

const readRiskDialogList = useStorage<Array<any>>('read-risk-dialog', [])
const hideRiskDialogTimestamp = useStorage<number>('hide-risk-dialog', 0)

enum RiskMessageType {
  START_TRACKING,
  END_TRACKING,
  GAINS,
  DECLINE
}

const templateMap = new Map<RiskMessageType, {
  title: {
    [key in LocaleType]: string
  }
  content: {
    [key in LocaleType]: string
  }
}>()

templateMap.set(RiskMessageType.START_TRACKING, {
  title: {
    [LocaleType.ZH_CN]: '{{content.symbol}} 主力异动，异动看涨监控开始追踪',
    [LocaleType.ZH_TW]: '{{content.symbol}} 主力異動，異動看漲監控開始追蹤',
    [LocaleType.EN_US]: '{{content.symbol}} smart money anomaly - bullish watch tracking started',
    [LocaleType.VI_VN]: '{{content.symbol}} biến động dòng tiền lớn - theo dõi cảnh báo tăng đã bắt đầu'
  },
  content: {
    [LocaleType.ZH_CN]: '币种名称：{{content.symbol}}{{br}}追踪类型：{{messageType}}{{br}}推送时间：{{pushDate}}{{br}}推送价格：{{pushPrice}}{{br}}主力资金：{{maxInflow}}',
    [LocaleType.ZH_TW]: '幣種名稱：{{content.symbol}}{{br}}追蹤類型：{{messageType}}{{br}}推送時間：{{pushDate}}{{br}}推送價格：{{pushPrice}}{{br}}主力資金：{{maxInflow}}',
    [LocaleType.EN_US]: 'Symbol: {{content.symbol}}{{br}}Tracking type: {{messageType}}{{br}}Push time: {{pushDate}}{{br}}Push price: {{pushPrice}}{{br}}Smart money flow: {{maxInflow}}',
    [LocaleType.VI_VN]: 'Tên token: {{content.symbol}}{{br}}Loại theo dõi: {{messageType}}{{br}}Thời gian đẩy: {{pushDate}}{{br}}Giá đẩy: {{pushPrice}}{{br}}Dòng tiền chủ đạo: {{maxInflow}}'
  }
})

templateMap.set(RiskMessageType.END_TRACKING, {
  title: {
    [LocaleType.ZH_CN]: '{{content.symbol}} 主力异动，异动看涨监控结束追踪',
    [LocaleType.ZH_TW]: '{{content.symbol}} 主力異動，異動看漲監控結束追蹤',
    [LocaleType.EN_US]: '{{content.symbol}} smart money anomaly - bullish watch tracking ended',
    [LocaleType.VI_VN]: '{{content.symbol}} biến động dòng tiền lớn - theo dõi cảnh báo tăng đã kết thúc'
  },
  content: {
    [LocaleType.ZH_CN]: '币种名称：{{content.symbol}}{{br}}追踪类型：{{messageType}}{{br}}下榜时间：{{pushDate}}{{br}}推送价格：{{pushPrice}}{{br}}主力资金：{{maxInflow}}',
    [LocaleType.ZH_TW]: '幣種名稱：{{content.symbol}}{{br}}追蹤類型：{{messageType}}{{br}}下榜時間：{{pushDate}}{{br}}推送價格：{{pushPrice}}{{br}}主力資金：{{maxInflow}}',
    [LocaleType.EN_US]: 'Symbol: {{content.symbol}}{{br}}Tracking type: {{messageType}}{{br}}Delisted at: {{pushDate}}{{br}}Push price: {{pushPrice}}{{br}}Smart money flow: {{maxInflow}}',
    [LocaleType.VI_VN]: 'Tên token: {{content.symbol}}{{br}}Loại theo dõi: {{messageType}}{{br}}Thời điểm xuống bảng: {{pushDate}}{{br}}Giá đẩy: {{pushPrice}}{{br}}Dòng tiền chủ đạo: {{maxInflow}}'
  }
})

templateMap.set(RiskMessageType.GAINS, {
  title: {
    [LocaleType.ZH_CN]: '{{content.symbol}} 涨幅突破 {{content.extField.gains}}',
    [LocaleType.ZH_TW]: '{{content.symbol}} 漲幅突破 {{content.extField.gains}}',
    [LocaleType.EN_US]: '{{content.symbol}} gain exceeded {{content.extField.gains}}',
    [LocaleType.VI_VN]: '{{content.symbol}} mức tăng vượt ngưỡng {{content.extField.gains}}'
  },
  content: {
    [LocaleType.ZH_CN]: '币种名称：{{content.symbol}}{{br}}追踪类型：{{messageType}}{{br}}上榜时间：{{pushDate}}{{br}}涨幅突破：{{content.extField.gains}}{{br}}当前币价：{{content.price}}{{br}}主力资金：{{maxInflow}}',
    [LocaleType.ZH_TW]: '幣種名稱：{{content.symbol}}{{br}}追蹤類型：{{messageType}}{{br}}上榜時間：{{pushDate}}{{br}}漲幅突破：{{content.extField.gains}}{{br}}當前幣價：{{content.price}}{{br}}主力資金：{{maxInflow}}',
    [LocaleType.EN_US]: 'Symbol: {{content.symbol}}{{br}}Tracking type: {{messageType}}{{br}}Listed at: {{pushDate}}{{br}}Gain exceeded: {{content.extField.gains}}{{br}}Current price: {{content.price}}{{br}}Smart money flow: {{maxInflow}}',
    [LocaleType.VI_VN]: 'Tên token: {{content.symbol}}{{br}}Loại theo dõi: {{messageType}}{{br}}Thời điểm lên bảng: {{pushDate}}{{br}}Mức tăng vượt ngưỡng: {{content.extField.gains}}{{br}}Giá hiện tại: {{content.price}}{{br}}Dòng tiền chủ đạo: {{maxInflow}}'
  }
})

templateMap.set(RiskMessageType.DECLINE, {
  title: {
    [LocaleType.ZH_CN]: '{{content.symbol}} 跌幅突破 {{content.extField.gains}}',
    [LocaleType.ZH_TW]: '{{content.symbol}} 跌幅突破 {{content.extField.gains}}',
    [LocaleType.EN_US]: '{{content.symbol}} decline exceeded {{content.extField.gains}}',
    [LocaleType.VI_VN]: '{{content.symbol}} mức giảm vượt ngưỡng {{content.extField.gains}}'
  },
  content: {
    [LocaleType.ZH_CN]: '币种名称：{{content.symbol}}{{br}}追踪类型：{{messageType}}{{br}}上榜时间：{{pushDate}}{{br}}跌幅突破：{{content.extField.gains}}{{br}}当前币价：{{content.price}}{{br}}主力资金：{{maxInflow}}{{br}}AI 评分：{{score}}',
    [LocaleType.ZH_TW]: '幣種名稱：{{content.symbol}}{{br}}追蹤類型：{{messageType}}{{br}}上榜時間：{{pushDate}}{{br}}跌幅突破：{{content.extField.gains}}{{br}}當前幣價：{{content.price}}{{br}}主力資金：{{maxInflow}}{{br}}AI 評分：{{score}}',
    [LocaleType.EN_US]: 'Symbol: {{content.symbol}}{{br}}Tracking type: {{messageType}}{{br}}Listed at: {{pushDate}}{{br}}Decline exceeded: {{content.extField.gains}}{{br}}Current price: {{content.price}}{{br}}Smart money flow: {{maxInflow}}{{br}}AI score: {{score}}',
    [LocaleType.VI_VN]: 'Tên token: {{content.symbol}}{{br}}Loại theo dõi: {{messageType}}{{br}}Thời điểm lên bảng: {{pushDate}}{{br}}Mức giảm vượt ngưỡng: {{content.extField.gains}}{{br}}Giá hiện tại: {{content.price}}{{br}}Dòng tiền chủ đạo: {{maxInflow}}{{br}}Điểm AI: {{score}}'
  }
})

const longMessageMap = new Map<number, RiskMessageType>()
longMessageMap.set(5, RiskMessageType.START_TRACKING)
longMessageMap.set(6, RiskMessageType.END_TRACKING)
longMessageMap.set(18, RiskMessageType.END_TRACKING)
longMessageMap.set(16, RiskMessageType.GAINS)

const shortMessageMap = new Map<number, RiskMessageType>()
shortMessageMap.set(7, RiskMessageType.START_TRACKING)
shortMessageMap.set(24, RiskMessageType.START_TRACKING)
shortMessageMap.set(8, RiskMessageType.END_TRACKING)
shortMessageMap.set(17, RiskMessageType.DECLINE)

const longInflowAlertMessageMap = new Map<number, RiskMessageType>()
longInflowAlertMessageMap.set(10, RiskMessageType.START_TRACKING)
longInflowAlertMessageMap.set(11, RiskMessageType.START_TRACKING)
longInflowAlertMessageMap.set(12, RiskMessageType.START_TRACKING)
longInflowAlertMessageMap.set(4, RiskMessageType.END_TRACKING)
longInflowAlertMessageMap.set(6, RiskMessageType.GAINS)

const messageTypeMap = new Map<MessageType, Map<number, RiskMessageType>>()
messageTypeMap.set(MessageType.LONG, longMessageMap)
messageTypeMap.set(MessageType.SHORT, shortMessageMap)
messageTypeMap.set(MessageType.LONG_INFLOW_ALERT, longInflowAlertMessageMap)

const RISK_TYPE_ORDER: RiskMessageType[] = [
  RiskMessageType.START_TRACKING,
  RiskMessageType.END_TRACKING,
  RiskMessageType.GAINS,
  RiskMessageType.DECLINE
]

interface RiskDialogBatch {
  type: RiskMessageType
  items: Array<Record<string, any> & { content: Record<string, any> }>
}

function parseRiskItem(raw: Record<string, any>) {
  try {
    const content = typeof raw.content === 'string'
      ? JSON.parse(raw.content)
      : (raw.content ?? {})
    return { ...raw, content } as RiskDialogBatch['items'][number]
  } catch {
    return null
  }
}

function getItemRiskType(item: RiskDialogBatch['items'][number]): RiskMessageType | null {
  const messageMap = messageTypeMap.get(item.messageType)
  if (messageMap === void 0) return null
  const riskType = messageMap.get(item.specificType)
  return riskType ?? null
}

function buildRiskBatchesFromUnread(rawList: Record<string, any>[]): RiskDialogBatch[] {
  const byType = new Map<RiskMessageType, RiskDialogBatch['items']>()
  for (const raw of rawList) {
    const item = parseRiskItem(raw)
    if (!item) continue
    const riskType = getItemRiskType(item)
    if (riskType === null) continue
    const group = byType.get(riskType) ?? []
    group.push(item)
    byType.set(riskType, group)
  }
  const batches: RiskDialogBatch[] = []
  for (const type of RISK_TYPE_ORDER) {
    const items = byType.get(type)
    if (items?.length) batches.push({ type, items })
  }
  return batches
}

const riskBatches = ref<RiskDialogBatch[]>([])
/** 当前展示的批次下标（按类型合并后的队列） */
const currentBatchIndex = ref(0)
let nextOpenTimer: ReturnType<typeof setTimeout> | null = null

const currentBatch = computed(() => {
  const batches = riskBatches.value
  const index = currentBatchIndex.value
  if (!batches.length || index < 0 || index >= batches.length) return null
  return batches[index]
})

watch(
  () => riskBatches.value.length,
  (length, prevLength) => {
    if ((prevLength ?? 0) === 0 && length > 0) {
      currentBatchIndex.value = 0
      open()
    }
  }
)

const userStore = useUserStore()

const { send } = useWatcher(() => api_coin({}), [() => userStore.isLogin], {
  immediate: true,
  middleware: async (context, next) => {
    if (!userStore.isLogin) return subDialog.setSkip()
    const until = hideRiskDialogTimestamp.value
    if (Date.now() > until) {
      hideRiskDialogTimestamp.value = 0
    } else {
      subDialog.setSkip()
      return
    }
    return await next()
  }
}).onSuccess(res => {
  const list = res.data || []
  const unReadList = list.filter(v => !readRiskDialogList.value.includes(v.uniqueId))
  riskBatches.value = buildRiskBatchesFromUnread(unReadList)
  if (!riskBatches.value.length) {
    if (nextOpenTimer) {
      clearTimeout(nextOpenTimer)
      nextOpenTimer = null
    }
    visible.value = false
    subDialog.setSkip()
  }
  setTimeout(send, 20 * 1000)
}).onError(() => {
  subDialog.setSkip()
})

function open() {
  const batch = currentBatch.value
  if (!batch?.items.length) {
    visible.value = false
    subDialog.setSkip()
    subDialog.done()
    currentBatchIndex.value = 0
    riskBatches.value = []
    return
  }
  subDialog.setOpen()
  checked.value = false
}

function close() {
  visible.value = false

  const batch = currentBatch.value
  if (batch?.items.length) {
    for (const row of batch.items) {
      readRiskDialogList.value.push(row.uniqueId)
    }
  }

  if (!riskBatches.value.length) {
    return
  }

  currentBatchIndex.value += 1

  if (currentBatchIndex.value < riskBatches.value.length) {
    if (nextOpenTimer) clearTimeout(nextOpenTimer)
    nextOpenTimer = setTimeout(() => {
      nextOpenTimer = null
      open()
    }, 500)
    return
  }

  visible.value = false
  subDialog.done()
  currentBatchIndex.value = 0
  riskBatches.value = []
}

const appStore = useAppStore()

function getTrackingSymbolLabel(items: RiskDialogBatch['items']): string {
  const upperSet = new Set<string>()
  for (const row of items) {
    const symbol = String(row.content?.symbol ?? '').trim().toUpperCase()
    if (symbol) upperSet.add(symbol)
  }
  const hasBtc = upperSet.has('BTC')
  const hasEth = upperSet.has('ETH')
  if (hasBtc && hasEth) return 'BTC/ETH'
  if (hasBtc) return 'BTC'
  if (hasEth) return 'ETH'
  const rest = [...upperSet].sort()
  return rest.join('/')
}

interface BatchHeaderTitleSegment {
  text: string
  highlight: boolean
}

function segmentsWithHighlight(full: string, keyword: string): BatchHeaderTitleSegment[] {
  if (!keyword || !full.includes(keyword)) {
    return [{ text: full, highlight: false }]
  }
  const startIndex = full.indexOf(keyword)
  const segments: BatchHeaderTitleSegment[] = []
  if (startIndex > 0) segments.push({ text: full.slice(0, startIndex), highlight: false })
  segments.push({ text: keyword, highlight: true })
  const after = full.slice(startIndex + keyword.length)
  if (after) segments.push({ text: after, highlight: false })
  return segments
}

const batchHeaderTitleSegments = computed((): BatchHeaderTitleSegment[] => {
  const batch = currentBatch.value
  if (!batch?.items.length) return []
  const { items, type } = batch
  const count = items.length
  const label = getTrackingSymbolLabel(items) || String(items[0].content?.symbol ?? '').trim() || '—'
  const locale = appStore.locale

  let title = ''
  let highlightKeyword = ''

  switch (type) {
    case RiskMessageType.START_TRACKING:
      switch (locale) {
        case LocaleType.ZH_CN:
          title = `${label} 异动上榜，建议关注`
          highlightKeyword = '异动上榜'
          break
        case LocaleType.ZH_TW:
          title = `${label} 異動上榜，建議關注`
          highlightKeyword = '異動上榜'
          break
        case LocaleType.EN_US:
          title = `${label} anomaly listed — consider watching`
          highlightKeyword = 'anomaly listed'
          break
        case LocaleType.VI_VN:
          title = `${label} lên bảng biến động — nên theo dõi`
          highlightKeyword = 'lên bảng biến động'
          break
        default:
          title = `${label} anomaly listed — consider watching`
          highlightKeyword = 'anomaly listed'
      }
      break
    case RiskMessageType.END_TRACKING:
      switch (locale) {
        case LocaleType.ZH_CN:
          title = `${label} 异动下榜，建议关注`
          highlightKeyword = '异动下榜'
          break
        case LocaleType.ZH_TW:
          title = `${label} 異動下榜，建議關注`
          highlightKeyword = '異動下榜'
          break
        case LocaleType.EN_US:
          title = `${label} anomaly delisted — consider watching`
          highlightKeyword = 'anomaly delisted'
          break
        case LocaleType.VI_VN:
          title = `${label} xuống bảng biến động — nên theo dõi`
          highlightKeyword = 'xuống bảng biến động'
          break
        default:
          title = `${label} anomaly delisted — consider watching`
          highlightKeyword = 'anomaly delisted'
      }
      break
    case RiskMessageType.GAINS: {
      const firstItem = items[0]
      const symbolStr = String(firstItem.content?.symbol ?? '').trim() || '—'
      const gainsRaw = firstItem.content?.extField?.gains
      const gainsStr = gainsRaw !== undefined && gainsRaw !== null ? `${Number(gainsRaw).toFixed(2)}%` : '--'

      if (count === 1) {
        switch (locale) {
          case LocaleType.ZH_CN:
            title = `${symbolStr} 追踪涨幅突破 ${gainsStr} 建议关注`
            highlightKeyword = '涨幅突破'
            break
          case LocaleType.ZH_TW:
            title = `${symbolStr} 追蹤漲幅突破 ${gainsStr} 建議關注`
            highlightKeyword = '漲幅突破'
            break
          case LocaleType.EN_US:
            title = `${symbolStr} tracking: gain exceeded ${gainsStr}. Consider watching.`
            highlightKeyword = 'gain exceeded'
            break
          case LocaleType.VI_VN:
            title = `${symbolStr} theo dõi — mức tăng vượt ngưỡng ${gainsStr}, nên theo dõi`
            highlightKeyword = 'mức tăng vượt ngưỡng'
            break
          default:
            title = `${symbolStr} tracking: gain exceeded ${gainsStr}. Consider watching.`
            highlightKeyword = 'gain exceeded'
        }
        break
      }

      switch (locale) {
        case LocaleType.ZH_CN:
          title = `多币种涨幅异动 | 共${count}个币种突破涨幅阈值`
          highlightKeyword = '涨幅异动'
          break
        case LocaleType.ZH_TW:
          title = `多幣種漲幅異動 | 共${count}個幣種突破漲幅閾值`
          highlightKeyword = '漲幅異動'
          break
        case LocaleType.EN_US:
          title = `Multi-symbol gain move | ${count} symbols exceeded gain threshold`
          highlightKeyword = 'gain move'
          break
        case LocaleType.VI_VN:
          title = `Biến động tăng đa coin | ${count} coin vượt ngưỡng tăng`
          highlightKeyword = 'tăng đa coin'
          break
        default:
          title = `Multi-symbol gain move | ${count} symbols exceeded gain threshold`
          highlightKeyword = 'gain move'
      }
      break
    }
    case RiskMessageType.DECLINE: {
      const firstItem = items[0]
      const symbolStr = String(firstItem.content?.symbol ?? '').trim() || '—'
      const gainsRaw = firstItem.content?.extField?.gains
      const gainsStr = gainsRaw !== undefined && gainsRaw !== null ? `${Number(gainsRaw).toFixed(2)}%` : '--'

      if (count === 1) {
        switch (locale) {
          case LocaleType.ZH_CN:
            title = `${symbolStr} 追踪跌幅突破 ${gainsStr} 建议关注`
            highlightKeyword = '跌幅突破'
            break
          case LocaleType.ZH_TW:
            title = `${symbolStr} 追蹤跌幅突破 ${gainsStr} 建議關注`
            highlightKeyword = '跌幅突破'
            break
          case LocaleType.EN_US:
            title = `${symbolStr} tracking: decline exceeded ${gainsStr}. Consider watching.`
            highlightKeyword = 'decline exceeded'
            break
          case LocaleType.VI_VN:
            title = `${symbolStr} theo dõi — mức giảm vượt ngưỡng ${gainsStr}, nên theo dõi`
            highlightKeyword = 'mức giảm vượt ngưỡng'
            break
          default:
            title = `${symbolStr} tracking: decline exceeded ${gainsStr}. Consider watching.`
            highlightKeyword = 'decline exceeded'
        }
        break
      }

      switch (locale) {
        case LocaleType.ZH_CN:
          title = `多币种跌幅异动 | 共${count}个币种突破跌幅阈值`
          highlightKeyword = '跌幅异动'
          break
        case LocaleType.ZH_TW:
          title = `多幣種跌幅異動 | 共${count}個幣種突破跌幅閾值`
          highlightKeyword = '跌幅異動'
          break
        case LocaleType.EN_US:
          title = `Multi-symbol decline move | ${count} symbols exceeded decline threshold`
          highlightKeyword = 'decline move'
          break
        case LocaleType.VI_VN:
          title = `Biến động giảm đa coin | ${count} coin vượt ngưỡng giảm`
          highlightKeyword = 'giảm đa coin'
          break
        default:
          title = `Multi-symbol decline move | ${count} symbols exceeded decline threshold`
          highlightKeyword = 'decline move'
      }
      break
    }
    default:
      return []
  }

  return segmentsWithHighlight(title, highlightKeyword)
})

const batchTitleCountSuffix = computed(() => {
  const batch = currentBatch.value
  const count = batch?.items.length ?? 0
  if (count <= 1) return ''
  if (batch?.type === RiskMessageType.GAINS || batch?.type === RiskMessageType.DECLINE) return ''
  switch (appStore.locale) {
    case LocaleType.ZH_CN:
      return `（共 ${count} 条）`
    case LocaleType.ZH_TW:
      return `（共 ${count} 條）`
    case LocaleType.EN_US:
      return ` (${count} items)`
    case LocaleType.VI_VN:
      return ` (${count} mục)`
    default:
      return ` (${count})`
  }
})

const Message: FunctionalComponent<{ type: 'title' | 'content', item: RiskDialogBatch['items'][number] }> = ({ type, item }) => {
  if (!item) return ''
  const messageMap = messageTypeMap.get(item.messageType)
  if (messageMap === void 0) return `messageType: ${item.messageType}, specificType: ${item.specificType}`
  const message = messageMap.get(item.specificType)
  if (message === void 0) return `messageType: ${item.messageType}, specificType: ${item.specificType}`
  const template = templateMap.get(message)
  if (template === void 0) return `messageType: ${item.messageType}`
  const templateParser = new TemplateParser(template[type][appStore.locale])
  templateParser.setStrategy('content.symbol', () => item.content.symbol)
  templateParser.setStrategy('messageType', () => {
    switch (item.messageType) {
      case MessageType.LONG:
        return $t('route.Long')
      case MessageType.SHORT:
        return $t('route.Short')
      case MessageType.LONG_INFLOW_ALERT:
        return $t('route.LongInflowAlert')
      default:
        return '{{messageType}}'
    }
  })
  templateParser.setStrategy('pushDate', () => dayjs(new Date(item.pushDate)).format('YYYY-MM-DD HH:mm'))
  templateParser.setStrategy('pushPrice', () => `$${$b(item.pushPrice).toPrice()}`)
  templateParser.setStrategy('content.price', () => `$${$b(item.content.price).toPrice()}`)
  templateParser.setStrategy('content.extField.gains', () => `${Number(item.content.extField.gains).toFixed(2)}%`)
  templateParser.setStrategy('br', () => <br />)
  templateParser.setStrategy('maxInflow', () => `$${$b(item.maxInflow).toFormatKMB()}`)
  templateParser.setStrategy('score', () => item.score)
  return templateParser.parser()
}

const confirmLoading = ref(false)

async function handleConfirm() {
  try {
    if (!checked.value) return close()
    confirmLoading.value = true
    hideRiskDialogTimestamp.value = dayjs().add(7, 'day').valueOf()
    riskBatches.value = []
    close()
    subDialog.done()
  } catch (err) {
    console.error(err)
  } finally {
    confirmLoading.value = false
  }
}
</script>

<template>
  <t-dialog
    v-model:visible="visible"
    destroy-on-close
    width="440"
    @close="close"
  >
    <template #header>
      <div v-if="batchHeaderTitleSegments.length" class="flex flex-wrap items-center gap-4px">
        <span class="shrink-0">
          <template v-for="(segment, segmentIndex) in batchHeaderTitleSegments" :key="segmentIndex">
            <span v-if="segment.highlight" class="color-text-brand-1">{{ segment.text }}</span>
            <template v-else>{{ segment.text }}</template>
          </template>
        </span>
        <span v-if="batchTitleCountSuffix" class="text-caption-1 color-text-500 shrink-0">{{ batchTitleCountSuffix }}</span>
      </div>
    </template>
    <template #default>
      <div class="max-h-280px overflow-y-auto pr-4px flex flex-col gap-12px">
        <Message
          v-for="row in currentBatch?.items ?? []"
          :key="row.uniqueId"
          class="text-caption-1 color-text-500 shrink-0"
          type="content"
          :item="row"
        />
      </div>
    </template>
    <template #footer>
      <div class="flex flex-items-center flex-justify-between">
        <t-checkbox v-model:checked="checked">
          <span class="text-caption-1 color-text-500">{{ $t('layout.noPopupIn7Days') }}</span>
        </t-checkbox>
        <t-button :loading="confirmLoading" theme="primary" @click="handleConfirm">
          {{ $t('common.confirm') }}
        </t-button>
      </div>
    </template>
  </t-dialog>
</template>

<style lang="less" scoped>
@import '@/styles/mixin.less';

.message {
  margin-top: 8px;
  background: var(--v-bg-50);
  padding: 8px;

  &:first-child {
    margin-top: 0;
  }
}
</style>
