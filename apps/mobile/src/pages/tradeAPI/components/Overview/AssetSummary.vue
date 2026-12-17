<script setup lang="ts">
import type { AssetOverviewData, AssetUnit } from './types'
import SelectPopup from '@/components/SelectPopup'
import SvgIcon from '@/components/SvgIcon'
import { useAppStore } from '@/stores/app'
import { $b } from '@/utils'

const props = defineProps<{
  overview: AssetOverviewData | null
  loading: boolean
}>()

const assetUnit = defineModel<AssetUnit>('assetUnit', { required: true })
const appStore = useAppStore()

const totalAssets = computed(() => assetUnit.value === 'USDT'
  ? props.overview?.totalUsdt
  : props.overview?.totalBtc)

const assetDecimals = computed(() => assetUnit.value === 'USDT' ? 2 : 4)

const unitOptions = computed(() => ['USDT', 'BTC'].map(unit => ({ label: unit, value: unit as AssetUnit })))

function formatValue(value: string | null | undefined, decimal: number) {
  return $b(value ?? 0).toFormat(decimal, 1)
}

function formatPercent(value: string | null | undefined) {
  const amount = $b(value ?? 0)
  return `${amount.gte(0) ? '+' : ''}${amount.toFormat(2, 1)}%`
}

function profitClass(value: string | null | undefined) {
  return $b(value ?? 0).gte(0) ? 'color-state-success-500' : 'color-state-error-500'
}
</script>

<template>
  <view class="asset-summary">
    <text class="text-caption-1 color-text-500">
      {{ $t('user.tradeApiTotalAssets') }}
    </text>
    <view class="asset-summary__amount">
      <text class="text-headline-4 color-text-950">
        {{ loading ? '--' : formatValue(totalAssets, assetDecimals) }}
      </text>
      <SelectPopup v-model="assetUnit" :title="$t('user.tradeApiTotalAssets')" :options="unitOptions">
        <template #activator="{ props: popupProps }">
          <view class="asset-summary__unit" v-bind="popupProps">
            <text class="text-caption-1 color-text-950">
              {{ assetUnit }}
            </text>
            <SvgIcon icon="TaillessLineArrowDown1" size="24" :color="appStore.semanticColor.icon['950']" />
          </view>
        </template>
      </SelectPopup>
    </view>
    <text class="text-caption-1 color-text-500">
      ≈ {{ loading ? '--' : formatValue(props.overview?.totalUsdt, 2) }} USDT
    </text>

    <view class="asset-summary__pnl-list">
      <view class="asset-summary__pnl-item">
        <text class="text-caption-1 color-text-500">
          {{ $t('user.todayProfitAndLoss') }}
        </text>
        <text class="text-caption-1" :class="profitClass(props.overview?.todayPnlUsdt)">
          {{ loading ? '--' : formatValue(props.overview?.todayPnlUsdt, 2) }} USDT
        </text>
        <text class="asset-summary__percent text-caption-1" :class="profitClass(props.overview?.todayPnlPercent)">
          {{ loading ? '--' : formatPercent(props.overview?.todayPnlPercent) }}
        </text>
      </view>
      <view class="asset-summary__pnl-item">
        <text class="text-caption-1 color-text-500">
          {{ $t('user.totalProfitAndLoss') }}
        </text>
        <text class="text-caption-1" :class="profitClass(props.overview?.totalPnlUsdt)">
          {{ loading ? '--' : formatValue(props.overview?.totalPnlUsdt, 2) }} USDT
        </text>
        <text class="asset-summary__percent text-caption-1" :class="profitClass(props.overview?.totalPnlPercent)">
          {{ loading ? '--' : formatPercent(props.overview?.totalPnlPercent) }}
        </text>
      </view>
    </view>
  </view>
</template>

<style scoped lang="less">
.asset-summary {
  &__amount,
  &__unit,
  &__pnl-item {
    display: flex;
    align-items: center;
  }

  &__amount {
    gap: 8rpx;
    margin-top: 8rpx;
  }

  &__unit {
    gap: 4rpx;
  }

  &__pnl-list {
    display: flex;
    flex-direction: column;
    gap: 24rpx;
    margin-top: 40rpx;
  }

  &__pnl-item {
    display: grid;
    grid-template-columns: repeat(3, max-content);
    column-gap: 16rpx;
    white-space: nowrap;

    > * {
      white-space: nowrap;
    }
  }

  &__percent {
    padding: 0 16rpx;
    background: var(--v-bg-50);
  }

  :deep(.color-state-success-500.asset-summary__percent) {
    background: var(--v-state-success-50);
  }

  :deep(.color-state-error-500.asset-summary__percent) {
    background: var(--v-state-error-50);
  }
}
</style>
