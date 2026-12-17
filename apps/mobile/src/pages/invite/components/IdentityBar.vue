<script setup lang="ts">
import { UserType } from '@valulu/enums'
import { useUserStore } from '@/stores/user'
import { $t } from '@/utils'

const userStore = useUserStore()

const userType = computed(() => userStore.userInfo?.type)

const levelName = computed(() => {
  switch (userType.value) {
    case UserType.SVIP:
    case UserType.PARTNER:
    case UserType.SENIOR_PARTNER:
      return $t('user.svip')
    case UserType.VIP:
      return $t('user.vip')
    default:
      return $t('user.normal')
  }
})

const identityTip = computed(() => {
  switch (userType.value) {
    case UserType.NORMAL:
      return $t('user.inviteStep2Tip1')
    default:
      return $t('user.svipTip')
  }
})
</script>

<template>
  <view class="identity-bar">
    <image
      class="identity-bar__avatar"
      :src="userStore.userInfo?.icon || '/static/my/avatar.png'"
      mode="aspectFill"
    />
    <view class="identity-bar__content">
      <view class="flex items-center justify-between gap-16rpx">
        <view class="flex flex-col min-w-0">
          <text class="username text-body-3b color-text-950 truncate">
            {{ userStore.userInfo?.username || '--' }}
          </text>
          <text class="text-caption-2 color-text-500">
            {{ identityTip }}
          </text>
        </view>
        <view class="identity-bar__badge">
          <v-user-type />
          <text class="text-caption-2b color-text-950">
            {{ levelName }}
          </text>
        </view>
      </view>
    </view>
  </view>
</template>

<style scoped lang="less">
.identity-bar {
  display: flex;
  align-items: center;
  gap: 16rpx;
  padding: 0 32rpx;

  &__avatar {
    width: 80rpx;
    height: 80rpx;
    border-radius: 50%;
    flex-shrink: 0;
    background-color: var(--v-bg-50);
    position: relative;
    top: 8rpx;
  }

  &__content {
    flex: 1;
    min-width: 0;
    .username {
      line-height: 68rpx;
    }
  }

  &__badge {
    display: flex;
    align-items: center;
    gap: 16rpx;
    padding: 8rpx 24rpx;
    background: var(--v-bg-brand-1-light);
    border-radius: 32rpx;
    flex-shrink: 0;
  }
}
</style>
