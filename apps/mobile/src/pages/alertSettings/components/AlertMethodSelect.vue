<script setup lang="ts">
import { useWotToast } from '@/hooks/useWotMessage'
import { useUserStore } from '@/stores/user'
import { $t } from '@/utils'

const userStore = useUserStore()

const toast = useWotToast()

// const popup = defineModel<boolean>('popup', { default: false })
const email = defineModel<boolean>('email', { default: false })

function handleEmailChange() {
  if (!userStore.userInfo?.email) {
    email.value = false
    toast.error($t('message.bindEmailEnable'))
  }
}
</script>

<template>
  <view class="flex items-center gap-64rpx">
    <!-- <view class="flex items-center justify-between gap-16rpx">
      <wd-switch v-model="popup" />
      <view class="text-body-3 color-text-950">
        {{ $t('monitor.appNotification') }}
      </view>
    </view> -->
    <view class="flex items-center justify-between gap-16rpx">
      <wd-switch v-model="email" size="medium" @change="handleEmailChange" />
      <view class="text-body-3 color-text-950">
        {{ $t('monitor.emailNotification') }}
      </view>
    </view>
  </view>
</template>
