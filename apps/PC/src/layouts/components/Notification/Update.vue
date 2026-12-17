<script setup lang="tsx">
import type { FunctionalComponent } from 'vue'
import { api_pageVersionInfo } from '@valulu/api/account'
import { usePagination } from 'alova/client'
import Pagination from '@/components/Pagination'
import { SkeletonParagraph } from '@/components/Skeleton'
import SkeletonText from '@/components/Skeleton/Text.vue'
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
} = usePagination((page, pageSize) => api_pageVersionInfo({
  page,
  pageSize,
  type: 1
}), {
  initialData: {
    total: 0,
    data: []
  },
  data: (response: any) => response.list
})

const Message: FunctionalComponent<{ data: any }> = messageProps => {
  const content = parseI18nString(messageProps.data.versionInfo)
  return (
    <div class="message">
      <div class="title">
        V
        {messageProps.data.versionNumber}
      </div>
      <div class="content" innerHTML={content}></div>
    </div>
  )
}
</script>

<template>
  <div class="system">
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
            <Message class="mt-8px mb-16px" :data="item" />
          </TimelineItem>
        </Timeline>
      </template>
      <template #loading>
        <Timeline>
          <TimelineItem v-for="item in 3" :key="item">
            <template #time>
              <SkeletonText class="w-48px" font="text-body-3b" />
            </template>
            <SkeletonText class="mt-8px" font="text-caption-1b" />
            <SkeletonParagraph class="mt-4px mb-16px" font="text-caption-1" row="2" />
          </TimelineItem>
        </Timeline>
      </template>
    </Pagination>
  </div>
</template>

<style scoped lang="less">
@import '@valulu/style/mixins.less';

.system {
  height: 100%;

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
