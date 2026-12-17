<script setup lang="ts">
import { api_page } from '@valulu/api/track'
import { usePagination } from 'alova/client'
import { Message, Tags } from '@/components/OnChainMessage'
import Pagination from '@/components/Pagination'
import { SkeletonParagraph, SkeletonText } from '@/components/Skeleton'
import { Timeline, TimelineItem } from '@/components/Timeline'
import TokenPopup from '@/components/TokenPopup'
import { trackAlovaHook } from '@/utils/analytics'

interface Props {
  type?: number
}

const props = withDefaults(defineProps<Props>(), {})

const queryParams = reactive<{
  keyword?: string
  type?: number
}>({
  keyword: void 0,
  type: props.type
})

const order = [{ column: 'blockTime', asc: false }]

const { loading, data, page, pageSize, pageCount, total, send, isLastPage, replace, reload } = usePagination(
  (page, pageSize) =>
    api_page({
      page,
      pageSize,
      order,
      ...queryParams
    }),
  {
    initialData: {
      total: 0,
      data: []
    },
    // initialPage: 1,
    // initialPageSize: 20,
    data: (response: any) => response.list
    // append: true,
    // debounce: 500
  }
).onSuccess(res => {
  trackAlovaHook(res, '/Alerts/OnChain')
})

const router = useRouter()

function handleDetail(data: any) {
  router.push({
    path: `/pages/signal/detail`,
    query: {
      id: data.id
    }
  })
}

const paginationRef = useTemplateRef<InstanceType<typeof Pagination>>('pagination')

function onChange() {
  paginationRef.value?.reload()
}
</script>

<template>
  <view class="on-chain-list">
    <TokenPopup v-model="queryParams.keyword" @change="onChange" />

    <Pagination
      ref="pagination"
      v-model:page="page"
      v-model:page-size="pageSize"
      class="mt-32rpx scroll-view"
      :data
      :loading
      :total
      data-key="id"
      padding-bottom="var(--tabbar-height)"
      @reload="reload"
    >
      <template #default="{ data: list }">
        <Timeline>
          <TimelineItem v-for="item in list" :key="item.id" :time="item.blockTime">
            <Message :data="item" class="mt-16rpx" @click="handleDetail(item)" />
            <Tags :data="item" class="mt-8rpx mb-32rpx" />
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
  </view>
</template>

<style scoped lang="less">
@import '@valulu/style/mixins.uni.less';

.on-chain-list {
  padding: 32rpx 32rpx 0;
  height: 100%;
  display: flex;
  flex-direction: column;

  .scroll-view {
    flex: 1;
    overflow: hidden;
  }

  :deep(.on-chain-message) {
    .title {
      color: var(--v-text-950);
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
