<script setup lang="tsx">
import { api_updateAccountConfig } from '@valulu/api/user'
import { useRequest } from 'alova/client'
import { useUserStore } from '@/stores/user'

const userStore = useUserStore()

const { loading, send } = useRequest((value: boolean) => api_updateAccountConfig({ ...userStore.userInfo!.userAccountConfig, warnVoiceSwitch: value }), {
  immediate: false
})

function beforeChange(value: number | string | boolean) {
  if (loading.value) return false
  return send(value as boolean)
    .then(() => {
      userStore.userInfo!.userAccountConfig!.warnVoiceSwitch = value as boolean
      return true
    })
    .catch(() => {
      return false
    })
}
</script>

<template>
  <view class="h-40rpx flex flex-items-center">
    <wd-switch :model-value="userStore.userInfo!.userAccountConfig!.warnVoiceSwitch" :before-change="beforeChange" size="40rpx" />
  </view>
</template>

<style scoped lang="scss"></style>
