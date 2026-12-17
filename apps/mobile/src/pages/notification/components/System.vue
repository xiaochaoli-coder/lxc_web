<script setup lang="tsx">
import type { FunctionalComponent } from 'vue'
import { api_pageMessage } from '@valulu/api/system'
import { usePagination } from 'alova/client'
import Pagination from '@/components/Pagination'
import { SkeletonParagraph, SkeletonText } from '@/components/Skeleton'
import { Timeline, TimelineItem } from '@/components/Timeline'
import { parseI18nString } from '@/utils'

const {
  loading,
  data,
  page,
  pageSize,
  pageCount,
  total,
  send,
  reload
} = usePagination((page, pageSize) => api_pageMessage({
  page,
  pageSize
}), {
  initialData: {
    total: 0,
    data: []
  },
  data: (response: any) => response.list
})

const Message: FunctionalComponent<{ data: string }> = messageProps => {
  const data = JSON.parse(messageProps.data)
  const title = parseI18nString(data.title)
  const content = parseI18nString(data.content)
  return (
    <div class="message">
      <div class="title" innerHTML={title}></div>
      <div class="content" innerHTML={content}></div>
    </div>
  )
}
</script>

<template>
  <view class="system">
    <Pagination
      v-model:page="page"
      v-model:page-size="pageSize"
      class="h-full"
      :data="data"
      :loading="loading"
      :total
      data-key="id"
      @reload="reload"
    >
      <template #default="{ data }">
        <Timeline>
          <TimelineItem v-for="item in data" :key="item.id" :time="item.createTime">
            <Message class="mt-16rpx mb-32rpx" :data="item.content" />
          </TimelineItem>
        </Timeline>
      </template>
      <template #loading>
        <Timeline>
          <TimelineItem v-for="item in 3" :key="item">
            <template #time>
              <SkeletonText class="w-96rpx" font="text-body-3b" />
            </template>
            <SkeletonText class="mt-16rpx" font="text-caption-1b" />
            <SkeletonParagraph class="mt-8rpx mb-32rpx" font="text-caption-1" row="2" />
          </TimelineItem>
        </Timeline>
      </template>
    </Pagination>
  </view>
</template>

<style scoped lang="less">
@import '@valulu/style/mixins.uni.less';

.system {
  height: 100%;
  padding: 32rpx;
  display: flex;
  flex-direction: column;

  :deep(.message) {
    .title {
      color: var(--v-text-700);
      .text-caption-1b();
    }
    .content {
      margin-top: 4px;
      color: var(--v-text-500);
      .text-caption-1();
    }
  }
}
</style>
