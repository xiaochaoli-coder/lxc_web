<script setup lang="ts">
import { api_valueClawCreditBalance } from '@valulu/api/valueClaw'
import { useRequest } from 'alova/client'
import dayjs from 'dayjs'
import { useUserStore } from '@/stores/user'
import { $b } from '@/utils'

const router = useRouter()
const userStore = useUserStore()

const { data: balanceInfo } = useRequest(api_valueClawCreditBalance, {
  immediate: true,
  middleware: (context, next) => {
    if (!userStore.isLogin) return
    next()
  }
})

const balanceTips = computed(() => {
  if (!Number(balanceInfo.value?.recentBalance)) return ''
  return $t('valueClawCredit.balanceTips', {
    count: $b(balanceInfo.value?.recentBalance).toFormat(),
    expireTime: dayjs(balanceInfo.value?.recentExpireTime).format('YYYY-MM-DD')
  })
})

function handlePurchase() {
  router.push('/pages/valueClawCredit/index')
}
</script>

<template>
  <view class="token-balance">
    <text class="token-balance__title text-body-3b color-text-950">
      {{ $t('valueClawCredit.tokenBalanceOverview') }}
    </text>
    <text v-if="balanceTips" class="token-balance__tips text-caption-2 color-text-500">
      {{ balanceTips }}
    </text>
    <view class="token-balance__main">
      <view class="token-balance__main-left">
        <text class="text-caption-1 color-text-500">
          {{ $t('valueClawCredit.currentAvailableToken') }}
        </text>
        <text class="token-balance__total text-headline-4 color-text-brand-1">
          {{ balanceInfo?.totalBalance != null ? $b(balanceInfo.totalBalance).toFormat() : '--' }}
        </text>
      </view>
      <wd-button type="primary" size="small" @click="handlePurchase">
        {{ $t('valueClawCredit.purchaseToken') }}
      </wd-button>
    </view>
    <view class="token-balance__sub">
      <view class="token-balance__sub-item">
        <text class="text-caption-1 color-text-500">
          {{ $t('valueClawCredit.subscriptionGift') }}
        </text>
        <text class="text-body-3b color-text-950">
          {{ balanceInfo?.buyBalance != null ? $b(balanceInfo.buyBalance).toFormat() : '--' }}
        </text>
      </view>
      <view class="token-balance__sub-item">
        <text class="text-caption-1 color-text-500">
          {{ $t('valueClawCredit.experienceGift') }}
        </text>
        <text class="text-body-3b color-text-950">
          {{ balanceInfo?.giveBalance != null ? $b(balanceInfo.giveBalance).toFormat() : '--' }}
        </text>
      </view>
    </view>
  </view>
</template>

<style scoped lang="less">
.token-balance {
  margin: 32rpx;
  padding: 32rpx;
  background-color: var(--v-bg-brand-1-light);

  &__title {
    display: block;
  }

  &__tips {
    display: block;
    margin-top: 16rpx;
  }

  &__main {
    display: flex;
    align-items: flex-end;
    justify-content: space-between;
    gap: 24rpx;
    margin-top: 32rpx;
  }

  &__main-left {
    display: flex;
    flex-direction: column;
    gap: 8rpx;
    min-width: 0;
    flex: 1;
  }

  &__total {
    word-break: break-all;
  }

  &__sub {
    display: flex;
    gap: 80rpx;
    margin-top: 32rpx;
  }

  &__sub-item {
    display: flex;
    flex-direction: column;
    gap: 8rpx;
  }
}
</style>
