<script setup lang="ts">
import type { TradeApiOverviewResult } from '@valulu/api/tradeApi'
import { api_getTradeApiOverview } from '@valulu/api/tradeApi'
import { useRequest } from 'alova/client'
import { TRADE_DIALOG_QUOTE_SYMBOL } from '../components/TradeDialog/config'
import TradeDialog from '../components/TradeDialog/index.vue'
import Usable from '../components/Usable.vue'
import ApiHeader from './components/ApiHeader.vue'
import AssetsChart from './components/AssetsChart.vue'
import Empty from './components/Empty.vue'
import OverViewTable from './components/OverViewTable.vue'
import ProfitAndLoss from './components/ProfitAndLoss.vue'

const activeApiId = ref<string | null>(null)
const selectedCoinType = ref<string>('USDT')
const coinTypeOptions = ref<Array<{ label: string, value: string }>>([
  { label: 'USDT', value: 'USDT' },
  { label: 'BTC', value: 'BTC' }
])
const tradeDialogRef = useTemplateRef<InstanceType<typeof TradeDialog>>('tradeDialog')
const overviewInfo = ref<TradeApiOverviewResult | null>(null)
const { loading, data, send } = useRequest(
  () => api_getTradeApiOverview({ credentialId: activeApiId.value }),
  {
    immediate: false,
    data: (response: TradeApiOverviewResult) => response
  }
).onSuccess(({ data }: { data: TradeApiOverviewResult }) => {
  overviewInfo.value = data
}).onError((error: any) => {
  overviewInfo.value = null
  console.error(error)
})
watch(() => activeApiId.value, newVal => {
  if (newVal)
    send()
}, { immediate: true })
const showTotalAssets = computed(() => {
  return selectedCoinType.value === 'USDT' ? overviewInfo.value?.totalUsdt : overviewInfo.value?.totalBtc
})

/** 总资产折合美元（由 API 的 totalUsdt 换算，USDT 与 USD 按 1:1） */
const totalAssetsUsd = computed(() => overviewInfo.value?.totalUsdt ?? 0)

// 交易操作
function handleTrade(payload: {
  activeTab: 'spotHolding' | 'futuresHolding' | 'operation'
  row: any
}) {
  const defaultMode = payload.activeTab === 'futuresHolding' ? 'contract' : 'spot'
  const symbol = payload.activeTab === 'futuresHolding'
    ? payload.row?.symbol
    : payload.row?.coin
      ? `${payload.row.coin}${TRADE_DIALOG_QUOTE_SYMBOL}`
      : ''

  tradeDialogRef.value?.open({
    defaultMode,
    symbol
  })
}
</script>

<template>
  <div class="trade-api-overview-wrapper">
    <Usable>
      <ApiHeader
        v-show="activeApiId"
        v-model:active-api-id="activeApiId"
        class="mb-16px"
      />
      <template v-if="activeApiId">
        <div class="trade-api-overview-card flex items-center gap-16px mb-16px">
          <v-card>
            <template #title>
              <div class="flex items-center gap-8px">
                <p class="text-body-1b color-text-950">
                  {{ $t('user.tradeApiTotalAssets') }}
                </p>
              </div>
            </template>
            <template #action>
              <div class="flex items-center justify-end">
                <t-select v-model="selectedCoinType" :options="coinTypeOptions" style="width: 84px" />
              </div>
            </template>
            <div>
              <p class="text-headline-4 color-text-brand-1">
                {{ $b(showTotalAssets ?? 0).toFormat(selectedCoinType === 'USDT' ? 2 : 4, 1) }}
              </p>
              <p class="text-body-3 color-text-600">
                ≈${{ $b(totalAssetsUsd).toFormat(2, 1) }}
              </p>
            </div>
          </v-card>
          <ProfitAndLoss :title="$t('user.todayProfitAndLoss')" :profit-or-loss="overviewInfo?.todayPnlUsdt || 0" :radio-value="overviewInfo?.todayPnlPercent || 0" />
          <ProfitAndLoss :title="$t('user.totalProfitAndLoss')" :profit-or-loss="overviewInfo?.totalPnlUsdt || 0" :radio-value="overviewInfo?.totalPnlPercent || 0" />
        </div>
        <div class="assets-chart-and-calendar flex items-start justify-between gap-16px mb-16px">
          <div class="chart-wrapper flex-1">
            <AssetsChart v-if="activeApiId" :title="$t('user.assetsChartTitle')" :height="340" :active-api-id="activeApiId" />
          </div>
          <!-- <div class="calendar-wrapper w-400px">
            <ProfitLossCalendar />
          </div> -->
        </div>
        <OverViewTable v-if="activeApiId" :active-api-id="activeApiId" @trade="handleTrade" />
        <TradeDialog ref="tradeDialog" />
      </template>
      <Empty v-else />
    </Usable>
  </div>
</template>

<style scoped lang="less">
.trade-api-overview-wrapper {
  max-width: 100%;
  .trade-api-overview-card {
    flex-wrap: wrap;
    > div {
      min-width: 275px;
      flex: 1 !important;
    }
  }
  .assets-chart-and-calendar {
    flex-wrap: wrap;
  }
  @media (max-width: 1200px) {
    .assets-chart-and-calendar {
      flex-direction: column;
      .chart-wrapper {
        width: 100% !important;
      }
      .calendar-wrapper {
        width: 100% !important;
        flex: 1 !important;
      }
    }
  }
}
</style>
