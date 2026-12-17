<script setup lang="ts">
import type { StorageValueType } from '@valulu/enums'
import { useStorage } from '@uni-helper/uni-use'
import { api_queryCoin } from '@valulu/api/vs-token'
import { StorageKeyType } from '@valulu/enums'
import { useRequest, useWatcher } from 'alova/client'
import { useRefresh } from '@/components/Refresh/useRefresh'
import Skeleton from '@/components/Skeleton'
import { LoadingTokenOption, TokenOption } from '@/components/TokenPopup'
import { useAnalyticsPageTrackingStore } from '@/stores/analyticsPageTracking'
import { useAppStore } from '@/stores/app'
import { $t } from '@/utils'
import History from './components/History.vue'

defineOptions({
  name: 'CoinSearch'
})

definePage({
  layout: false
})

const queryParams = reactive({
  search: '',
  hasContractAddress: true
})

const data = ref<Array<any>>([])

const { loading, send } = useWatcher(() => api_queryCoin({
  ...queryParams,
  // TODO 临时分页
  page: 1,
  pageSize: 100
}), [() => queryParams.search], {
  immediate: false,
  initialData: () => ({
    list: []
  }),
  debounce: 500,
  middleware: async (context, next) => {
    if (!queryParams.search) {
      data.value = []
      return
    }
    await next()
  }
}).onSuccess(async res => {
  data.value = res.data?.list || []
})

const StorageKey = StorageKeyType.SEARCH_HISTORY
type HistoryList = StorageValueType[typeof StorageKey]

const historyList = useStorage<HistoryList>(StorageKey, [])

const router = useRouter()

function handleToToken(rowData: any) {
  router.push({
    path: '/pages/token/index',
    query: {
      keyword: rowData.vsTokenId,
      symbol: rowData.symbol
    }
  })
  if (!rowData.vsTokenId) return
  // 是否有监听完全进入下一个页面的方法可以替换
  setTimeout(() => {
    const index = historyList.value.findIndex(v => v.vsTokenId === rowData.vsTokenId)
    if (~index) historyList.value.splice(index, 1)
    historyList.value.unshift(rowData)
    historyList.value.filter((_v, i) => i <= 10)
  }, 600)
}

function handleClear() {
  data.value = []
}

const appStore = useAppStore()

const trendingData = ref<Array<any>>([])
const { loading: trendingLoading, send: trendingSend } = useRequest(() => api_queryCoin({
  search: '',
  page: 1,
  pageSize: 20
})).onSuccess(({ data }) => {
  trendingData.value = data.list
})

useRefresh(trendingSend)

const analyticsPageTrackingStore = useAnalyticsPageTrackingStore()
onShow(() => {
  analyticsPageTrackingStore.routerTracker.track({
    urlPath: '/Search',
    title: 'Search'
  })
})
</script>

<template>
  <uni-layout name="default">
    <template #title>
      {{ $t('common.search') }}
    </template>
    <view class="search">
      <wd-input v-model="queryParams.search" clearable :placeholder="$t('common.search')" @confirm="send" @clear="handleClear">
        <template #suffix>
          <v-svg-icon
            class="ml-12rpx"
            icon="MagnifyingGlass"
            size="38"
            :fixed-color="false"
            :color="appStore.semanticColor.icon['500']"
            @click="send"
          />
        </template>
      </wd-input>
      <template v-if="data.length || loading">
        <view class="mt-32rpx color-text-950 text-body-3">
          {{ $t('common.token') }}
        </view>
        <view v-if="loading" class="scroll-view search-list">
          <LoadingTokenOption v-for="item in 3" :key="item" />
        </view>
        <scroll-view v-else class="scroll-view search-list" :scroll-y="true">
          <TokenOption
            v-for="item in data"
            :key="item.vsTokenId"
            :data="item"
            @click="handleToToken(item)"
          />
        </scroll-view>
      </template>
      <template v-else>
        <History
          v-if="historyList.length"
          class="mt-32rpx"
          @history-click="handleToToken"
        />
        <view class="mt-32rpx color-text-950 text-body-3">
          {{ $t('common.trending') }}
        </view>
        <view v-if="trendingLoading" class="scroll-view trending-list">
          <view v-for="item in 3" :key="item" class="trending">
            <Skeleton.Text class="min-w-52rpx mr-40rpx" font="text-body-2b" />
            <LoadingTokenOption class="flex-1" />
          </view>
        </view>
        <scroll-view v-else class="scroll-view trending-list" :scroll-y="true">
          <view
            v-for="(item, index) in trendingData"
            :key="item.vsTokenId"
            class="trending"
            @click="handleToToken(item)"
          >
            <view class="w-52rpx mr-32rpx color-text-950 text-body-2 text-align-right">
              {{ index + 1 }}
            </view>
            <TokenOption class="flex-1" :data="item" />
          </view>
        </scroll-view>
      </template>
    </view>
  </uni-layout>
</template>

<style scoped lang="less">
.search {
  height: 100%;
  padding: 32rpx;
  display: flex;
  flex-direction: column;
  .scroll-view {
    margin-top: 24rpx;
    flex: 1;
    overflow: hidden;
  }

  .search-list {
    .item {
      margin-top: 24rpx;

      &:first-child {
        margin-top: unset;
      }
    }
  }

  .trending-list {
    .trending {
      margin-top: 24rpx;
      display: flex;
      align-items: center;

      &:first-child {
        margin-top: unset;
      }
    }
  }
}
</style>
