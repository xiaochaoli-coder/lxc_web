<script setup lang="ts">
const props = defineProps<{
  more?: boolean
  reset?: boolean
}>()
</script>

<template>
  <view class="min-h-full flex flex-col px-48rpx">
    <view class="py-80rpx">
      <view v-if="!props.reset" class="flex flex-col justify-center items-center">
        <image src="/static/images/login/login.png" class="w-400rpx h-256rpx" />
      </view>
      <view v-else class="w-400rpx text-headline-4 color-text-950">
        <view>{{ $t('common.reset') }}</view>
        <view>{{ $t('login.loginPassword') }}</view>
      </view>
    </view>

    <view class="flex-1">
      <view class="w-full max-w-640rpx mx-auto">
        <slot />
      </view>
    </view>

    <view v-if="props.more" class="flex-1">
      <wd-divider>{{ $t('login.otherLogin') }}</wd-divider>
      <view>
        <!-- <WalletConnect @succeed="handleLogin" /> -->
      </view>
      <view class="mt-20rpx">
        <!-- <v-GoogleSignIn @succeed="handleLogin" /> -->
        <!-- <v-google /> -->
      </view>
    </view>

    <view class="pt-40rpx pb-80rpx mt-auto">
      <slot name="footer" />
    </view>
  </view>
</template>

<style lang="less" scoped></style>
