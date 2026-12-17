<script setup lang="ts">
import alertTemplate from '@valulu/alert-template'
import { Message, Tags } from '@/components/AlertMessage'
import Pagination from '@/components/Pagination'
import { SkeletonParagraph, SkeletonText } from '@/components/Skeleton'
import { Timeline, TimelineItem } from '@/components/Timeline'
import TrackingTimeTag from '@/components/TrackingTimeTag'
import { useExpandPagination } from '@/pages/home/components/AIGEMs/components/Expand/useExpandPagination'

interface Props {
  data: any
  startTime?: number
  endTime?: number
  history?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  startTime: 0,
  endTime: 0
})

const {
  loading,
  data,
  page,
  pageSize,
  pageCount,
  total,
  send
} = useExpandPagination('risk', props.history, props, {
  middleware: async (context, next) => {
    const res = await next()
    const list = res.list.filter((v: any) => {
      return alertTemplate.riskMessageTemplateMap.has(v.predictType)
    })
    return {
      ...res,
      list,
      total: res.list.length === list.length ? res.total : 0 // 出现了需要兼容的数据，不再加载
    }
  }
})
</script>

<template>
  <Pagination
    v-model:page="page"
    v-model:page-size="pageSize"
    class="list"
    :data
    :loading
    :total
    data-key="id"
  >
    <template #default="{ data }">
      <Timeline>
        <TimelineItem v-for="item in data" :key="item.id" :time="item.updateTime">
          <template #time>
            <TrackingTimeTag :real-time="item.realTime" :time="item.updateTime" />
          </template>
          <Message class="mt-16rpx" :data="item" type="risk" />
          <Tags class="mt-8rpx mb-32rpx" :data="item" type="risk" />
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
          <SkeletonParagraph class="mt-8rpx" font="text-caption-1" row="2" />
          <SkeletonText class="mt-8rpx mb-32rpx w-280rpx" font="text-caption-1" />
        </TimelineItem>
      </Timeline>
    </template>
  </Pagination>
</template>

<style scoped lang="less">
@import '@valulu/style/mixins.uni.less';

.list {
  height: 100%;

  :deep(.alert-message) {
    .title {
      color: var(--v-text-700);
      .text-caption-1b();
    }
    .content {
      margin-top: 8rpx;
      color: var(--v-text-500);
      .text-caption-1();
    }
  }
}
</style>
