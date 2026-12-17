<script setup lang="ts">
import type { TradeApiFuturesHolding, TradeApiHoldingResult } from '@valulu/api/tradeApi'
import type { TradeMode } from '../tradeState'
import { api_getTradeApiHoldingPage } from '@valulu/api/tradeApi'
import { useRequest } from 'alova/client'
import Popup from '@/components/Popup'
import SvgIcon from '@/components/SvgIcon'
import { useAppStore } from '@/stores/app'
import { $b, $t, formatThousandth } from '@/utils'
import { loadTradeAssetOverview, tradeState } from '../tradeState'
import { truncateTradeTransferAmount } from '../utils/tradeTransfer'

const props = defineProps<{ mode: TradeMode }>()
const emit = defineEmits<{ transfer: [] }>()
const visible = defineModel<boolean>({ required: true })
const appStore = useAppStore()
const holdings = ref<TradeApiHoldingResult | null>(null)
const holdingsRequestSnapshot = ref('')

const { loading: holdingsLoading, send: sendHoldings, abort: abortHoldings } = useRequest(
  api_getTradeApiHoldingPage,
  { immediate: false, force: true }
)

const isSpot = computed(() => props.mode === 'spot')
const spotSymbol = computed(() => tradeState.spotSymbol)
const futuresSymbol = computed(() => tradeState.futuresSymbol)
const futuresPreOrder = computed(() => tradeState.futuresPreOrder)
const credentialId = computed(() => tradeState.selectedCredential?.credentialId ?? null)
const baseCoin = computed(() => (isSpot.value ? spotSymbol.value?.baseCoin : futuresSymbol.value?.baseCoin) ?? '')
const quoteCoin = computed(() => (isSpot.value ? spotSymbol.value?.quoteCoin : futuresSymbol.value?.quoteCoin) ?? '')
const currentSymbol = computed(() => (isSpot.value ? spotSymbol.value?.symbol : futuresSymbol.value?.symbol) ?? '')
const validContext = computed(() => !!credentialId.value && !!currentSymbol.value)
const showSkeleton = computed(() => validContext.value && (holdingsLoading.value || tradeState.assetOverviewLoading))

function close() {
  visible.value = false
}

function getHoldingsSnapshot() {
  return [
    visible.value,
    props.mode,
    credentialId.value ?? '',
    currentSymbol.value,
    tradeState.assetRefreshTick
  ].join(':')
}

function clearHoldingsRequest() {
  holdingsRequestSnapshot.value = ''
  abortHoldings()
  holdings.value = null
}

async function loadAssets() {
  const snapshot = getHoldingsSnapshot()
  clearHoldingsRequest()

  if (!visible.value || !validContext.value || !credentialId.value) return

  holdingsRequestSnapshot.value = snapshot
  void loadTradeAssetOverview()
  try {
    const response = await sendHoldings({
      credentialId: credentialId.value,
      spotPage: 1,
      spotPageSize: 100,
      futuresPage: 1,
      futuresPageSize: 100
    })
    if (holdingsRequestSnapshot.value === snapshot && visible.value) {
      holdings.value = response ?? null
    }
  } catch {
    if (holdingsRequestSnapshot.value === snapshot) {
      holdings.value = null
    }
  } finally {
    if (holdingsRequestSnapshot.value === snapshot) {
      holdingsRequestSnapshot.value = ''
    }
  }
}

function formatValue(value: string | null | undefined): string {
  if (!value?.trim() || !/^-?\d+(?:\.\d+)?$/.test(value.trim())) return '--'
  return formatThousandth(value.trim()) || '--'
}

function formatAvailableAssetValue(value: string | null | undefined): string {
  const truncated = value ? truncateTradeTransferAmount(value) : ''
  return truncated ? formatThousandth(truncated) || '--' : '--'
}

function formatPriceValue(value: string | null | undefined): string {
  if (!value?.trim() || !/^-?\d+(?:\.\d+)?$/.test(value.trim())) return '--'
  return $b(value).toPrice() || '--'
}

function formatAssetTitle(coin: string): string {
  return coin ? $t('user.tradeDialogAsset', { symbol: coin }) : $t('user.tradeDialogUsdtAsset')
}

function sumValues(values: Array<string | null | undefined>): string {
  let total = $b(0)
  let matched = false
  values.forEach(value => {
    if (!value?.trim() || !/^-?\d+(?:\.\d+)?$/.test(value.trim())) return
    total = total.plus(value)
    matched = true
  })
  return matched ? total.toFixed() : ''
}

function getFuturesHoldingsBySymbol(): TradeApiFuturesHolding[] {
  return holdings.value?.futuresHoldings.list.filter(item => item.symbol === currentSymbol.value) ?? []
}

const spotRows = computed(() => {
  const baseHolding = holdings.value?.spotHoldings.list.find(item => item.coin === baseCoin.value)
  const rows: Array<{ title: string, value: string }> = []
  if (baseCoin.value) {
    rows.push({ title: formatAssetTitle(baseCoin.value), value: formatAvailableAssetValue(baseHolding?.available) })
  }
  if (quoteCoin.value) {
    rows.push({ title: formatAssetTitle(quoteCoin.value), value: formatAvailableAssetValue(tradeState.assetOverview?.totalUsdt) })
  }
  return rows
})

const maintenanceMarginValue = computed(() => {
  const rate = futuresPreOrder.value?.maintenanceMarginRate
  if (!rate || !/^-?\d+(?:\.\d+)?$/.test(rate)) return ''
  const values = futuresPreOrder.value?.positions
    .filter(item => item.symbol === currentSymbol.value)
    .map(item => {
      if (!/^-?\d+(?:\.\d+)?$/.test(item.markPrice) || !/^-?\d+(?:\.\d+)?$/.test(item.total)) return ''
      return $b(item.markPrice).times(item.total).times(rate).toFixed()
    }) ?? []
  return sumValues(values)
})

const futuresAccountRows = computed(() => {
  const rate = futuresPreOrder.value?.maintenanceMarginRate
  return [
    { label: $t('user.tradeDialogEstimatedMargin'), value: '--' },
    {
      label: $t('user.tradeDialogMaintenanceMarginRate'),
      value: rate && /^-?\d+(?:\.\d+)?$/.test(rate) ? `${$b(rate).times(100).toFixed(2)}%` : '--'
    },
    { label: $t('user.tradeDialogMaintenanceMargin'), value: formatValue(maintenanceMarginValue.value) }
  ]
})

const futuresAssetRows = computed(() => {
  const preOrderPositions = futuresPreOrder.value?.positions.filter(item => item.symbol === currentSymbol.value) ?? []
  const futuresHoldings = getFuturesHoldingsBySymbol()
  const matchedHolding = futuresHoldings[0]
  const usedMargin = sumValues(futuresHoldings.map(item => {
    if (!/^-?\d+(?:\.\d+)?$/.test(item.markPrice) || !/^-?\d+(?:\.\d+)?$/.test(item.total) || item.leverage <= 0) return ''
    return $b(item.markPrice).times(item.total).dividedBy(item.leverage).toFixed()
  }))
  const frozen = holdings.value?.spotHoldings.list.find(item => item.coin === 'USDT')?.frozen
  return [
    { label: $t('user.tradeDialogEquity'), value: formatPriceValue(tradeState.assetOverview?.totalUsdt) },
    { label: $t('user.tradeDialogWalletBalance'), value: formatPriceValue(tradeState.assetOverview?.totalUsdt) },
    { label: $t('mock.available'), value: formatPriceValue(futuresPreOrder.value?.availableMargin) },
    { label: $t('user.tradeDialogUnrealizedPnl'), value: formatPriceValue(sumValues(holdings.value?.futuresHoldings.list.map(item => item.unrealizedPL) ?? [])) },
    { label: $t('user.tradeDialogRealizedPnl'), value: formatPriceValue(sumValues(preOrderPositions.map(item => item.achievedProfits))) },
    { label: $t('user.tradeDialogFundLeverage'), value: matchedHolding?.leverage && matchedHolding.leverage > 0 ? `${matchedHolding.leverage}x` : '--' },
    { label: $t('user.tradeDialogOccupied'), value: formatValue(usedMargin) },
    { label: $t('user.tradeDialogFrozen'), value: formatValue(frozen) }
  ]
})

const futuresContractRows = computed(() => {
  const symbol = futuresSymbol.value
  let expiryDate = '--'
  if (symbol?.symbolType === 'perpetual') {
    expiryDate = $t('user.tradeDialogPerpetual')
  } else if (symbol?.symbolType === 'delivery' && symbol.deliveryTime) {
    const date = new Date(symbol.deliveryTime)
    if (!Number.isNaN(date.getTime())) expiryDate = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
  }
  return [
    { label: $t('user.tradeDialogExpiryDate'), value: expiryDate },
    { label: $t('user.tradeDialogMaxLeverage'), value: symbol?.maxLever ? `${symbol.maxLever}x` : '--' },
    { label: $t('user.tradeDialogMinOrderAmount'), value: symbol?.minTradeNum ? `${formatValue(symbol.minTradeNum)} ${baseCoin.value}` : '--' },
    { label: $t('user.tradeDialogMinOrderValue'), value: symbol?.minTradeUsdt ? `${formatValue(symbol.minTradeUsdt)} ${quoteCoin.value}` : '--' }
  ]
})

function handleTransfer() {
  emit('transfer')
}

watch(
  () => getHoldingsSnapshot(),
  () => {
    if (visible.value) void loadAssets()
  }
)

watch(visible, open => {
  if (open) void loadAssets()
  else clearHoldingsRequest()
})

onBeforeUnmount(clearHoldingsRequest)
</script>

<template>
  <Popup
    v-model="visible"
    :header="false"
    position="center"
    :z-index="202"
    :close-on-click-modal="true"
    @click-modal="close"
  >
    <view class="trade-asset-overview-popup">
      <view class="trade-asset-overview-popup__header">
        <text class="text-body-3b color-text-950">
          {{ $t('user.tradeDialogAssetOverview') }}
        </text>
        <view class="trade-asset-overview-popup__close" @click="close">
          <SvgIcon icon="Delete1" size="48" :color="appStore.semanticColor.icon['950']" />
        </view>
      </view>

      <scroll-view class="trade-asset-overview-popup__content" :scroll-y="true">
        <template v-if="isSpot">
          <view v-for="(row, index) in spotRows" :key="row.title" class="trade-asset-overview-popup__section">
            <view v-if="index" class="trade-asset-overview-popup__divider" />
            <template v-if="showSkeleton">
              <wd-skeleton :row-col="[{ width: '45%', height: '32rpx' }, { width: '30%', height: '32rpx' }]" />
            </template>
            <template v-else>
              <text class="text-caption-1b color-text-950">
                {{ row.title }}
              </text>
              <view class="trade-asset-overview-popup__row mt-16rpx text-caption-1">
                <text class="color-text-500">
                  {{ $t('user.tradeDialogAvailableAsset') }}
                </text>
                <text class="color-text-950">
                  {{ row.value }}
                </text>
              </view>
            </template>
          </view>
        </template>

        <template v-else>
          <view class="trade-asset-overview-popup__section">
            <text v-if="!showSkeleton" class="text-caption-1b color-text-950">
              {{ $t('user.tradeDialogAccountInfo') }}
            </text>
            <template v-if="showSkeleton">
              <wd-skeleton :row-col="[{ width: '100%', height: '32rpx', margin: '0 0 20rpx' }, { width: '100%', height: '32rpx' }]" />
            </template>
            <view v-else class="trade-asset-overview-popup__rows mt-16rpx">
              <view v-for="row in futuresAccountRows" :key="row.label" class="trade-asset-overview-popup__row text-caption-1">
                <text class="color-text-500">
                  {{ row.label }}
                </text><text class="color-text-950">
                  {{ row.value }}
                </text>
              </view>
            </view>
          </view>
          <view class="trade-asset-overview-popup__divider" />
          <view class="trade-asset-overview-popup__section">
            <text v-if="!showSkeleton" class="text-caption-1b color-text-950">
              {{ formatAssetTitle(quoteCoin) }}
            </text>
            <template v-if="showSkeleton">
              <wd-skeleton :row-col="[{ width: '55%', height: '32rpx', margin: '0 0 20rpx' }, { width: '100%', height: '32rpx' }]" />
            </template>
            <view v-else class="trade-asset-overview-popup__rows mt-16rpx">
              <view v-for="row in futuresAssetRows" :key="row.label" class="trade-asset-overview-popup__row text-caption-1">
                <text class="color-text-500">
                  {{ row.label }}
                </text><text class="color-text-950">
                  {{ row.value }}
                </text>
              </view>
            </view>
          </view>
          <view class="trade-asset-overview-popup__divider" />
          <view class="trade-asset-overview-popup__section">
            <text v-if="!showSkeleton" class="text-caption-1b color-text-950">
              {{ $t('user.tradeDialogContractInfo') }}
            </text>
            <template v-if="showSkeleton">
              <wd-skeleton :row-col="[{ width: '55%', height: '32rpx', margin: '0 0 20rpx' }, { width: '100%', height: '32rpx' }]" />
            </template>
            <view v-else class="trade-asset-overview-popup__rows mt-16rpx">
              <view v-for="row in futuresContractRows" :key="row.label" class="trade-asset-overview-popup__row text-caption-1">
                <text class="color-text-500">
                  {{ row.label }}
                </text><text class="color-text-950">
                  {{ row.value }}
                </text>
              </view>
            </view>
          </view>
        </template>
      </scroll-view>
      <wd-button class="trade-asset-overview-popup__transfer mt-32rpx" block type="info" plain @click="handleTransfer">
        {{ $t('user.tradeDialogTransfer') }}
      </wd-button>
    </view>
  </Popup>
</template>

<style scoped lang="less">
.trade-asset-overview-popup {
  box-sizing: border-box;
  width: 640rpx;
  max-width: 85vw;
  padding: 32rpx;
  background: var(--v-bg-000);
}
.trade-asset-overview-popup__header,
.trade-asset-overview-popup__row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 24rpx;
}
.trade-asset-overview-popup__close {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 48rpx;
  height: 48rpx;
}
.trade-asset-overview-popup__content {
  max-height: 65vh;
  margin-top: 32rpx;
}
.trade-asset-overview-popup__section + .trade-asset-overview-popup__section {
  margin-top: 32rpx;
}
.trade-asset-overview-popup__rows {
  display: flex;
  flex-direction: column;
  gap: 16rpx;
}
.trade-asset-overview-popup__row > text:last-child {
  flex-shrink: 0;
  max-width: 56%;
  overflow: hidden;
  text-align: right;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.trade-asset-overview-popup__divider {
  height: 2rpx;
  margin: 32rpx 0;
  background: var(--v-border-200);
}
.trade-asset-overview-popup__transfer {
  height: 72rpx;
}
</style>
