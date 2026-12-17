<script setup lang="ts">
import Copy from '@/components/Copy'
import { useAppStore } from '@/stores/app'
import { useUserStore } from '@/stores/user'
import { $t } from '@/utils'

import { formatInviteLinkDisplay } from '../format'

const appStore = useAppStore()
const userStore = useUserStore()

const inviteCode = computed(() => userStore.userInfo?.inviteCode || '')

const inviteLink = computed(() => {
  if (!inviteCode.value) return ''
  const origin = import.meta.env.VITE_WEB_URL || 'https://www.valuescan.io'
  return `${origin}/login?inviteCode=${inviteCode.value}`
})

const displayInviteLink = computed(() =>
  formatInviteLinkDisplay(inviteLink.value, inviteCode.value)
)
</script>

<template>
  <view class="invitation-info">
    <text class="text-body-3b color-text-950">
      {{ $t('user.invitationInfo') }}
    </text>
    <view class="flex flex-col gap-16rpx">
      <view class="invitation-info__row">
        <text class="text-caption-1 color-text-500 shrink-0">
          {{ $t('user.inviteCode') }}
        </text>
        <view class="flex items-center justify-end gap-32rpx min-w-0">
          <text class="text-caption-1b color-text-950 truncate">
            {{ inviteCode }}
          </text>
          <Copy
            :content="inviteCode"
            :color="appStore.semanticColor.icon['400']"
            :fixed-color="false"
            size="36"
          />
        </view>
      </view>
      <view class="invitation-info__row">
        <text class="text-caption-1 color-text-500 shrink-0">
          {{ $t('user.myLink') }}
        </text>
        <view class="flex items-center justify-end gap-32rpx min-w-0 flex-1">
          <text class="text-caption-1b color-text-950 invitation-info__link">
            {{ displayInviteLink }}
          </text>
          <Copy
            :content="inviteLink"
            :color="appStore.semanticColor.icon['400']"
            :fixed-color="false"
            size="36"
          />
        </view>
      </view>
    </view>
  </view>
</template>

<style scoped lang="less">
.invitation-info {
  display: flex;
  flex-direction: column;
  gap: 32rpx;

  &__row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 16rpx;
    height: 72rpx;
    padding: 12rpx 16rpx;
    background: var(--v-bg-50);
    box-sizing: border-box;
  }

  &__link {
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
}
</style>
