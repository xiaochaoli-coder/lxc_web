<script setup lang="ts">
import { api_getBinanceCoins } from '@valulu/api/monitor'
import { usePagination } from 'alova/client'
import CoinImage from '@/components/CoinImage'
import Pagination from '@/components/Pagination'
import { SkeletonCircle, SkeletonText } from '@/components/Skeleton'
import { useAppStore } from '@/stores/app'
import { $b, $t } from '@/utils'

const emits = defineEmits(['clickItem'])

const appStore = useAppStore()

const searchText = ref('')

const paginationRef = useTemplateRef<InstanceType<typeof Pagination>>('pagination')

watch(searchText, newVal => {
  paginationRef.value?.reload()
})

const { loading, data, page, pageSize, pageCount, total, isLastPage, send, reload } = usePagination<any, any[], any[]>(
  (page, pageSize) =>
    api_getBinanceCoins({
      page,
      pageSize,
      price: true,
      order: [{ column: '', asc: true }],
      symbol: searchText.value
    }),
  {
    initialData: {
      total: 0,
      data: []
    },
    data: (res: any) => res.list
  }
)

function handleClickItem(item: any) {
  emits('clickItem', { ...item })
}

function handleSearch() {
  paginationRef.value?.reload()
}
</script>

<template>
  <view class="coin-search">
    <view class="search-header">
      <wd-input v-model="searchText" clearable :placeholder="$t('common.search')" @confirm="handleSearch" @clear="handleSearch">
        <template #suffix>
          <v-svg-icon
            class="ml-12rpx"
            icon="MagnifyingGlass"
            size="38"
            :fixed-color="false"
            :color="appStore.semanticColor.icon['500']"
            @click="handleSearch"
          />
        </template>
      </wd-input>
    </view>

    <view class="list-container">
      <Pagination
        ref="pagination"
        v-model:page="page"
        v-model:page-size="pageSize"
        class="mt-32rpx scroll-view"
        :total="total"
        :data="data"
        :loading="loading"
        data-key="vsTokenId"
        padding-bottom="var(--tabbar-height)"
        @reload="reload"
      >
        <template #default="{ data }">
          <view class="flex flex-col gap-56rpx">
            <view v-for="item in data" :key="item.id" @click="handleClickItem(item)">
              <view class="flex items-center justify-between">
                <view class="flex items-center gap-12rpx">
                  <CoinImage size="80rpx" :src="item.icon" />
                  <view class="flex flex-col gap-6rpx">
                    <text class="text-body-3b color-text-950">
                      {{ item.symbol }}
                    </text>
                    <text class="text-caption-1 color-text-500">
                      {{ $b(item.marketCap).toFormatKMB() }}
                    </text>
                  </view>
                </view>
                <view class="flex flex-col items-end gap-6rpx">
                  <text class="text-body-3b color-text-950">
                    ${{ $b(item.price).toPrice() }}
                  </text>
                  <text class="text-caption-1" :class="[item.percentChange24h > 0 ? 'color-state-success-500' : 'color-state-error-500']">
                    {{ $b(item.percentChange24h).toPrecision(2) }}%
                  </text>
                </view>
              </view>
            </view>
          </view>
        </template>
        <template #loading>
          <view class="flex flex-col gap-56rpx">
            <view v-for="item in 10" :key="item" class="flex items-center gap-12rpx">
              <SkeletonCircle size="80rpx" />
              <view class="flex-1">
                <SkeletonText font="text-body-3" />
                <SkeletonText font="text-body-3" />
              </view>
            </view>
          </view>
        </template>
      </Pagination>
    </view>
  </view>
</template>

<style lang="scss" scoped>
.coin-search {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;

  .search-header {
    flex-shrink: 0;
    padding-bottom: 40rpx;
  }

  .list-container {
    flex: 1;
  }
}
</style>
