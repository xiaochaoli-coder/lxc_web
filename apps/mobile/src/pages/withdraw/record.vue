<script setup lang="ts">
import { api_pageList } from '@valulu/api/withdraw'
import { usePagination } from 'alova/client'
import dayjs from 'dayjs'
import Copy from '@/components/Copy'
import Pagination from '@/components/Pagination'
import { SkeletonText } from '@/components/Skeleton'
import { useAppStore } from '@/stores/app'
import { $t } from '@/utils'

definePage({
  layout: false
})

const {
  loading,
  data,
  page,
  pageSize,
  pageCount,
  total,
  send,
  reload
} = usePagination((page, pageSize) => api_pageList({
  page,
  pageSize,
  order: {
    column: 'applyTime',
    asc: false
  }
}), {
  initialData: {
    total: 0,
    data: []
  },
  data: (response: any) => response.list
})

const statusMap = new Map<number, () => string>()
statusMap.set(100, () => $t('user.processing'))
statusMap.set(200, () => $t('user.failure'))
statusMap.set(300, () => $t('user.success'))

const appStore = useAppStore()
</script>

<template>
  <uni-layout name="default" :refresh="false">
    <template #title>
      {{ $t('user.withdrawRecord') }}
    </template>
    <view class="record">
      <Pagination
        v-model:page="page"
        v-model:page-size="pageSize"
        :data="data"
        :loading="loading"
        :total
        data-key="applyCode"
        size="small"
      >
        <template #default="{ data }">
          <view v-for="item in data" :key="item.applyCode" class="item">
            <view class="flex flex-items-center gap-16rpx">
              <view class="text-body-3b color-text-950 text-ellipsis overflow-hidden">
                {{ item.toAddress }}
              </view>
              <Copy class="flex-shrink-0" :content="item.toAddress" />
            </view>
            <view class="mt-24rpx flex flex-items-center flex-justify-between text-caption-1">
              <view class="color-text-500">
                {{ $t('user.withdrawAmount') }}
              </view>
              <view class="color-text-950">
                {{ item.totalAmount }} USDT
              </view>
            </view>
            <view class="mt-24rpx flex flex-items-center flex-justify-between text-caption-1">
              <view class="color-text-500">
                {{ $t('user.fee') }}
              </view>
              <view class="color-text-950">
                {{ item.fee }} USDT
              </view>
            </view>
            <view class="mt-24rpx flex flex-items-center flex-justify-between text-caption-1">
              <view class="color-text-500">
                {{ $t('user.arrivalAmount') }}
              </view>
              <view class="color-text-950">
                {{ item.amount }} USDT
              </view>
            </view>
            <wd-divider style="margin: 24rpx 0;" :color="appStore.semanticColor.border['200']" />
            <view class="flex flex-items-center flex-justify-between text-caption-1">
              <view class="color-text-500">
                {{ dayjs(new Date(item.applyTime)).format('YYYY/MM/DD HH:mm') }}
              </view>
              <view class="color-text-500">
                {{ statusMap.get(item.status)!() }}
              </view>
            </view>
          </view>
        </template>
        <template #loading>
          <view v-for="item in 2" :key="item" class="item">
            <SkeletonText font="text-body-3b" />
            <view class="mt-24rpx flex flex-items-center flex-justify-between text-caption-1">
              <SkeletonText class="w-200rpx" font="text-caption-1" />
              <SkeletonText class="w-200rpx" font="text-caption-1" />
            </view>
            <view class="mt-24rpx flex flex-items-center flex-justify-between text-caption-1">
              <SkeletonText class="w-200rpx" font="text-caption-1" />
              <SkeletonText class="w-200rpx" font="text-caption-1" />
            </view>
            <view class="mt-24rpx flex flex-items-center flex-justify-between text-caption-1">
              <SkeletonText class="w-200rpx" font="text-caption-1" />
              <SkeletonText class="w-200rpx" font="text-caption-1" />
            </view>
            <wd-divider style="margin: 24rpx 0;" :color="appStore.semanticColor.border['200']" />
            <view class="flex flex-items-center flex-justify-between text-caption-1">
              <SkeletonText class="w-200rpx" font="text-caption-1" />
              <SkeletonText class="w-200rpx" font="text-caption-1" />
            </view>
          </view>
        </template>
      </Pagination>
    </view>
  </uni-layout>
</template>

<style scoped lang="less">
.record {
  padding: 32rpx;
  height: 100%;

  .item {
    margin-top: 32rpx;
    border: 2rpx solid var(--v-border-200);
    padding: 24rpx;

    &:first-child {
      margin-top: 0;
    }
  }
}
</style>
