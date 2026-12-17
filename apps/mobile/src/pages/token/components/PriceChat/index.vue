<script setup lang="ts">
import type { ExchangeCoinInfo } from '@valulu/api/track'
import type { Icon } from '@valulu/svg-library'
import { api_getPriceChart } from '@valulu/api/token'
import { useWatcher } from 'alova/client'
import { useAppStore } from '@/stores/app'
import { $t } from '@/utils'
import { getKLineOption, getLineOption } from './chartOption'

const props = defineProps<{
  coinInfo?: ExchangeCoinInfo
}>()

const appStore = useAppStore()

enum ChatType {
  LINE = '2',
  STOCK = '1'
}

enum ChatResolution {
  D1 = '01',
  D7 = '07',
  M1 = '31',
  Y1 = '71',
  ALL = '90'
}

const type = ref(ChatType.LINE)

const types = [
  { label: 'chart-line', value: ChatType.LINE, icon: 'GraphIncrease' },
  { label: 'chart-stock', value: ChatType.STOCK, icon: 'DistributeCenterHorizontal' }
]

const resolution = ref(ChatResolution.M1)
const resolutions = [
  { label: `1${$t('time.D')}`, value: ChatResolution.D1 },
  { label: `7${$t('time.D')}`, value: ChatResolution.D7 },
  { label: `1${$t('time.M')}`, value: ChatResolution.M1 },
  { label: `1${$t('time.Y')}`, value: ChatResolution.Y1 },
  { label: $t('common.all'), value: ChatResolution.ALL }
]

const { data: option } = useWatcher<any>(
  () =>
    api_getPriceChart({
      params: {
        ...(props.coinInfo?.keyword ? { keyword: props.coinInfo?.keyword } : { symbol: props.coinInfo?.symbol }),
        coinKLineEnum: `${type.value}${resolution.value}`
      },
      transform(res: any) {
        const list = res.dataList || []
        if (type.value === ChatType.STOCK) {
          return getKLineOption(list)
        } else {
          return getLineOption(list)
        }
      }
    }),
  [() => props.coinInfo, type, resolution],
  {
    immediate: true,
    middleware: (context, next) => {
      if (!props.coinInfo) return
      next()
    }
  }
)

function handleChangeResolution(val: ChatResolution) {
  resolution.value = val
}

function handleChangeType(val: ChatType) {
  type.value = val
}
</script>

<template>
  <view class="p-y-32rpx bg-bg-000">
    <view class="p-x-32rpx flex items-center justify-between">
      <view class="flex items-center gap-32rpx">
        <view
          v-for="item in resolutions"
          :key="item.value"
          class="text-caption-2 color-text-400"
          :class="{ 'color-text-brand-1': resolution === item.value }"
          @click="handleChangeResolution(item.value)"
        >
          {{ item.label }}
        </view>
      </view>
      <view class="flex items-center gap-32rpx">
        <view v-for="item in types" :key="item.value" @click="handleChangeType(item.value)">
          <v-svg-icon
            size="32rpx"
            :icon="item.icon as Icon"
            :fixed-color="item.value === type"
            :color="item.value !== type ? appStore.semanticColor.icon['300'] : undefined"
          />
        </view>
      </view>
    </view>
    <view>
      <v-Echarts :option="option" not-merge style="height: 524rpx" />
    </view>
  </view>
</template>

<style scoped lang="scss"></style>
