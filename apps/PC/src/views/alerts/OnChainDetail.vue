<script lang="tsx" setup>
import type { DefineComponent, FunctionalComponent } from 'vue'
import {
  api_detail,
  api_getBalanceChart,
  api_getCostChartData,
  api_getProfitLossChartData,
  api_getTransferChartData
} from '@valulu/api/track'
import { UserRole } from '@valulu/enums'
import { useRequest } from 'alova/client'
import dayjs from 'dayjs'
import CoinImage from '@/components/CoinImage'
import Copy from '@/components/Copy'
import Header from '@/components/Header'
import { Message } from '@/components/OnChainMessage'
import Page from '@/components/Page'
import { SkeletonCircle, SkeletonParagraph, SkeletonText } from '@/components/Skeleton'
import { Timeline, TimelineItem } from '@/components/Timeline'
import { useAppStore } from '@/stores/app.ts'
import { useUserStore } from '@/stores/user.ts'
import { $b, $t, likeBTC, textEllipsis } from '@/utils'
import TimeAgo from '@/views/alerts/components/TimeAgo.vue'
import BalanceChart from '@/views/token/components/Tabs/OnChainHoldings/Holder/BalanceChart.vue'
import HoldingCostChart from '@/views/token/components/Tabs/OnChainHoldings/Holder/HoldingCostChart.vue'
import ProfitLossChart from '@/views/token/components/Tabs/OnChainHoldings/Holder/ProfitLossChart.vue'
import TransactionCountChart from '@/views/token/components/Tabs/OnChainHoldings/Holder/TransactionCountChart.vue'
import VolumeChart from '@/views/token/components/Tabs/OnChainHoldings/Holder/VolumeChart.vue'

const route = useRoute()

const hasBalanceChart = ref(false)
const hasProfitAndLossChart = ref(false)
const hasHoldingCostChart = ref(false)
const hasVolumeCostChart = ref(false)
const chartVisible = ref(false)

const userStore = useUserStore()

const { loading, data: signalData, send } = useRequest(() => api_detail({
  id: route.query.id
}), {
  middleware: async (context, next) => {
    if (!route.query.id) return
    await next()
  }
}).onSuccess(async res => {
  if (!res.data) return
  // eslint-disable-next-line ts/no-use-before-define
  if (isBTC.value) return
  if (userStore.userRole !== UserRole.VIP_PRO) return
  const coinKey = res.data.coinInfo.coinKey
  const address = res.data.addressInfo.address

  if (!address || !coinKey) return

  const data = { coinKeys: [coinKey], addresses: [address] }

  const [balanceRes, profitAndLossRes, holdingCostRes, VolumeRes] = await Promise.all([
    api_getBalanceChart(data),
    api_getProfitLossChartData(data),
    api_getCostChartData(data),
    api_getTransferChartData(data)
  ])
  hasBalanceChart.value = balanceRes.balanceList.length > 0
  hasProfitAndLossChart.value = profitAndLossRes.dayList.length > 0
  hasHoldingCostChart.value = holdingCostRes.holdingPrice.length > 0
  hasVolumeCostChart.value = VolumeRes.fromAmount.length > 0
  chartVisible.value = true
})

const isBTC = computed(() => {
  return likeBTC(signalData.value?.coinInfo?.chainName || '') && signalData.value?.coinInfo.coinKey !== 'BTC_USDT'
})

const appStore = useAppStore()

const transactionList = computed(() => {
  if (!signalData.value) return []

  const chainFaceUrl = 'https://chainface.io/virtual'

  const Address = (address: string, title?: string) => (
    <div class="flex flex-items-center gap-8px">
      <a
        href={`${chainFaceUrl}/hash?hash=${address}&chainName=${signalData.value.coinInfo.chainName}`}
        target="_blank"
      >
        {title || address}
      </a>
      <Copy content={address} size="16" color={appStore.semanticColor.icon['400']} />
    </div>
  )

  return [
    {
      title: $t('signal.txnsHash'),
      component: () => Address(signalData.value.transHash)
    },
    {
      title: $t('signal.token'),
      component: () => <a href={`${chainFaceUrl}/coin?coinKey=${signalData.value.coinInfo.coinKey}`}>{signalData.value.coinInfo.symbol}</a>
    },
    {
      title: $t('signal.from'),
      component: () => {
        if (isBTC.value) {
          return signalData.value.from.map(v => Address(v.address, v.label?.labelName || textEllipsis(v.address, 28)))
        } else {
          return Address(signalData.value.fromAddress, signalData.value.fromExchangeName)
        }
      }
    },
    {
      title: $t('signal.to'),
      component: () => {
        if (isBTC.value) {
          return signalData.value.to.map(v => Address(v.address, v.label?.labelName || textEllipsis(v.address, 28)))
        } else {
          return Address(signalData.value.toAddress, signalData.value.toExchangeName)
        }
      }
    },
    {
      title: $t('signal.totalTokens'),
      component: () => isBTC.value
        ? <div>{$b(signalData.value.exchangeInfo.amount).toFormat(2)}</div>
        : <div>{$b(signalData.value.amount).toFormat(2)}</div>
    },
    {
      title: $t('common.time'),
      component: () => <div>{dayjs(signalData.value.blockTime).format('YYYY/MM/DD HH:mm:ss')}</div>
    }
  ]
})

const TransitionComponent: FunctionalComponent<{ component: () => VNode }> = ({ component }) => component()

const chartData = computed(() => {
  return {
    row: signalData.value,
    entityAddresses: [signalData.value.addressInfo.address],
    coinKey: signalData.value.coinInfo.coinKey
  }
})

const tabs = computed(() => [
  hasBalanceChart.value ? { label: $t('token.balanceHistory'), value: 1, component: BalanceChart } : null,
  hasProfitAndLossChart.value ? { label: $t('token.profitAndLoss'), value: 2, component: ProfitLossChart } : null,
  hasHoldingCostChart.value ? { label: $t('token.holdingCost'), value: 3, component: HoldingCostChart } : null,
  hasVolumeCostChart.value ? { label: $t('token.txVolume'), value: 4, component: VolumeChart } : null,
  hasVolumeCostChart.value ? { label: $t('token.txns'), value: 5, component: TransactionCountChart } : null
].filter(Boolean) as unknown as Array<{ label: string, value: number, component: DefineComponent }>)

const currentTab = ref<number>(0)

watch(chartVisible, value => {
  if (!value) return
  currentTab.value = tabs.value[0].value
})

const currentComponent = computed(() => {
  return tabs.value.find(item => item.value === currentTab.value)?.component || <div />
})

const backs = computed(() => [
  {
    title: $t('route.OnChain'),
    to: '/alerts/onChain'
  },
  {
    title: $t('route.OnChainDetail')
  }
])
</script>

<template>
  <Page>
    <div class="on-chain-detail">
      <Header :backs>
        <template #title>
          <SkeletonText v-if="loading" class="w-360px" font="text-body-1b" />
          <Message v-else :content="false" :data="signalData" />
        </template>
      </Header>
      <template v-if="loading">
        <div class="mt-16px flex items-center gap-8px">
          <SkeletonCircle size="36" />
          <div>
            <SkeletonText class="w-44px" font="text-body-3b" />
            <SkeletonText font="text-caption-2" />
          </div>
        </div>
        <t-divider />
        <SkeletonParagraph font="text-caption-1b" row="5" />
      </template>
      <template v-else-if="signalData">
        <div class="mt-16px flex items-center gap-8px">
          <CoinImage :src="signalData.coinInfo.icon" size="36" />
          <div>
            <div class="text-body-3b color-text-950">
              {{ signalData.fromExchangeName ? $t('common.withdraw') : $t('common.deposit') }}
            </div>
            <TimeAgo :time="signalData.blockTime" class="text-caption-2 color-text-500" />
          </div>
        </div>
        <t-divider />
        <div class="text-body-3b color-text-950">
          {{ $t('signal.transactions') }}
        </div>
        <Timeline>
          <TimelineItem v-for="(item, index) in transactionList" :key="index" :show-time="false" class="mt-16px">
            <div class="text-caption-1b color-text-600">
              {{ item.title }}
            </div>
            <div class="mt-4px text-caption-2 color-text-950">
              <TransitionComponent class="transition" :component="item.component" />
            </div>
          </TimelineItem>
        </Timeline>
        <div class="mt-16px text-body-3b color-text-950">
          {{ $t('signal.overview') }}
        </div>
        <div class="mt-16px text-body-3 color-text-950">
          <Message :data="signalData" :title="false" />
        </div>
        <div v-if="chartVisible" class="mt-16px chart">
          <v-tabs v-model="currentTab" :options="tabs" size="small" />
          <div class="mt-16px">
            <component :is="currentComponent" v-bind="chartData" />
          </div>
        </div>
      </template>
    </div>
  </Page>
</template>

<style lang="less" scoped>
:deep(.on-chain-detail) {
  :deep(.timeline-item) {
    .line {
      display: none;
    }
  }

  .chart {
    border: 1px solid var(--v-border-200);
    background: var(--v-bg-000);
    padding: 16px;
  }
}
</style>
