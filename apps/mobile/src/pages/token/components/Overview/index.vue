<script setup lang="tsx">
import type { ContractAddress, ExchangeCoinInfo } from '@valulu/api/track'
import dayjs from 'dayjs'
import { useAppStore } from '@/stores/app'
import { $b, $t } from '@/utils'
import ContractAddressComponent from './ContractAddress.vue'

const props = defineProps<{
  coinInfo?: ExchangeCoinInfo
}>()

const appStore = useAppStore()

const dateList: Array<{ title: string, prop: keyof ExchangeCoinInfo }> = [
  { title: `1${$t('time.H')}`, prop: 'percentChange1h' },
  { title: `24${$t('time.H')}`, prop: 'percentChange24h' },
  { title: `7${$t('time.D')}`, prop: 'percentChange7d' },
  { title: `30${$t('time.D')}`, prop: 'percentChange30d' },
  { title: `60${$t('time.D')}`, prop: 'percentChange60d' },
  { title: `90${$t('time.D')}`, prop: 'percentChange90d' }
]

const contractAddress = ref<ContractAddress>()

const formattedIssueDate = computed(() => {
  if (!contractAddress.value?.issueDate) return '--'
  return dayjs(new Date(contractAddress.value.issueDate)).format('YYYY/MM/DD HH:mm:ss')
})

const circulationRate = computed(() => {
  if (!props.coinInfo) return '--'

  const { circulationSupply, totalSupply, maxSupply } = props.coinInfo
  if (!circulationSupply) return '--'

  const denominator = maxSupply || totalSupply
  if (!denominator) return '--'

  return `${$b(circulationSupply).div(denominator).times(100).toFixed(2)} %`
})

interface overviewItem {
  title: string
  key: string
  isVisible?: boolean
  render: () => any
}

const overviewItems = computed<overviewItem[]>(() => {
  return [
    {
      title: $t('token.holdingCost'),
      key: 'cost',
      render: () => `${formatPrice(props.coinInfo?.cost, '$')}`
    },
    {
      title: $t('token.ath'),
      key: 'highPrice',
      render: () => `${formatPrice(props.coinInfo?.highPrice, '$')}`
    },
    {
      title: $t('token.atl'),
      key: 'lowPrice',
      render: () => `${formatPrice(props.coinInfo?.lowPrice, '$')}`
    },
    {
      title: $t('token.marketCap'),
      key: 'marketCap',
      render: () => `${formatNumber(props.coinInfo?.marketCap, '$')}`
    },
    {
      title: $t('token.totalSupply'),
      key: 'totalSupply',
      render: () => formatNumber(props.coinInfo?.totalSupply)
    },
    {
      title: $t('token.circulatingSupply'),
      key: 'circulationSupply',
      render: () => formatNumber(props.coinInfo?.circulationSupply)
    },
    {
      title: $t('common.circulationRate'),
      key: 'circulationRate',
      isVisible: Boolean(props.coinInfo?.circulationSupply && (props.coinInfo.totalSupply || props.coinInfo.maxSupply)),
      render: () => circulationRate.value
    },
    {
      title: $t('token.contract'),
      key: 'contractAddresses',
      render: () =>
        props.coinInfo?.contractAddresses
          ? (
              <ContractAddressComponent
                contractAddresses={props.coinInfo.contractAddresses}
                modelValue={contractAddress.value}
                onUpdate:modelValue={val => (contractAddress.value = val)}
              />
            )
          : (
              '--'
            )
    },
    {
      title: $t('token.marketCapRatio'),
      key: 'marketCapDominance',
      isVisible: props.coinInfo?.isCmc,
      render: () => formatString(props.coinInfo?.isCmc ? props.coinInfo?.marketCapDominance : undefined)
    },
    {
      title: `${$t('common.volume')}(24${$t('time.H')})`,
      key: 'volume24h',
      isVisible: props.coinInfo?.isCmc,
      render: () => formatString(props.coinInfo?.isCmc ? props.coinInfo?.volume24h : undefined)
    },
    {
      title: `${$t('common.volChange')}(24${$t('time.H')})`,
      key: 'volumeChange24h',
      isVisible: props.coinInfo?.isCmc,
      render: () => formatString(props.coinInfo?.isCmc ? props.coinInfo?.volumeChange24h : undefined)
    },
    {
      title: $t('token.holders'),
      key: 'holderCount',
      visible: !props.coinInfo?.isCmc,
      render: () => formatString(contractAddress.value?.holderCount)
    },
    {
      title: $t('token.issueDate'),
      key: 'issueDate',
      render: () => formattedIssueDate.value
    }
  ]
})

function formatString(value: any) {
  if (value === undefined || value === null) return '--'
  return String(value)
}

function formatPrice(number?: string | number, unit: string = '') {
  if (!number || number === '0') return '--'
  return `${unit} ${$b(number).toPrice()}`
}

function formatNumber(number?: string | number, unit: string = '') {
  if (!number) return '--'
  return `${unit} ${$b(number).toFormatKMB()}`
}
</script>

<template>
  <view v-if="coinInfo" class="p-32rpx">
    <view class="period">
      <view v-for="item in dateList" :key="item.prop" class="item text-caption-1b color-text-600">
        {{ item.title }}
        <view class="flex items-center gap-2rpx" :class="$b(coinInfo[item.prop] as string).gte(0) ? 'color-state-success-500' : 'color-state-error-500'">
          <v-svg-icon
            v-if="$b(coinInfo[item.prop] as string).gte(0)"
            icon="GraphArrowIncrease"
            size="36rpx"
            :color="appStore.semanticColor.state.success['500']"
          />
          <v-svg-icon v-else icon="GraphArrowDecrease" size="36rpx" :color="appStore.semanticColor.state.error['500']" />
          {{ $b(coinInfo[item.prop] as string).abs().toFixed(2) }}%
        </view>
      </view>
    </view>
    <view class="divider" />
    <view class="flex flex-col gap-32rpx">
      <view v-for="item in overviewItems" :key="item.key" class="flex justify-between items-center">
        <view class="text-caption-1 color-text-500">
          {{ item.title }}
        </view>
        <view class="text-caption-1b color-text-950">
          <component :is="item.render" />
        </view>
      </view>
    </view>
  </view>
</template>

<style scoped lang="scss">
.period {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  row-gap: 24rpx;
  column-gap: 16rpx;
  .item {
    height: 104rpx;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    background-color: var(--v-bg-000);
    border: 1px solid var(--v-border-200);
    text-align: center;
  }
}

.divider {
  margin: 32rpx 0;
  background-color: var(--v-border-200);
  height: 2rpx;
}
</style>
