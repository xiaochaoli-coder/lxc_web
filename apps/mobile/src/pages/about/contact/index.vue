<script setup lang="ts">
import { SOCIAL_LIST } from '@valulu/config'
import { useAppStore } from '@/stores/app'
import { open } from '@/utils/mobile'

definePage({
  layout: false
})

const appStore = useAppStore()

function handleLink(url: string) {
  open(url)
}
</script>

<template>
  <uni-layout name="default">
    <template #title>
      {{ $t('common.contactUs') }}
    </template>
    <view class="p-x-32rpx p-y-64rpx flex flex-col gap-64rpx">
      <view v-for="item in SOCIAL_LIST" :key="item.title" class="h-48rpx flex items-center justify-between" @click="handleLink(item.url)">
        <view class="flex items-center gap-16rpx">
          <v-svg-icon :icon="item.icon" size="48rpx" :color="item.color" />
          <view class="text-caption-1b">
            {{ item.title }}
          </view>
        </view>
        <v-svg-icon icon="TaillessLineArrowRight1" size="32rpx" :color="appStore.semanticColor.icon['950']" />
      </view>
    </view>
  </uni-layout>
</template>

<style lang="scss" scoped></style>
