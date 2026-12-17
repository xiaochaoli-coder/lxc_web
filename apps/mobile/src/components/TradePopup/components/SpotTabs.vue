<script setup lang="ts">
import type { TradeMarketSymbolItem } from '@valulu/api/trade'
import type { TradeType } from '@valulu/api/tradeOrder'
import type { TradeListExpose, TradeListLoadedPayload } from './SpotTabs/types'
import { api_getFuturesPositionsByToken } from '@valulu/api/tradeApi'
import { useRequest } from 'alova/client'
import dayjs from 'dayjs'
import SvgIcon from '@/components/SvgIcon'
import { useAppStore } from '@/stores/app'
import { tradeState } from '../tradeState'
import CurrentTable from './SpotTabs/CurrentTable.vue'
import FillsTable from './SpotTabs/FillsTable.vue'
import HistoryPositionTable from './SpotTabs/HistoryPositionTable.vue'
import HistoryTable from './SpotTabs/HistoryTable.vue'
import PositionTable from './SpotTabs/PositionTable.vue'

type SpotSubTab = 'position' | 'current' | 'history' | 'historyPosition' | 'fills'

interface Props {
  tradeType?: TradeType
  symbols?: TradeMarketSymbolItem[]
}

const props = withDefaults(defineProps<Props>(), {
  tradeType: 1,
  symbols: () => []
})

const onlyShowCurrentStorageKey = props.tradeType === 2
  ? 'mobile-trade-futures-only-show-current'
  : 'mobile-trade-spot-only-show-current'

const appStore = useAppStore()
const storedOnlyShowCurrent = uni.getStorageSync(onlyShowCurrentStorageKey)
const activeTab = ref<SpotSubTab>('current')
const onlyShowCurrent = ref(typeof storedOnlyShowCurrent === 'boolean' ? storedOnlyShowCurrent : true)
const updatedAt = ref<number | null>(null)
const refreshing = ref(false)
const positionCount = ref(0)

const currentTableRef = ref<TradeListExpose | null>(null)
const historyTableRef = ref<TradeListExpose | null>(null)
const historyPositionTableRef = ref<TradeListExpose | null>(null)
const fillsTableRef = ref<TradeListExpose | null>(null)
const positionTableRef = ref<TradeListExpose | null>(null)

const credentialId = computed(() => tradeState.selectedCredential?.credentialId ?? '')
const currentVsTokenId = computed(() => {
  const symbol = props.tradeType === 2 ? tradeState.futuresSymbol : tradeState.spotSymbol
  return symbol?.baseVsTokenId ?? undefined
})
const onlyShowCurrentDisabled = computed(() => currentVsTokenId.value === undefined)
const filteredVsTokenId = computed(() => {
  if (!onlyShowCurrent.value || onlyShowCurrentDisabled.value)
    return undefined
  return currentVsTokenId.value
})
const updatedAtText = computed(() => updatedAt.value ? dayjs(updatedAt.value).format('YYYY/MM/DD') : '--')

const { send: fetchPositionCount } = useRequest(
  () => api_getFuturesPositionsByToken({
    credentialId: credentialId.value,
    vsTokenId: filteredVsTokenId.value
  }),
  { immediate: false }
).onSuccess(({ data }) => {
  positionCount.value = Array.isArray(data) ? data.length : 0
}).onError(error => {
  console.error(error)
  positionCount.value = 0
})

function getActiveList() {
  if (activeTab.value === 'position')
    return positionTableRef.value
  if (activeTab.value === 'current')
    return currentTableRef.value
  if (activeTab.value === 'history')
    return historyTableRef.value
  if (activeTab.value === 'historyPosition')
    return historyPositionTableRef.value
  return fillsTableRef.value
}

function handleLoaded(payload: TradeListLoadedPayload) {
  updatedAt.value = payload.updatedAt
  if (activeTab.value === 'position')
    positionCount.value = payload.total
}

function refreshActive() {
  refreshing.value = true
  return Promise.resolve(getActiveList()?.refresh()).finally(() => {
    refreshing.value = false
  })
}

function refreshCurrent() {
  if (activeTab.value === 'current')
    return Promise.resolve(currentTableRef.value?.refresh())
}

function loadMore() {
  getActiveList()?.loadMore()
}

watch(onlyShowCurrent, value => {
  uni.setStorageSync(onlyShowCurrentStorageKey, value)
})

watch(activeTab, () => {
  updatedAt.value = null
})

watch(
  [credentialId, filteredVsTokenId, () => props.tradeType],
  () => {
    if (props.tradeType !== 2 || !credentialId.value) {
      positionCount.value = 0
      return
    }

    fetchPositionCount()
  },
  { immediate: true }
)

defineExpose({ loadMore, refreshCurrent })
</script>

<template>
  <view class="spot-tabs">
    <wd-tabs
      v-model="activeTab"
      custom-class="primary-tabs"
      animated
      slidable="always"
    >
      <wd-tab name="current" :title="$t('token.currentEntrust')" />
      <wd-tab name="history" :title="$t('token.historyEntrust')" />
      <wd-tab name="fills" :title="$t('token.tradeFills')" />
      <wd-tab
        v-if="tradeType === 2"
        name="position"
        :title="`${$t('token.positions')} (${positionCount})`"
      />
      <wd-tab
        v-if="tradeType === 2"
        name="historyPosition"
        :title="$t('token.historyPositions')"
      />
    </wd-tabs>

    <view class="spot-tabs__toolbar">
      <wd-checkbox
        v-model="onlyShowCurrent"
        type="square"
        :disabled="onlyShowCurrentDisabled"
      >
        {{ $t('token.onlyShowCurrent') }}
      </wd-checkbox>
      <view class="flex flex-items-center gap-16rpx text-caption-2 color-text-500">
        <text>{{ $t('common.updateTime') }} | {{ updatedAtText }}</text>
        <SvgIcon
          icon="LineArrowSynchronize2"
          size="32"
          :color="appStore.semanticColor.icon['400']"
          :spin="refreshing"
          @click="refreshActive"
        />
      </view>
    </view>

    <PositionTable
      v-if="activeTab === 'position'"
      ref="positionTableRef"
      :credential-id="credentialId"
      :vs-token-id="filteredVsTokenId"
      @loaded="handleLoaded"
    />
    <CurrentTable
      v-else-if="activeTab === 'current'"
      ref="currentTableRef"
      :credential-id="credentialId"
      :vs-token-id="filteredVsTokenId"
      :symbols="symbols"
      :trade-type="tradeType"
      @loaded="handleLoaded"
    />
    <HistoryTable
      v-else-if="activeTab === 'history'"
      ref="historyTableRef"
      :credential-id="credentialId"
      :vs-token-id="filteredVsTokenId"
      :symbols="symbols"
      :trade-type="tradeType"
      @loaded="handleLoaded"
    />
    <HistoryPositionTable
      v-else-if="activeTab === 'historyPosition'"
      ref="historyPositionTableRef"
      :credential-id="credentialId"
      :vs-token-id="filteredVsTokenId"
      @loaded="handleLoaded"
    />
    <FillsTable
      v-else
      ref="fillsTableRef"
      :credential-id="credentialId"
      :vs-token-id="filteredVsTokenId"
      :symbols="symbols"
      :trade-type="tradeType"
      @loaded="handleLoaded"
    />
  </view>
</template>

<style scoped lang="less">
.spot-tabs {
  margin-top: 32rpx;
  padding-top: 8rpx;
  border-top: 1rpx solid var(--v-border-200);

  &__toolbar {
    min-height: 72rpx;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 24rpx;
  }

  .primary-tabs {
    width: 100%;
    margin-bottom: 16rpx;
    margin-top: 16rpx;
    margin-left: -32rpx;

    :deep(.wd-tabs__nav) {
      border-bottom: none;
    }

    :deep(.wd-tabs__container) {
      display: none;
    }
  }
}
</style>
