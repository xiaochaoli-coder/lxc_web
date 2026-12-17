<script setup lang="ts">
import { api_getRebateOverview } from '@valulu/api/commission'
import { SkeletonText } from '@/components/Skeleton'
import { $t } from '@/utils'
import { formatUsdt } from '../format'

interface Props {
  showApiTradeTab: boolean
  showFriendTradeTab: boolean
}

const props = defineProps<Props>()

const CURRENCY = 'USDT'

const overviewData = ref<Awaited<ReturnType<typeof api_getRebateOverview>> | null>(null)
const loading = ref(true)
const compositionVisible = ref(false)
const router = useRouter()

const compositionItems = computed(() => [
  {
    labelKey: 'apiTradeCommission',
    value: overviewData.value?.composition?.apiTradingAmount,
    show: props.showApiTradeTab
  },
  {
    labelKey: 'friendTradeCommission',
    value: overviewData.value?.composition?.friendTradingAmount,
    show: props.showFriendTradeTab
  },
  {
    labelKey: 'friendSubscriptionCommission',
    value: overviewData.value?.composition?.friendSubscriptionAmount,
    show: true
  }
].filter(item => item.show))

function handleToWithdraw() {
  router.push('/pages/withdraw/index')
}

function openComposition() {
  compositionVisible.value = true
}

onMounted(() => {
  api_getRebateOverview()
    .then(res => {
      overviewData.value = res
    })
    .finally(() => {
      loading.value = false
    })
})
</script>

<template>
  <view class="wallet-card">
    <view class="wallet-card__balance">
      <view class="flex flex-col gap-16rpx">
        <text class="text-caption-1 color-text-500">
          {{ $t('user.availableBalance') }}
        </text>
        <view v-if="loading" class="w-400rpx">
          <SkeletonText font="text-headline-4" />
        </view>
        <view v-else class="flex items-baseline gap-8rpx">
          <text class="text-headline-4 color-text-950">
            {{ formatUsdt(overviewData?.availableAmount) }}
          </text>
          <text class="text-caption-1 color-text-950">
            {{ CURRENCY }}
          </text>
        </view>
      </view>
      <text class="text-body-3b color-text-brand-1" @click="handleToWithdraw">
        {{ $t('user.withdraw') }}
      </text>
    </view>

    <view class="wallet-card__stats">
      <view class="flex-1 flex flex-col gap-8rpx min-w-0">
        <text class="text-caption-1 color-text-500">
          {{ $t('user.withdrawnAmount') }}
        </text>
        <view v-if="loading">
          <SkeletonText font="text-body-2b" />
        </view>
        <view v-else class="flex items-baseline gap-8rpx">
          <text class="text-body-2b color-text-950">
            {{ formatUsdt(overviewData?.withdrawnAmount) }}
          </text>
          <text class="text-caption-2 color-text-950">
            {{ CURRENCY }}
          </text>
        </view>
      </view>
      <view class="flex-1 flex flex-col gap-8rpx min-w-0">
        <text class="wallet-card__total-label text-caption-1 color-text-500">
          {{ $t('user.totalCommissionRebate') }}
        </text>
        <view v-if="loading">
          <SkeletonText font="text-body-2b" />
        </view>
        <view v-else class="flex items-baseline gap-8rpx">
          <text class="text-body-2b color-text-950">
            {{ formatUsdt(overviewData?.totalAmount) }}
          </text>
          <text class="text-caption-2 color-text-950">
            {{ CURRENCY }}
          </text>
        </view>
      </view>
    </view>

    <v-popup v-model="compositionVisible" :title="$t('user.incomeComposition')">
      <view class="flex flex-col gap-16rpx px-32rpx pb-32rpx">
        <view
          v-for="item in compositionItems"
          :key="item.labelKey"
          class="flex items-center justify-between gap-24rpx"
        >
          <text class="text-body-3 color-text-600">
            {{ $t(`user.${item.labelKey}`) }}
          </text>
          <text class="text-body-3b color-text-950">
            {{ formatUsdt(item.value) }} {{ CURRENCY }}
          </text>
        </view>
      </view>
    </v-popup>
  </view>
</template>

<style scoped lang="less">
.wallet-card {
  display: flex;
  flex-direction: column;
  gap: 32rpx;
  padding: 32rpx;
  background: var(--v-bg-brand-1-light);

  &__balance {
    display: flex;
    align-items: flex-end;
    justify-content: space-between;
    gap: 16rpx;
    padding-bottom: 32rpx;
    border-bottom: 1px solid var(--v-border-50);
  }

  &__stats {
    display: flex;
    gap: 32rpx;
    align-items: flex-start;
  }
}
</style>
