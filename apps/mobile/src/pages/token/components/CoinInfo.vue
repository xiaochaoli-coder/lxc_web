<script setup lang="ts">
import type { ExchangeCoinInfo } from '@valulu/api/track'
import { useAppStore } from '@/stores/app'
import { $b, $t } from '@/utils'

const props = defineProps<{
  coinInfo?: ExchangeCoinInfo
  priceInfo?: { price: string, color: string }
}>()

const appStore = useAppStore()
</script>

<template>
  <view class="flex justify-between h-156rpx p-x-32rpx p-t-32rpx bg-bg-000">
    <template v-if="coinInfo">
      <view class="flex flex-col">
        <view v-if="priceInfo?.price !== '--'" class="text-body-1b" :class="priceInfo?.color">
          {{ priceInfo?.price }}
        </view>
        <view v-else class="text-body-1b color-state-error-500">
          ${{ $b(coinInfo.price).toPrice() }}
        </view>
        <view class="m-t-8rpx text-caption-1 color-text-950">
          ${{ $b(coinInfo.marketCap).toFormatKMB() }}
        </view>
      </view>
      <view class="w-280rpx flex flex-col gap-8rpx">
        <view class="flex justify-between items-center text-caption-3">
          <view class="color-text-500">
            {{ $t('token.riseAndFall', [`24${$t('time.H')}`]) }}
          </view>
          <view :class="$b(coinInfo.percentChange24h).gte(0) ? 'color-state-success-500' : 'color-state-error-500'">
            {{ $b(coinInfo.percentChange24h).toFixed(2) }}%
          </view>
        </view>
        <view class="flex justify-between items-center text-caption-3">
          <view class="color-text-500">
            {{ $t('token.volume2', [`24${$t('time.H')}`]) }}
          </view>
          <view class="color-text-950">
            {{ $b(coinInfo.volume24h).toFormatKMB() }}
          </view>
        </view>
        <view class="flex justify-between items-center text-caption-3">
          <view class="color-text-500">
            {{ $t('token.totalSupply') }}
          </view>
          <view class="color-text-950">
            {{ $b(coinInfo.totalSupply).toFormatKMB() }}
          </view>
        </view>
      </view>
    </template>
  </view>
</template>

<style scoped lang="scss"></style>
