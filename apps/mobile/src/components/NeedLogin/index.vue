<script setup lang="ts">
import { useUserStore } from '@/stores/user'
import { $t } from '@/utils'

const userStore = useUserStore()

const router = useRouter()

function goToLogin() {
  router.push('/pages/login/login')
}
</script>

<template>
  <view v-if="!userStore.getAccountLoading" class="w-full h-full flex flex-col items-center justify-center">
    <view class="flex flex-col items-center justify-center">
      <image class="w-440rpx" src="/static/images/login/noLogin.png" alt="" mode="widthFix" />
      <view class="mt-64rpx w-448rpx text-body-3 color-text-950 text-center">
        {{ $t('login.needLogin') }}
      </view>
      <wd-button type="info" class="mt-32rpx w-448rpx bg-bg-brand-1-light" @click="goToLogin">
        {{ $t('login.goToLogin') }}
      </wd-button>
    </view>
  </view>
  <view v-else class="w-full h-full flex flex-col items-center justify-center">
    <wd-loading />
  </view>
</template>

<style lang="scss" scoped>
:deep(.wd-button) {
  &.is-info {
    background-color: var(--v-bg-brand-1-light) !important;
  }
}
</style>
