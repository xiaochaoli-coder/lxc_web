<script setup lang="ts">
import type { ExchangeCoinInfo } from '@valulu/api/track'
import Fund from './Fund.vue'
import FundHistory from './FundHistory.vue'
import VolumeHistory from './VolumeHistory.vue'

const props = defineProps<{
  type: 'spot' | 'contract'
  coinInfo?: ExchangeCoinInfo
}>()

enum Tab {
  FUND,
  FUND_HISTORY,
  VOLUME_HISTORY
}

const tabs = [
  {
    type: Tab.FUND,
    name: $t('token.fundAccumulation')
  },
  {
    type: Tab.FUND_HISTORY,
    name: $t('token.fundHistory')
  },
  {
    type: Tab.VOLUME_HISTORY,
    name: $t('token.volumeHistory')
  }
]

const activeTab = ref(Tab.FUND)
</script>

<template>
  <view class="flex items-center gap-48rpx p-t-32rpx p-x-32rpx">
    <!-- <wd-tabs v-model="activeTab" slidable="always" class="p-t-32rpx">
      <block v-for="item in tabs" :key="item.type" animated>
        <wd-tab :title="item.name" />
      </block>
    </wd-tabs> -->
    <view
      v-for="item in tabs"
      :key="item.type"
      class="text-body-3 color-text-500 whitespace-nowrap"
      :class="{ 'color-text-950': activeTab === item.type, 'text-body-3b': activeTab === item.type }"
      @click="activeTab = item.type"
    >
      {{ item.name }}
    </view>
  </view>

  <view class="fund p-36rpx">
    <Fund v-if="activeTab === Tab.FUND" v-bind="$props" />
    <FundHistory v-else-if="activeTab === Tab.FUND_HISTORY" v-bind="$props" />
    <VolumeHistory v-else-if="activeTab === Tab.VOLUME_HISTORY" v-bind="$props" />
  </view>
</template>

<style scoped lang="scss">
.fund {
  //height: 100%;
}
</style>
