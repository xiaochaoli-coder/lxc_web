<script setup lang="ts">
import { api_getInvitePageFriend } from '@valulu/api/partner'
import { usePagination } from 'alova/client'
import dayjs from 'dayjs'
import Pagination from '@/components/Pagination'
import { SkeletonText } from '@/components/Skeleton'

definePage({
  layout: false
})

const { loading, data, page, pageSize, pageCount, total, send, reload }
  = usePagination(
    (page, pageSize) =>
      api_getInvitePageFriend({
        page,
        pageSize,
        order: [{ column: 'createTime', asc: false }]
      }),
    {
      initialData: {
        total: 0,
        data: []
      },
      data: (response: any) => response.list
    }
  )

const paginationRef
  = useTemplateRef<InstanceType<typeof Pagination>>('pagination')
</script>

<template>
  <uni-layout name="default">
    <template #title>
      {{ $t("user.invitationRecord") }}
    </template>

    <Pagination
      ref="pagination"
      v-model:page="page"
      v-model:page-size="pageSize"
      class="mt-32rpx scroll-view"
      :data="data"
      :loading="loading"
      :total
      data-key="id"
      padding-bottom="var(--tabbar-height)"
      @reload="reload"
    >
      <template #default="{ data }">
        <view class="p-32rpx flex flex-col gap-32rpx">
          <view
            v-for="item in data"
            :key="item.id"
            class="pb-32rpx"
            style="border-bottom: solid 2rpx var(--v-border-200)"
          >
            <view class="text-body-3b color-text-950 text-truncate">
              {{ item.email || item.address }}
            </view>
            <view class="mt-8rpx text-caption-1 color-text-500">
              {{ dayjs(item.inviteTime).format("YYYY/MM/DD HH:mm:ss") }}
            </view>
          </view>
        </view>
      </template>
      <template #loading>
        <view class="p-32rpx flex flex-col gap-32rpx">
          <view
            v-for="item in 10"
            :key="item"
            class="p-32rpx flex flex-col gap-32rpx"
          >
            <view> <SkeletonText font="text-body-3b" /></view>
            <view class="mt-8rpx">
              <SkeletonText font="text-caption-1" />
            </view>
          </view>
        </view>
      </template>
    </Pagination>
  </uni-layout>
</template>

<style scoped lang="scss"></style>
