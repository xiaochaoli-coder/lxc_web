<script setup lang="ts">
import type { StorageValueType } from '@valulu/enums'
import { useStorage } from '@uni-helper/uni-use'
import { StorageKeyType } from '@valulu/enums'
import CoinImage from '@/components/CoinImage/index'
import SvgIcon from '@/components/SvgIcon/index'
import { useAppStore } from '@/stores/app'
import { $t } from '@/utils'

const emit = defineEmits<{
  historyClick: [HistoryList[number]]
}>()
const StorageKey = StorageKeyType.SEARCH_HISTORY
type HistoryList = StorageValueType[typeof StorageKey]

const appStore = useAppStore()

const historyList = useStorage<HistoryList>(StorageKey, [])

function handleClearHistory() {
  historyList.value = []
}

function handleClick(data: HistoryList[number]) {
  emit('historyClick', data)
}
</script>

<template>
  <view class="history">
    <view class="flex flex-items-center justify-between">
      <view class="color-text-950 text-body-3">
        {{ $t('layout.searchHistory') }}
      </view>
      <SvgIcon
        class="cursor-pointer"
        icon="Paintbrush1"
        size="40"
        :fixed-color="false"
        :color="appStore.semanticColor.icon['500']"
        @click="handleClearHistory"
      />
    </view>
    <scroll-view class="mt-8rpx max-h-160rpx" :scroll-y="true">
      <view class="flex flex-wrap gap-16rpx">
        <view
          v-for="item in historyList"
          :key="item.keyword"
          class="tag flex flex-items-center gap-8rpx"
          @click="handleClick(item)"
        >
          <CoinImage :src="item.icon" size="40" />
          {{ item.symbol }}
        </view>
      </view>
    </scroll-view>
  </view>
</template>

<style scoped lang="less">
@import '@valulu/style/mixins.uni.less';

.history {
  .tag {
    width: fit-content;
    height: 72rpx;
    padding: 0 24rpx;
    background: var(--v-bg-100);
    display: flex;
    align-items: center;
    justify-content: center;
    color: var(--v-text-950);
    .text-caption-1b();
  }
}
</style>
