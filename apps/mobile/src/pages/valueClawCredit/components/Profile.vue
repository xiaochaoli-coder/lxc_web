<script setup lang="ts">
import { api_valueClawCreditBalance } from '@valulu/api/valueClaw'
import { UserRole } from '@valulu/enums'
import { useRequest } from 'alova/client'
import dayjs from 'dayjs'
import { useUserStore } from '@/stores/user'
import { $b, $t } from '@/utils'

const userStore = useUserStore()

const { data: balanceInfo } = useRequest(api_valueClawCreditBalance, {
  immediate: true,
  middleware: (context, next) => {
    if (!userStore.isLogin) return
    next()
  }
})

const showVipExpire = computed(() => [UserRole.VIP, UserRole.VIP_PRO].includes(userStore.userRole))
</script>

<template>
  <view class="user-info">
    <view class="user-info__wrapper mb-32rpx">
      <image class="user-info__avatar" :src="userStore.userInfo?.icon || '/static/my/avatar.png'" mode="aspectFill" />
      <view class="user-info__content">
        <view class="user-info__email-row">
          <text class="user-info__email">
            {{ userStore.userInfo?.email || '--' }}
          </text>
          <v-user-type />
        </view>
        <text v-if="showVipExpire && userStore.userInfo?.permissionExpired" class="user-info__expire text-caption-2 color-text-500">
          {{ $t('valueClawCredit.expireTime', { expireTime: dayjs(userStore.userInfo.permissionExpired).format('YYYY/MM/DD HH:mm:ss') }) }}
        </text>
      </view>
    </view>
    <view class="user-info__token-info">
      <view class="user-info__token-info-row text-caption-1 color-text-600">
        {{ $t('valueClawCredit.tokenBalance') }}：
        <text class="user-info__token-info-value text-caption-1b color-text-950">
          {{ balanceInfo?.totalBalance != null ? $b(balanceInfo.totalBalance).toFormat() : '--' }}
          tokens
        </text>
      </view>
      <view class="user-info__token-info-row text-caption-1 color-text-600">
        {{ $t('valueClawCredit.nearExpire') }}：
        <text class="text-caption-1b color-text-950">
          {{ balanceInfo?.recentExpireTime ? dayjs(balanceInfo.recentExpireTime).format('YYYY/MM/DD HH:mm') : '--' }}
        </text>
      </view>
    </view>
  </view>
</template>

<style scoped lang="less">
@import '@valulu/style/mixins.uni.less';

.user-info {
  padding: 32rpx;

  &__wrapper {
    display: flex;
    align-items: center;
    gap: 16rpx;
    flex: 1;
  }

  &__avatar {
    width: 96rpx;
    height: 96rpx;
    border-radius: 50%;
    flex-shrink: 0;
    background-color: var(--v-bg-50);
  }

  &__content {
    display: flex;
    flex-direction: column;
    gap: 8rpx;
    flex: 1;
    min-width: 0;
  }

  &__email-row {
    display: flex;
    align-items: center;
    gap: 16rpx;
    flex-wrap: wrap;
  }

  &__email {
    .text-body-2b();
    color: var(--v-text-950);
  }

  &__expire {
    line-height: 32rpx;
  }

  &__token-info {
    display: flex;
    flex-direction: column;
    gap: 8rpx;
    margin-top: 8rpx;
  }
  &__token-info-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
  }
}
</style>
