<script setup lang="tsx">
import type { FuturesTokenPositionItem, TradeApiOverviewPageResult, TradeApiSecurityStatus } from '@valulu/api/tradeApi'
import type { SelectProps } from 'tdesign-vue-next'
import type { CompactColumnKey } from './contractPositionCompactColumns'
import type { ContractPositionViewMode } from './contractPositionViewMode'
import type { Column } from '@/components/Table'
import { api_getFuturesPositionsByToken, api_getTradeApiList, api_getTradeApiSecurityStatus } from '@valulu/api/tradeApi'
import { useLocalStorage } from '@vueuse/core'
import { useRequest } from 'alova/client'
import { SkeletonText } from '@/components/Skeleton'
import Table from '@/components/Table'
import { useAppStore } from '@/stores/app'
import { useTradeOrderWsStore } from '@/stores/tradeOrderWs'
import { useUserStore } from '@/stores/user.ts'
import { TRADE_DIALOG_EXCHANGE } from '../../components/TradeDialog/config'
import TradePasswordVerifyDialog from '../../components/TradeDialog/TradePasswordVerifyDialog.vue'
import ContractPositionCard from './ContractPositionCard.vue'
import {
  CONTRACT_POSITION_COMPACT_COLUMNS_STORAGE_KEY,
  DEFAULT_CONTRACT_POSITION_COMPACT_COLUMN_KEYS,
  parseCompactColumnKeys,
  resolveCompactColumnKeys
} from './contractPositionCompactColumns'
import {
  formatPositionSizeAmount,
  formatPositionSizeApproxValue,
  formatPrice,
  formatRoi,
  formatSignedPnlUsdt,
  formatUsdtAmount,
  getPnlClassName,
  getPnlTone
} from './contractPositionDisplayRules'
import ContractPositionLayoutDialog from './ContractPositionLayoutDialog.vue'
import {
  CONTRACT_POSITION_VIEW_MODE_STORAGE_KEY,
  resolveContractPositionViewMode
} from './contractPositionViewMode'
import {
  normalizeTradeCredentialFilterOptions,
  resolveTradeCredentialFilterSelection
} from './tradeCredentialFilterOptions'

interface Props {
  vsTokenId?: number | string
  credentialId?: string
  /** 为 false 时不请求并展示空状态（如顶部筛选为现货） */
  enabled?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  enabled: true
})

const emit = defineEmits<{
  loaded: [payload: { total: number, updatedAt: number }]
}>()

const userStore = useUserStore()
const appStore = useAppStore()
const tradeOrderWsStore = useTradeOrderWsStore()
const credentialList = ref<TradeApiOverviewPageResult[]>([])
const positions = ref<FuturesTokenPositionItem[]>([])
const positionsRefreshVersion = ref(0)
const compactPositions = computed(() => positions.value.map(position => ({
  ...position,
  positionKey: `${position.symbol}-${position.holdSide}`
})))
const viewMode = useLocalStorage<ContractPositionViewMode>(
  CONTRACT_POSITION_VIEW_MODE_STORAGE_KEY,
  'compact',
  {
    serializer: {
      read: value => resolveContractPositionViewMode(value),
      write: value => resolveContractPositionViewMode(value)
    }
  }
)
const compactColumnKeys = useLocalStorage<CompactColumnKey[]>(
  CONTRACT_POSITION_COMPACT_COLUMNS_STORAGE_KEY,
  [...DEFAULT_CONTRACT_POSITION_COMPACT_COLUMN_KEYS],
  {
    serializer: {
      read: value => parseCompactColumnKeys(value),
      write: value => JSON.stringify(resolveCompactColumnKeys(value))
    }
  }
)
const layoutDialogRef = useTemplateRef<InstanceType<typeof ContractPositionLayoutDialog>>('layoutDialog')
const securityInfo = ref<TradeApiSecurityStatus>({
  set: false,
  status: null
})
const tradePasswordVerifyDialogRef = useTemplateRef<InstanceType<typeof TradePasswordVerifyDialog>>('tradePasswordVerifyDialog')

const viewModeOptions = computed(() => [
  { label: $t('token.contractPositionViewDetail'), value: 'detail' as const },
  { label: $t('token.contractPositionViewCompact'), value: 'compact' as const }
])

const queryParams = reactive({
  credentialId: props.credentialId ?? ''
})

const isCredentialExternal = computed(() => props.credentialId !== undefined)
const hasVsTokenIdFilter = computed(() => props.vsTokenId != null && props.vsTokenId !== '')

const credentialOptions = computed<SelectProps['options']>(() =>
  normalizeTradeCredentialFilterOptions(credentialList.value, {
    includeOther: false
  })
)

const canFetch = computed(() =>
  props.enabled
  && userStore.isLogin
  && !!queryParams.credentialId
)

const loading = ref(false)

watch(
  () => props.credentialId,
  credentialId => {
    if (credentialId === undefined)
      return
    queryParams.credentialId = credentialId
  }
)

function buildPositionParams() {
  return {
    credentialId: Number(queryParams.credentialId),
    vsTokenId: hasVsTokenIdFilter.value ? props.vsTokenId : void 0
  }
}

const { send: fetchPositions } = useRequest(
  () => api_getFuturesPositionsByToken(buildPositionParams()),
  { immediate: false }
).onSuccess(({ data }) => {
  positions.value = Array.isArray(data) ? data : []
  positionsRefreshVersion.value += 1
  emit('loaded', { total: positions.value.length, updatedAt: Date.now() })
}).onError(error => {
  console.error(error)
  positions.value = []
  positionsRefreshVersion.value += 1
  emit('loaded', { total: 0, updatedAt: Date.now() })
})

async function reload(showLoading = false) {
  if (!canFetch.value) {
    positions.value = []
    positionsRefreshVersion.value = 0
    emit('loaded', { total: 0, updatedAt: Date.now() })
    return
  }

  if (showLoading)
    loading.value = true

  try {
    await fetchPositions()
  } finally {
    if (showLoading)
      loading.value = false
  }
}

const { send: fetchCredentialList } = useRequest(
  () => api_getTradeApiList({ exchange: TRADE_DIALOG_EXCHANGE }),
  { immediate: false }
).onSuccess(({ data }) => {
  credentialList.value = data.list ?? []
  if (isCredentialExternal.value)
    return

  queryParams.credentialId = resolveTradeCredentialFilterSelection(
    credentialList.value,
    queryParams.credentialId,
    { includeOther: false }
  )
})

const { send: fetchSecurityStatus } = useRequest(
  () => api_getTradeApiSecurityStatus(),
  { immediate: false }
).onSuccess(({ data }) => {
  securityInfo.value = data
})

async function getTradePasswordToken() {
  if (!securityInfo.value.set)
    return ''

  return await tradePasswordVerifyDialogRef.value?.open() ?? ''
}

function handleQuickCloseSuccess() {
  tradeOrderWsStore.notifyOrderListRefresh()
}

function resolveCompactDirectionClass(position: FuturesTokenPositionItem) {
  return position.holdSide === 'long'
    ? 'color-state-success-500'
    : position.holdSide === 'short'
      ? 'color-state-error-500'
      : 'color-text-950'
}

function resolveCompactDirectionLabel(position: FuturesTokenPositionItem) {
  if (position.holdSide === 'long')
    return $t('user.tradeApiFuturesHoldLong')
  if (position.holdSide === 'short')
    return $t('user.tradeApiFuturesHoldShort')
  return '--'
}

function resolveCompactMarginModeLabel(position: FuturesTokenPositionItem) {
  if (position.marginMode === 'crossed')
    return $t('user.tradeDialogMarginCross')
  if (position.marginMode === 'isolated')
    return $t('user.tradeDialogMarginIsolated')
  return '--'
}

function resolveCompactMetaLabel(position: FuturesTokenPositionItem) {
  const directionLabel = resolveCompactDirectionLabel(position)
  const marginModeLabel = resolveCompactMarginModeLabel(position)
  const leverageLabel = position.leverage > 0 ? `${position.leverage}x` : '--'

  if (directionLabel === '--' || marginModeLabel === '--' || leverageLabel === '--')
    return '--'

  return `${directionLabel}·${leverageLabel}·${marginModeLabel}`
}

function resolveCompactDisplaySymbol(position: FuturesTokenPositionItem) {
  return position.symbol.replace(/USDT$/, '')
}

function renderCompactAction(
  position: FuturesTokenPositionItem,
  compactAction: 'flashClose' | 'reverse' | 'takeProfitStopLoss' | 'close'
) {
  return (
    <ContractPositionCard
      key={`${position.symbol}-${position.holdSide}-${compactAction}`}
      position={position}
      credentialId={queryParams.credentialId}
      refreshVersion={positionsRefreshVersion.value}
      autoRefresh
      viewMode="compact"
      compactAction={compactAction}
      vsTokenId={props.vsTokenId}
      requiresTradePassword={securityInfo.value.set}
      getTradePasswordToken={getTradePasswordToken}
      onSuccess={handleQuickCloseSuccess}
      onRefresh={handleQuickCloseSuccess}
    />
  )
}

function isLowRiskNoLiquidationPrice(value: string | null | undefined) {
  if (!value)
    return false

  const valueBn = $b(value)
  return !valueBn.isNaN() && valueBn.lt(0)
}

const allCompactColumns = computed<Column[]>(() => [
  {
    title: $t('token.contractPositionContract'),
    dataIndex: 'symbol',
    slot: 'contract',
    minWidth: 128
  },
  {
    title: $t('token.contractPositionSize'),
    dataIndex: 'total',
    slot: 'size',
    align: 'right',
    minWidth: 128
  },
  {
    title: $t('token.contractPositionAvgMarkPrice'),
    dataIndex: 'averageOpenPrice',
    slot: 'avgMarkPrice',
    align: 'right',
    minWidth: 112
  },
  {
    title: $t('token.contractPositionLiquidationPrice'),
    dataIndex: 'liquidationPrice',
    align: 'right',
    minWidth: 112,
    render: (position: FuturesTokenPositionItem) => (
      <span class="text-body-3 color-state-warning-500">
        {isLowRiskNoLiquidationPrice(position.liquidationPrice)
          ? '--'
          : formatPrice(position.liquidationPrice)}
      </span>
    )
  },
  {
    title: $t('token.contractPositionMargin'),
    dataIndex: 'margin',
    align: 'right',
    minWidth: 112,
    render: (position: FuturesTokenPositionItem) => (
      <span class="text-body-3 color-text-950">{formatUsdtAmount(position.margin)}</span>
    )
  },
  {
    title: $t('token.contractPositionUnrealizedPnlRoi'),
    dataIndex: 'unrealizedPnl',
    slot: 'unrealizedPnlRoi',
    align: 'right',
    minWidth: 136
  },
  {
    title: $t('token.contractPositionRealizedPnl'),
    dataIndex: 'realizedPnl',
    align: 'right',
    minWidth: 112,
    render: (position: FuturesTokenPositionItem) => (
      <span class={['text-body-3', getPnlClassName(getPnlTone(position.realizedPnl))]}>
        {formatSignedPnlUsdt(position.realizedPnl)}
      </span>
    )
  },
  {
    title: $t('user.tradeApiFlashClose'),
    dataIndex: 'flashClose',
    align: 'center',
    width: 112,
    render: (position: FuturesTokenPositionItem) => renderCompactAction(position, 'flashClose')
  },
  {
    title: $t('user.tradeApiReversePosition'),
    dataIndex: 'reverse',
    align: 'center',
    width: 88,
    render: (position: FuturesTokenPositionItem) => renderCompactAction(position, 'reverse')
  },
  {
    title: $t('user.tradeApiTakeProfitStopLoss'),
    dataIndex: 'takeProfitStopLoss',
    align: 'center',
    width: 112,
    render: (position: FuturesTokenPositionItem) => renderCompactAction(position, 'takeProfitStopLoss')
  },
  {
    title: $t('user.tradeDialogPositionClose'),
    dataIndex: 'close',
    align: 'center',
    width: 160,
    render: (position: FuturesTokenPositionItem) => renderCompactAction(position, 'close')
  }
])

const compactColumns = computed(() => {
  const columnMap = new Map<string, Column>()
  for (const column of allCompactColumns.value) {
    if (typeof column.dataIndex === 'string')
      columnMap.set(column.dataIndex, column)
  }

  return compactColumnKeys.value
    .map(key => columnMap.get(key))
    .filter((column): column is Column => column != null)
    .map((column, index) => {
      if (index === 0) {
        return {
          ...column,
          align: 'left' as const,
          fixed: 'left' as const
        }
      }

      return {
        ...column,
        fixed: undefined
      }
    })
})

const firstCompactColumnKey = computed(() => compactColumnKeys.value[0])

function handleLayoutEdit() {
  layoutDialogRef.value?.open([...compactColumnKeys.value])
}

function handleLayoutChange(keys: CompactColumnKey[]) {
  compactColumnKeys.value = keys
}

watch(() => queryParams.credentialId, () => reload(true))
watch(() => props.vsTokenId, () => reload(true))

watch(canFetch, canFetchValue => {
  if (!canFetchValue) {
    positions.value = []
    positionsRefreshVersion.value = 0
    emit('loaded', { total: 0, updatedAt: Date.now() })
    return
  }

  reload(true)
}, { immediate: true })

watch(
  () => userStore.isLogin,
  isLogin => {
    if (!isLogin) {
      credentialList.value = []
      if (!isCredentialExternal.value)
        queryParams.credentialId = ''
      positions.value = []
      positionsRefreshVersion.value = 0
      securityInfo.value = {
        set: false,
        status: null
      }
      return
    }

    if (!isCredentialExternal.value)
      fetchCredentialList()
    fetchSecurityStatus()
  },
  { immediate: true }
)

let unsubscribeOrderListRefresh: (() => void) | undefined

onMounted(() => {
  unsubscribeOrderListRefresh = tradeOrderWsStore.subscribeOrderListRefresh(() => reload(false))
})

onUnmounted(() => {
  unsubscribeOrderListRefresh?.()
})

defineExpose({
  refresh: reload
})
</script>

<template>
  <div class="contract-position-panel">
    <div v-if="!isCredentialExternal" class="flex items-center gap-12px">
      <t-select
        v-model="queryParams.credentialId"
        class="flex-1"
        :disabled="!credentialOptions?.length"
        :options="credentialOptions"
        :placeholder="$t('user.tradeApiApiPlaceholder')"
      />
    </div>

    <div class="contract-position-panel__toolbar mt-16px flex items-center justify-between gap-12px">
      <div class="contract-position-view-switch" role="tablist">
        <button
          v-for="option in viewModeOptions"
          :key="option.value"
          type="button"
          class="contract-position-view-switch__item text-caption-2"
          :class="viewMode === option.value && 'is-active color-text-950'"
          role="tab"
          :aria-selected="viewMode === option.value"
          @click="viewMode = option.value"
        >
          {{ option.label }}
        </button>
      </div>
      <div
        v-if="viewMode === 'compact'"
        class="contract-position-view-layout-edit cursor-pointer flex items-center"
      >
        <v-svg-icon
          icon="TimeSet3"
          size="28"
          :color="appStore.semanticColor.icon['950']"
          @click="handleLayoutEdit"
        />
      </div>
    </div>

    <div v-if="loading && viewMode === 'detail'" class="mt-16px grid grid-cols-4 gap-x-16px gap-y-16px">
      <div v-for="index in 11" :key="index" class="flex flex-col gap-4px">
        <SkeletonText class="w-72px" font="text-caption-2" />
        <SkeletonText class="w-96px" font="text-body-3" />
      </div>
    </div>

    <Table
      v-if="viewMode === 'compact' && (loading || positions.length)"
      class="mt-16px"
      :data="compactPositions"
      :columns="compactColumns"
      :loading="loading"
      :pagination="false"
      data-key="positionKey"
    >
      <template #body.contract="{ rowData }">
        <div class="contract-position-panel__compact-cell">
          <span class="text-body-3b color-text-950">{{ rowData.symbol || '--' }}</span>
          <span class="text-caption-2" :class="resolveCompactDirectionClass(rowData)">
            {{ resolveCompactMetaLabel(rowData) }}
          </span>
        </div>
      </template>
      <template #body.size="{ rowData }">
        <div
          class="contract-position-panel__compact-cell"
          :class="firstCompactColumnKey !== 'total' && 'text-right'"
        >
          <span class="text-body-3b color-text-950">{{ formatPositionSizeAmount(rowData, resolveCompactDisplaySymbol(rowData)) }}</span>
          <span class="text-caption-2 color-text-500">{{ formatPositionSizeApproxValue(rowData) }}</span>
        </div>
      </template>
      <template #body.avgMarkPrice="{ rowData }">
        <div
          class="contract-position-panel__compact-cell"
          :class="firstCompactColumnKey !== 'averageOpenPrice' && 'text-right'"
        >
          <span class="text-body-3 color-text-950">{{ formatPrice(rowData.averageOpenPrice) }}</span>
          <span class="text-body-3 color-text-950">{{ formatPrice(rowData.markPrice) }}</span>
        </div>
      </template>
      <template #body.unrealizedPnlRoi="{ rowData }">
        <div
          class="contract-position-panel__compact-cell"
          :class="[
            getPnlClassName(getPnlTone(rowData.unrealizedPnl)),
            firstCompactColumnKey !== 'unrealizedPnl' && 'text-right',
          ]"
        >
          <span class="text-body-3">{{ formatSignedPnlUsdt(rowData.unrealizedPnl) }}</span>
          <span v-if="formatRoi(rowData.roi) !== '--'" class="text-body-3">({{ formatRoi(rowData.roi) }})</span>
        </div>
      </template>
    </Table>

    <div v-else-if="positions.length" class="mt-16px flex flex-col gap-16px">
      <ContractPositionCard
        v-for="position in positions"
        :key="`${position.symbol}-${position.holdSide}`"
        :position="position"
        :credential-id="queryParams.credentialId"
        :refresh-version="positionsRefreshVersion"
        :auto-refresh="true"
        view-mode="detail"
        :vs-token-id="props.vsTokenId"
        :requires-trade-password="securityInfo.set"
        :get-trade-password-token="getTradePasswordToken"
        @success="handleQuickCloseSuccess"
        @refresh="handleQuickCloseSuccess"
      />
    </div>

    <div v-else-if="!loading" class="mt-16px py-32px text-center text-body-3 color-text-500">
      {{ $t('token.contractPositionEmpty') }}
    </div>

    <TradePasswordVerifyDialog ref="tradePasswordVerifyDialog" />
    <ContractPositionLayoutDialog ref="layoutDialog" @change="handleLayoutChange" />
  </div>
</template>

<style scoped lang="less">
.contract-position-view-switch {
  display: inline-flex;
  align-items: flex-start;
  gap: 8px;
  padding: 2px;
  background-color: var(--v-bg-150);
}

.contract-position-view-switch__item {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 4px 8px;
  border: 0;
  background: transparent;
  color: var(--v-text-500);
  cursor: pointer;
  white-space: nowrap;

  &.is-active {
    background-color: var(--v-bg-000);
  }
}

.contract-position-panel__compact-cell {
  display: flex;
  flex-direction: column;
  gap: 4px;
  min-width: 0;
}
</style>
