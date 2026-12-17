<script setup lang="ts">
import { useAppStore } from '@/stores/app'
import { useUserStore } from '@/stores/user'

const appStore = useAppStore()
const userStore = useUserStore()
</script>

<template>
  <view class="user-info">
    <view class="user-info__left">
      <image class="user-info__avatar" :src="userStore.userInfo?.icon || '/static/my/avatar.png'" mode="aspectFill" />
      <view class="user-info__content">
        <view class="user-info__email-row">
          <text class="user-info__email">
            {{ userStore.userInfo?.email }}
          </text>
          <v-user-type />
        </view>
        <text class="user-info__desc">
          {{ $t('vip.memberBenefitsDesc') }}
        </text>
      </view>
    </view>
  </view>
</template>

<style scoped lang="less">
@import '@valulu/style/mixins.uni.less';

.user-info {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 32rpx;

  .user-info__left {
    display: flex;
    align-items: center;
    gap: 16rpx;
    flex: 1;
  }

  .user-info__avatar {
    width: 96rpx;
    height: 96rpx;
    border-radius: 50%;
    flex-shrink: 0;
    background-color: var(--v-bg-50, #f5f5f5);
  }

  .user-info__content {
    display: flex;
    flex-direction: column;
    gap: 8rpx;
    flex: 1;
    min-width: 0;
  }

  .user-info__email-row {
    display: flex;
    align-items: center;
    gap: 16rpx;
  }

  .user-info__email {
    .text-body-2b();
    color: var(--v-text-950, #0e121b);
    flex-shrink: 0;
  }

  .user-info__desc {
    .text-caption-1();
    color: var(--v-text-500, #717784);
  }
}
</style>
